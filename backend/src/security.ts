import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { allowsLibras, parsePath } from "../../frontend/src/data/paths";

/* ------------------------------------------------------------------ */
/* Tokens (sessão e código de recuperação)                             */
/* ------------------------------------------------------------------ */

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/** Token aleatório de 256 bits, em texto seguro para cookie. */
export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export const isTokenShape = (v: string) => TOKEN_PATTERN.test(v);

/** O servidor guarda só o hash do token. Como o token tem 256 bits aleatórios, SHA-256 é suficiente. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function newId(): string {
  return randomBytes(16).toString("hex");
}

const RECOVERY_ALPHABET = "ABCDEFGHJKMNPQRSTVWXYZ23456789"; // sem letras que se confundem (I, L, O, U, 0, 1)

/** Código de recuperação: 20 caracteres (~98 bits), mostrado uma vez. Ex.: AB3DE-FGH2J-KMNPQ-RSTVW */
export function newRecoveryCode(): string {
  let raw = "";
  for (let i = 0; i < 20; i++) raw += RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)];
  return raw.match(/.{5}/g)!.join("-");
}

export function normalizeRecoveryCode(input: string): string {
  return input.replace(/[\s-]/g, "").toUpperCase();
}

export function hashRecoveryCode(code: string): string {
  return createHash("sha256").update(normalizeRecoveryCode(code)).digest("hex");
}

export function safeEqualHex(a: string, b: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(a) || !/^[a-f0-9]{64}$/.test(b)) return false;
  return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

/* ------------------------------------------------------------------ */
/* Senhas: scrypt (da biblioteca padrão do Node)                       */
/* ------------------------------------------------------------------ */

const SCRYPT = { N: 2 ** 16, r: 8, p: 2, keylen: 32, maxmem: 256 * 1024 * 1024 };

function scryptAsync(password: string, salt: Buffer, keylen: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, keylen, options, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

/** Formato guardado: scrypt$N$r$p$sal$hash (os parâmetros ficam junto, para poder aumentá-los no futuro). */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, maxmem: SCRYPT.maxmem });
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, n, r, p, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const N = Number(n), R = Number(r), P = Number(p);
  // Limites de sanidade: um valor adulterado no banco não pode esgotar a memória do servidor.
  if (!Number.isInteger(N) || N < 2 ** 14 || N > 2 ** 17 || R < 1 || R > 16 || P < 1 || P > 4) return false;
  const expected = Buffer.from(hashB64, "base64url");
  const key = await scryptAsync(password, Buffer.from(saltB64, "base64url"), expected.length, { N, r: R, p: P, maxmem: SCRYPT.maxmem });
  return key.length === expected.length && timingSafeEqual(key, expected);
}

let dummyHash: Promise<string> | null = null;
/** Gasta o mesmo tempo de uma verificação real quando o e-mail não existe, para não revelar quais e-mails têm conta. */
export async function burnPasswordTime(password: string): Promise<void> {
  dummyHash ??= hashPassword("senha-falsa-para-igualar-o-tempo");
  await verifyPassword(password, await dummyHash);
}

const EMAIL_PATTERN = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export function normalizeEmail(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const email = input.trim().toLowerCase();
  return email.length <= 254 && EMAIL_PATTERN.test(email) ? email : null;
}

/** Regras de senha: tamanho mínimo e máximo, e nada trivial. Retorna a mensagem de erro, ou null se estiver boa. */
export function passwordProblem(password: unknown, email: string): string | null {
  if (typeof password !== "string") return "Informe a senha.";
  if (password.length < 10) return "A senha precisa ter pelo menos 10 caracteres.";
  if (password.length > 128) return "A senha pode ter no máximo 128 caracteres.";
  if (/^(.)\1+$/.test(password)) return "Escolha uma senha menos previsível.";
  if (password.toLowerCase() === email || email.startsWith(`${password.toLowerCase()}@`)) return "A senha não pode ser igual ao e-mail.";
  return null;
}

/* ------------------------------------------------------------------ */
/* Cookie de sessão                                                    */
/* ------------------------------------------------------------------ */

export const SESSION_COOKIE = "cardapio_sessao";
export const SESSION_IDLE_MS = 7 * 24 * 60 * 60 * 1000;
export const SESSION_MAX_MS = 30 * 24 * 60 * 60 * 1000;

export function readCookie(header: string | undefined, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

export function sessionCookie(token: string, secure: boolean): string {
  return `${SESSION_COOKIE}=${token}; Max-Age=${Math.floor(SESSION_IDLE_MS / 1000)}; Path=/; HttpOnly; SameSite=Strict${secure ? "; Secure" : ""}`;
}

export function clearedSessionCookie(secure: boolean): string {
  return `${SESSION_COOKIE}=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict${secure ? "; Secure" : ""}`;
}

/* ------------------------------------------------------------------ */
/* Proteção contra requisições forjadas por outros sites (CSRF)        */
/* ------------------------------------------------------------------ */

/**
 * Toda requisição que altera algo precisa trazer o cabeçalho X-Requested-With (que um site de fora não consegue
 * enviar sem permissão, pois o servidor não habilita CORS) e, se houver Origin, ele precisa ser o do próprio site.
 * O cookie também é SameSite=Strict, o que já impede o navegador de enviá-lo em requisições de outros sites.
 */
export const requireSameOrigin: RequestHandler = (req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return next();
  const origin = req.headers.origin;
  const host = req.get("host");
  if (req.headers["x-requested-with"] !== "cardapio" || (origin !== undefined && origin !== `${req.protocol}://${host}`)) {
    res.status(403).json({ error: "Requisição não permitida." });
    return;
  }
  next();
};

/* ------------------------------------------------------------------ */
/* Limite de requisições (em memória, por processo)                    */
/* ------------------------------------------------------------------ */

export class RateLimiter {
  private hits = new Map<string, { count: number; reset: number }>();

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
  ) {}

  /** Conta uma tentativa. Retorna false quando o limite foi passado. */
  hit(key: string, now = Date.now()): boolean {
    const cur = this.hits.get(key);
    if (!cur || cur.reset <= now) {
      this.hits.set(key, { count: 1, reset: now + this.windowMs });
      return true;
    }
    cur.count += 1;
    return cur.count <= this.max;
  }

  /** Diz se a chave já estourou o limite, sem contar uma nova tentativa. */
  blocked(key: string, now = Date.now()): boolean {
    const cur = this.hits.get(key);
    return !!cur && cur.reset > now && cur.count > this.max;
  }

  reset(key: string) {
    this.hits.delete(key);
  }

  sweep(now = Date.now()) {
    for (const [k, v] of this.hits) if (v.reset <= now) this.hits.delete(k);
  }
}

export function rateLimit(limiter: RateLimiter, label: string): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!limiter.hit(`${label}|${req.ip ?? "?"}`)) {
      res.status(429).json({ error: "Muitas tentativas. Aguarde um pouco e tente de novo." });
      return;
    }
    next();
  };
}

/* ------------------------------------------------------------------ */
/* Cabeçalhos de segurança                                             */
/* ------------------------------------------------------------------ */

const BASE_CSP = {
  "default-src": ["'self'"],
  "script-src": ["'self'"],
  "style-src": ["'self'"],
  "img-src": ["'self'", "data:"],
  "font-src": ["'self'"],
  "connect-src": ["'self'"],
  "frame-src": ["'none'"],
  "object-src": ["'none'"],
  "base-uri": ["'none'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
} as const;

const toHeader = (policy: Record<string, readonly string[]>) =>
  Object.entries(policy)
    .map(([k, v]) => `${k} ${v.join(" ")}`)
    .join("; ");

/** Política estrita: só código e recursos do próprio site. */
const CSP_STRICT = toHeader(BASE_CSP);

/*
 * Política das páginas do cardápio (só para quem consulta): libera o tradutor de Libras do governo federal (VLibras).
 * As origens foram medidas com o widget real. O código vem de vlibras.gov.br e de um espelho no jsDelivr, restrito
 * ao repositório do VLibras (não ao CDN inteiro). Os estilos do widget são injetados em linha, daí o 'unsafe-inline'
 * de estilo (nunca de script). A tradução do texto selecionado vai para traducao2.vlibras.gov.br.
 */
const VLIBRAS_CDN = "https://cdn.jsdelivr.net/gh/spbgovbr-vlibras/";
const CSP_WITH_LIBRAS = toHeader({
  ...BASE_CSP,
  "script-src": [...BASE_CSP["script-src"], "https://vlibras.gov.br", VLIBRAS_CDN],
  "style-src": [...BASE_CSP["style-src"], "'unsafe-inline'"],
  "img-src": [...BASE_CSP["img-src"], "https://vlibras.gov.br", VLIBRAS_CDN],
  "font-src": [...BASE_CSP["font-src"], "https://vlibras.gov.br", VLIBRAS_CDN],
  "connect-src": [...BASE_CSP["connect-src"], "https://vlibras.gov.br", "https://traducao2.vlibras.gov.br"],
  "frame-src": ["https://vlibras.gov.br"],
});

/** Escolhe a política pelo endereço: login, cadastro, página inicial e área do restaurante (onde há senha) ficam sempre na estrita. */
export function cspFor(pathname: string): string {
  return allowsLibras(parsePath(pathname).name) ? CSP_WITH_LIBRAS : CSP_STRICT;
}

export const securityHeaders: RequestHandler = (req, res, next) => {
  res.setHeader("Content-Security-Policy", cspFor(req.path));
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  // O microfone é necessário para a busca e a navegação por voz.
  res.setHeader("Permissions-Policy", "microphone=(self), camera=(), geolocation=(), payment=()");
  if (req.secure) res.setHeader("Strict-Transport-Security", "max-age=15552000");
  next();
};
