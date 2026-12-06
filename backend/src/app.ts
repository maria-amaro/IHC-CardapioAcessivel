import path from "node:path";
import fs from "node:fs";
import express, { type NextFunction, type Request, type RequestHandler, type Response } from "express";
import {
  DEFAULT_CROSS_CONTACT_DETAIL,
  DEFAULT_CROSS_CONTACT_NOTICE,
  isValidSlug,
  slugFromName,
  type Dish,
  type RestaurantInfo,
} from "../../frontend/src/data/menu";
import { DISH_ID_PATTERN, LIMITS, PHOTO_ID_PATTERN, isObj, sanitizeDish, sanitizeRestaurant } from "../../frontend/src/data/validate";
import { MAX_RESTAURANTS_PER_ACCOUNT, Repo, type RestaurantRow } from "./db";
import { detectImage } from "./images";
import {
  RateLimiter,
  SESSION_COOKIE,
  SESSION_IDLE_MS,
  SESSION_MAX_MS,
  burnPasswordTime,
  clearedSessionCookie,
  hashPassword,
  hashRecoveryCode,
  hashToken,
  isTokenShape,
  newId,
  newRecoveryCode,
  newToken,
  normalizeEmail,
  passwordProblem,
  rateLimit,
  readCookie,
  requireSameOrigin,
  safeEqualHex,
  securityHeaders,
  sessionCookie,
  verifyPassword,
} from "./security";

export interface AppOptions {
  repo: Repo;
  /** Pasta com o site já compilado (dist). Se existir, o servidor também entrega o site. */
  staticDir?: string;
  /** Veja https://expressjs.com/en/guide/behind-proxies.html. Deixe falso se não houver proxy. */
  trustProxy?: boolean | number | string;
}

interface AccountInfo {
  id: number;
  email: string;
}

const MAX_PHOTO_BYTES = 1024 * 1024;
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const notFound = (res: Response, what = "Cardápio não encontrado.") => res.status(404).json({ error: what });
const accountOf = (res: Response) => res.locals.account as AccountInfo | undefined;
const rowOf = (res: Response) => res.locals.row as RestaurantRow;
const asString = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

export function createApp({ repo, staticDir, trustProxy = false }: AppOptions) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", trustProxy);
  app.use(securityHeaders);

  const limiters = {
    signup: new RateLimiter(5, HOUR),
    login: new RateLimiter(30, 15 * MINUTE),
    loginFailures: new RateLimiter(8, 15 * MINUTE),
    recover: new RateLimiter(10, HOUR),
    recoverFailures: new RateLimiter(5, HOUR),
    createMenu: new RateLimiter(30, HOUR),
    upload: new RateLimiter(60, HOUR),
  };
  const sweeper = setInterval(() => {
    Object.values(limiters).forEach((l) => l.sweep());
    repo.sweepSessions();
  }, 10 * MINUTE);
  sweeper.unref();

  const json = express.json({ limit: "64kb", strict: true });
  const jsonBatch = express.json({ limit: "1mb", strict: true });

  /* --------------------------------- sessão --------------------------------- */

  const secureCookies = (req: Request) => req.secure || process.env.COOKIE_SECURE === "1";

  const startSession = (req: Request, res: Response, accountId: number) => {
    const token = newToken();
    repo.createSession(hashToken(token), accountId, new Date(Date.now() + SESSION_IDLE_MS).toISOString());
    res.append("Set-Cookie", sessionCookie(token, secureCookies(req)));
  };

  const endSession = (req: Request, res: Response) => {
    const raw = readCookie(req.headers.cookie, SESSION_COOKIE);
    if (raw && isTokenShape(raw)) repo.deleteSession(hashToken(raw));
    res.append("Set-Cookie", clearedSessionCookie(secureCookies(req)));
  };

  /** Descobre quem está logado a partir do cookie. A identidade vem sempre do banco, nunca de algo que o cliente envia. */
  const loadSession: RequestHandler = (req, res, next) => {
    const raw = readCookie(req.headers.cookie, SESSION_COOKIE);
    if (!raw || !isTokenShape(raw)) return next();
    const hash = hashToken(raw);
    const session = repo.getSession(hash);
    if (!session) return next();
    const now = Date.now();
    const idleExpired = Date.parse(session.expires_at) <= now;
    const tooOld = now - Date.parse(session.created_at) > SESSION_MAX_MS;
    if (idleExpired || tooOld) {
      repo.deleteSession(hash);
      res.append("Set-Cookie", clearedSessionCookie(secureCookies(req)));
      return next();
    }
    const account = repo.getAccount(session.account_id);
    if (!account) return next();
    res.locals.account = { id: account.id, email: account.email } satisfies AccountInfo;
    // Renova a sessão se passou mais de uma hora desde a última renovação.
    if (Date.parse(session.expires_at) - now < SESSION_IDLE_MS - HOUR) {
      repo.extendSession(hash, new Date(now + SESSION_IDLE_MS).toISOString());
      res.append("Set-Cookie", sessionCookie(raw, secureCookies(req)));
    }
    next();
  };

  const requireAccount: RequestHandler = (_req, res, next) => {
    if (!accountOf(res)) return void res.status(401).json({ error: "Entre na sua conta para continuar." });
    next();
  };

  /**
   * Autorização do cardápio. Quem está logado (vindo da sessão no servidor) precisa ser o dono do restaurante
   * da URL (vindo do banco). Cardápios sem dono, como o de exemplo, nunca podem ser alterados.
   * Toda operação seguinte (pratos, fotos) fica restrita a esse restaurante.
   */
  const requireOwner: RequestHandler = (req, res, next) => {
    const account = accountOf(res);
    if (!account) return void res.status(401).json({ error: "Entre na sua conta para continuar." });
    const row = repo.getRestaurantRow(String(req.params.slug ?? ""));
    if (!row) return void notFound(res);
    if (row.owner_id === null || row.owner_id !== account.id) {
      return void res.status(403).json({ error: "Este cardápio não pertence à sua conta." });
    }
    res.locals.row = row;
    next();
  };

  app.use("/api", requireSameOrigin, loadSession);

  /* ------------------------------ leitura pública ------------------------------ */

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/cardapios/:slug", (req, res) => {
    const row = repo.getRestaurantRow(String(req.params.slug));
    if (!row) return void notFound(res);
    // Informação de alérgeno nunca pode ficar desatualizada em cache.
    res.setHeader("Cache-Control", "no-store");
    res.json({ slug: row.slug, restaurant: repo.toInfo(row), dishes: repo.listDishes(row.slug, true) });
  });

  app.get("/api/fotos/:id", (req, res) => {
    const id = String(req.params.id);
    if (!PHOTO_ID_PATTERN.test(id)) return void notFound(res, "Foto não encontrada.");
    const photo = repo.getPhoto(id);
    if (!photo) return void notFound(res, "Foto não encontrada.");
    const bytes = Buffer.from(photo.bytes);
    res.setHeader("Content-Type", photo.mime);
    res.setHeader("Content-Length", String(bytes.length));
    // O id é aleatório e o conteúdo nunca muda, então pode ficar em cache por muito tempo.
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.end(bytes);
  });

  /* ------------------------------ conta do restaurante ------------------------------ */

  const noStore: RequestHandler = (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  };

  app.get("/api/conta", noStore, (_req, res) => {
    const account = accountOf(res);
    if (!account) return void res.json({ logado: false });
    res.json({ logado: true, email: account.email, cardapios: repo.listRestaurantsOf(account.id) });
  });

  app.post("/api/conta", noStore, json, async (req, res) => {
    if (!limiters.signup.hit(`cadastro|${req.ip ?? "?"}`)) {
      return void res.status(429).json({ error: "Muitos cadastros deste endereço. Tente de novo mais tarde." });
    }
    const body: unknown = req.body;
    const email = normalizeEmail(isObj(body) ? body.email : undefined);
    if (!email) return void res.status(400).json({ error: "Informe um e-mail válido." });
    const senha = isObj(body) ? body.senha : undefined;
    const problem = passwordProblem(senha, email);
    if (problem) return void res.status(400).json({ error: problem });

    const recoveryCode = newRecoveryCode();
    const id = repo.createAccount(email, await hashPassword(senha as string), hashRecoveryCode(recoveryCode));
    if (id === null) return void res.status(409).json({ error: "Já existe uma conta com esse e-mail. Entre ou recupere o acesso." });
    startSession(req, res, id);
    res.status(201).json({ email, recoveryCode });
  });

  app.post("/api/conta/entrar", noStore, json, async (req, res) => {
    const ip = req.ip ?? "?";
    const body: unknown = req.body;
    const email = normalizeEmail(isObj(body) ? body.email : undefined);
    const senha = isObj(body) ? asString(body.senha, 129) : "";
    const failKey = `${ip}|${email ?? "?"}`;
    if (!limiters.login.hit(`entrar|${ip}`) || limiters.loginFailures.blocked(failKey)) {
      return void res.status(429).json({ error: "Muitas tentativas. Aguarde alguns minutos e tente de novo." });
    }
    const wrong = () => {
      limiters.loginFailures.hit(failKey);
      res.status(401).json({ error: "E-mail ou senha incorretos." });
    };
    if (!email || !senha || senha.length > 128) return void wrong();
    const account = repo.getAccountByEmail(email);
    // Gasta o mesmo tempo quando a conta não existe, para não revelar quais e-mails estão cadastrados.
    const ok = account ? await verifyPassword(senha, account.password_hash) : (await burnPasswordTime(senha), false);
    if (!account || !ok) return void wrong();
    limiters.loginFailures.reset(failKey);
    endSession(req, res); // nunca reaproveita uma sessão antiga ao entrar
    startSession(req, res, account.id);
    res.json({ email: account.email });
  });

  app.post("/api/conta/sair", noStore, (req, res) => {
    endSession(req, res);
    res.status(204).end();
  });

  /** Recuperação sem e-mail: o código mostrado no cadastro permite definir uma nova senha. */
  app.post("/api/conta/recuperar", noStore, json, async (req, res) => {
    const ip = req.ip ?? "?";
    const body: unknown = req.body;
    const email = normalizeEmail(isObj(body) ? body.email : undefined);
    const failKey = `${ip}|${email ?? "?"}`;
    if (!limiters.recover.hit(`recuperar|${ip}`) || limiters.recoverFailures.blocked(failKey)) {
      return void res.status(429).json({ error: "Muitas tentativas. Tente de novo mais tarde." });
    }
    const code = isObj(body) ? asString(body.codigo, 60) : "";
    const account = email ? repo.getAccountByEmail(email) : undefined;
    const ok = !!account && safeEqualHex(hashRecoveryCode(code), account.recovery_hash);
    if (!account || !ok) {
      limiters.recoverFailures.hit(failKey);
      return void res.status(400).json({ error: "E-mail ou código de recuperação incorretos." });
    }
    const novaSenha = isObj(body) ? body.novaSenha : undefined;
    const problem = passwordProblem(novaSenha, account.email);
    if (problem) return void res.status(400).json({ error: problem });
    const recoveryCode = newRecoveryCode();
    repo.resetPassword(account.id, await hashPassword(novaSenha as string), hashRecoveryCode(recoveryCode));
    limiters.recoverFailures.reset(failKey);
    endSession(req, res);
    res.json({ recoveryCode });
  });

  /** Apaga a conta e tudo que é dela (cardápios, pratos e fotos). Pede a senha de novo. */
  app.delete("/api/conta", noStore, requireAccount, json, async (req, res) => {
    const account = accountOf(res)!;
    const senha = isObj(req.body) ? asString(req.body.senha, 129) : "";
    const row = repo.getAccount(account.id);
    if (!row || !senha || !(await verifyPassword(senha, row.password_hash))) {
      return void res.status(401).json({ error: "Senha incorreta." });
    }
    repo.deleteAccount(account.id);
    endSession(req, res);
    res.status(204).end();
  });

  /* ------------------------------ cardápios do restaurante ------------------------------ */

  app.post("/api/cardapios", requireAccount, rateLimitByAccount(limiters.createMenu), json, (req, res) => {
    const account = accountOf(res)!;
    const body: unknown = req.body;
    const name = isObj(body) && typeof body.name === "string" ? body.name.trim().slice(0, LIMITS.name) : "";
    if (!name) return void res.status(400).json({ error: "Informe o nome do restaurante." });
    const wanted = isObj(body) && typeof body.slug === "string" && body.slug.trim() ? body.slug.trim().toLowerCase() : slugFromName(name);
    if (!isValidSlug(wanted)) {
      return void res.status(400).json({ error: "Endereço inválido. Use de 3 a 40 letras minúsculas, números e hífens (sem começar ou terminar com hífen)." });
    }
    if (repo.countRestaurantsOf(account.id) >= MAX_RESTAURANTS_PER_ACCOUNT) {
      return void res.status(409).json({ error: `Cada conta pode ter até ${MAX_RESTAURANTS_PER_ACCOUNT} cardápios.` });
    }
    const info: RestaurantInfo = {
      name,
      tagline: "",
      table: "",
      crossContactNotice: DEFAULT_CROSS_CONTACT_NOTICE,
      crossContactDetail: DEFAULT_CROSS_CONTACT_DETAIL,
    };
    if (!repo.createRestaurant(wanted, info, account.id)) {
      return void res.status(409).json({ error: "Esse endereço já está em uso.", suggestion: repo.suggestSlug(wanted) });
    }
    res.status(201).json({ slug: wanted, restaurant: info, dishes: [] });
  });

  app.get("/api/cardapios/:slug/admin", requireOwner, noStore, (_req, res) => {
    const row = rowOf(res);
    res.json({ slug: row.slug, restaurant: repo.toInfo(row), dishes: repo.listDishes(row.slug, false) });
  });

  app.put("/api/cardapios/:slug/restaurante", requireOwner, json, (req, res) => {
    const row = rowOf(res);
    const info = sanitizeRestaurant(req.body);
    if (!info) return void res.status(400).json({ error: "Informe o nome do restaurante." });
    repo.updateRestaurant(row.slug, info);
    res.json(info);
  });

  app.delete("/api/cardapios/:slug", requireOwner, (_req, res) => {
    repo.deleteRestaurant(rowOf(res).slug);
    res.status(204).end();
  });

  /** Valida o que é específico de salvar um prato (foto, publicação). Retorna a mensagem de erro ou null. */
  const dishProblem = (slug: string, dish: Dish): string | null => {
    if (dish.photoId) {
      if (!repo.photoBelongs(slug, dish.photoId)) return "Foto inválida. Envie a foto de novo.";
      if (dish.photoAlt.trim().length < 3) return "Descreva a foto para quem não consegue vê-la.";
    }
    if (dish.status === "publicado" && (dish.priceCents <= 0 || !dish.summary)) return "Para publicar, informe preço e resumo.";
    return null;
  };

  app.put("/api/cardapios/:slug/pratos/:id", requireOwner, json, (req, res) => {
    const row = rowOf(res);
    const id = String(req.params.id);
    if (!DISH_ID_PATTERN.test(id)) return void notFound(res, "Prato não encontrado.");
    // O id do endereço vale mais que o do corpo da requisição.
    const dish = sanitizeDish(isObj(req.body) ? { ...req.body, id } : null);
    if (!dish) return void res.status(400).json({ error: "Prato inválido. Informe ao menos o nome." });
    const problem = dishProblem(row.slug, dish);
    if (problem) return void res.status(400).json({ error: problem });
    const saved: Dish = { ...dish, updatedAt: new Date().toISOString() };
    if (!repo.upsertDish(row.slug, saved)) return void res.status(409).json({ error: `O cardápio já tem o máximo de ${LIMITS.dishes} pratos.` });
    res.json(saved);
  });

  app.patch("/api/cardapios/:slug/pratos/:id", requireOwner, json, (req, res) => {
    const row = rowOf(res);
    const id = String(req.params.id);
    const soldOut = isObj(req.body) ? req.body.soldOut : undefined;
    if (typeof soldOut !== "boolean") return void res.status(400).json({ error: "Informe soldOut verdadeiro ou falso." });
    const current = repo.listDishes(row.slug, false).find((d) => d.id === id);
    if (!current) return void notFound(res, "Prato não encontrado.");
    const saved: Dish = { ...current, soldOut, updatedAt: new Date().toISOString() };
    repo.upsertDish(row.slug, saved);
    res.json(saved);
  });

  app.delete("/api/cardapios/:slug/pratos/:id", requireOwner, (req, res) => {
    const row = rowOf(res);
    if (!repo.deleteDish(row.slug, String(req.params.id))) return void notFound(res, "Prato não encontrado.");
    res.status(204).end();
  });

  /** Importação em lote (planilha). Sempre entra como rascunho e nunca com foto. */
  app.post("/api/cardapios/:slug/pratos-lote", requireOwner, jsonBatch, (req, res) => {
    const row = rowOf(res);
    const list = isObj(req.body) && Array.isArray(req.body.dishes) ? req.body.dishes.slice(0, 100) : null;
    if (!list) return void res.status(400).json({ error: "Envie a lista de pratos." });
    const dishes: Dish[] = [];
    let invalid = 0;
    for (const raw of list) {
      const d = sanitizeDish(isObj(raw) ? { ...raw, status: "rascunho", photoId: "", photoAlt: "" } : null);
      if (d) dishes.push({ ...d, updatedAt: new Date().toISOString() });
      else invalid++;
    }
    const { saved, skipped } = repo.insertDishes(row.slug, dishes);
    res.status(201).json({ saved, skipped: skipped + invalid });
  });

  app.post(
    "/api/cardapios/:slug/fotos",
    rateLimit(limiters.upload, "foto"),
    requireOwner,
    express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: MAX_PHOTO_BYTES }),
    (req, res) => {
      const row = rowOf(res);
      const body: unknown = req.body;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        return void res.status(415).json({ error: "Envie uma imagem JPEG, PNG ou WebP." });
      }
      // Confere o conteúdo real: o tipo informado pelo cliente pode mentir.
      const mime = detectImage(body);
      if (!mime || mime !== req.headers["content-type"]) {
        return void res.status(415).json({ error: "O arquivo não é uma imagem JPEG, PNG ou WebP válida." });
      }
      const id = newId();
      if (!repo.insertPhoto(row.slug, id, mime, body)) {
        return void res.status(409).json({ error: "O limite de fotos deste cardápio foi atingido. Apague fotos que não usa mais." });
      }
      res.status(201).json({ photoId: id });
    },
  );

  app.use("/api", (_req, res) => notFound(res, "Rota não encontrada."));

  /* --------------------------------- o site --------------------------------- */

  if (staticDir && fs.existsSync(path.join(staticDir, "index.html"))) {
    app.use(
      express.static(staticDir, {
        index: false,
        setHeaders(res, file) {
          if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        },
      }),
    );
    // Qualquer outro endereço (ex.: /casa-do-ipe) é uma página do site; ele decide se o cardápio existe.
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(staticDir, "index.html"));
    });
  }

  /* ----------------------------------- erros ----------------------------------- */

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const e = err as { type?: string; status?: number; message?: string };
    if (e.type === "entity.too.large") return void res.status(413).json({ error: "Conteúdo grande demais." });
    if (e.type === "entity.parse.failed" || err instanceof SyntaxError) return void res.status(400).json({ error: "JSON inválido." });
    // Nunca devolve detalhes internos ao cliente.
    console.error("Erro:", e.message ?? err);
    res.status(500).json({ error: "Erro interno." });
  });

  return app;
}

/** Limite por conta (e não por endereço IP), para ações que só quem está logado faz. */
function rateLimitByAccount(limiter: RateLimiter): RequestHandler {
  return (_req, res, next) => {
    const account = accountOf(res);
    if (!account || !limiter.hit(`conta|${account.id}`)) {
      return void res.status(429).json({ error: "Muitas tentativas. Aguarde um pouco e tente de novo." });
    }
    next();
  };
}
