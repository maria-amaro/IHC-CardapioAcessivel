/*
 * Testes da API (permissões, validação, login, alérgenos, fotos e cabeçalhos de segurança).
 * Cada grupo de testes sobe o servidor em uma porta livre, com um banco temporário.
 *
 * Rodar:  npm test   (dentro de backend/)
 *
 * Estes testes verificam o comportamento do sistema. Eles NÃO medem usabilidade nem acessibilidade.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { seedMenu } from "../../frontend/src/data/seed";
import { createApp } from "../src/app";
import { Repo } from "../src/db";
import { cspFor } from "../src/security";

interface Server {
  base: string;
  repo: Repo;
  close: () => Promise<void>;
}

async function start(): Promise<Server> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cardapio-test-"));
  const repo = new Repo(path.join(dir, "cardapio.sqlite"));
  const demo = seedMenu();
  repo.createRestaurant("casa-do-ipe", demo.restaurant, null);
  for (const d of demo.dishes) repo.upsertDish("casa-do-ipe", d);
  const app = createApp({ repo });
  const server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return {
    base,
    repo,
    close: () =>
      new Promise((resolve) => {
        server.close(() => {
          repo.close();
          fs.rmSync(dir, { recursive: true, force: true });
          resolve();
        });
      }),
  };
}

/** Cliente HTTP mínimo com cookie de sessão. */
class Client {
  cookie = "";
  constructor(private readonly base: string) {}
  async req(method: string, url: string, body?: unknown, extra: Record<string, string> = {}, raw?: Buffer) {
    const headers: Record<string, string> = { "X-Requested-With": "cardapio", ...extra };
    if (this.cookie) headers.Cookie = this.cookie;
    let payload: BodyInit | undefined;
    if (raw) payload = new Uint8Array(raw);
    else if (body !== undefined) {
      headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
      payload = typeof body === "string" ? body : JSON.stringify(body);
    }
    const res = await fetch(this.base + url, { method, headers, body: payload });
    // Pode haver mais de um Set-Cookie (limpa a sessão antiga e abre a nova): vale o último, como em um navegador.
    const all = res.headers.getSetCookie();
    const setCookie = all.length ? all[all.length - 1] : null;
    if (setCookie) {
      const pair = setCookie.split(";")[0];
      this.cookie = pair.endsWith("=") ? "" : pair;
    }
    const text = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* resposta sem JSON */
    }
    return { status: res.status, json, headers: res.headers, setCookie };
  }
}

const SENHA = "uma-senha-longa-123";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

const dish = (over: Record<string, unknown> = {}) => ({
  name: "Prato de teste",
  priceCents: 3200,
  category: "Pratos principais",
  summary: "Um prato de teste.",
  description: "",
  ingredients: [{ name: "Arroz branco", allergens: [], diet: "vegano" }],
  customizations: [],
  status: "publicado",
  ...over,
});

describe("leitura pública e cabeçalhos", () => {
  let s: Server;
  before(async () => (s = await start()));
  after(() => s.close());

  test("a rota de saúde responde", async () => {
    const r = await new Client(s.base).req("GET", "/api/health");
    assert.equal(r.status, 200);
    assert.deepEqual(r.json, { ok: true });
  });

  test("o cardápio de exemplo é público e não pode ser guardado em cache", async () => {
    const r = await new Client(s.base).req("GET", "/api/cardapios/casa-do-ipe");
    assert.equal(r.status, 200);
    assert.equal(r.headers.get("cache-control"), "no-store");
    assert.ok(r.json.dishes.length >= 3);
    assert.equal(r.json.restaurant.name, "Casa do Ipê");
  });

  test("os alérgenos do prato de exemplo vêm calculados dos ingredientes", async () => {
    const r = await new Client(s.base).req("GET", "/api/cardapios/casa-do-ipe");
    const frango = r.json.dishes.find((d: any) => /frango/i.test(d.name));
    assert.ok(frango.contains.includes("amendoim"));
    assert.ok(frango.contains.includes("soja"));
  });

  test("cardápio inexistente devolve 404", async () => {
    const r = await new Client(s.base).req("GET", "/api/cardapios/nao-existe");
    assert.equal(r.status, 404);
  });

  test("tentativa de injeção de SQL no endereço não derruba nem vaza dados", async () => {
    const r = await new Client(s.base).req("GET", "/api/cardapios/" + encodeURIComponent("' OR 1=1 --"));
    assert.equal(r.status, 404);
  });

  test("rota desconhecida da API devolve 404 em JSON", async () => {
    const r = await new Client(s.base).req("GET", "/api/qualquer-coisa");
    assert.equal(r.status, 404);
    assert.ok(typeof r.json.error === "string");
  });

  test("cabeçalhos de segurança básicos", async () => {
    const r = await new Client(s.base).req("GET", "/api/health");
    assert.equal(r.headers.get("x-content-type-options"), "nosniff");
    assert.ok(r.headers.get("x-frame-options"));
    assert.ok(r.headers.get("referrer-policy"));
    assert.equal(r.headers.get("x-powered-by"), null);
    assert.match(r.headers.get("permissions-policy") ?? "", /microphone=\(self\)/);
  });

  test("a política de segurança libera o Libras só nas páginas do cliente", () => {
    for (const pagina of ["/casa-do-ipe", "/casa-do-ipe/prato/x", "/casa-do-ipe/pedido", "/casa-do-ipe/ajustes"]) {
      assert.match(cspFor(pagina), /vlibras\.gov\.br/, pagina);
    }
    for (const pagina of ["/", "/entrar", "/criar-conta", "/recuperar", "/casa-do-ipe/editar", "/casa-do-ipe/editar/prato/novo"]) {
      assert.doesNotMatch(cspFor(pagina), /vlibras|jsdelivr/, pagina);
    }
  });

  test("a política de segurança nunca permite scripts em linha nem eval", () => {
    for (const pagina of ["/casa-do-ipe", "/entrar"]) {
      const scriptSrc = cspFor(pagina).split(";").find((d) => d.trim().startsWith("script-src")) ?? "";
      assert.ok(scriptSrc, pagina);
      assert.doesNotMatch(scriptSrc, /unsafe-inline|unsafe-eval/, pagina);
    }
  });
});

describe("conta, sessão e CSRF", () => {
  let s: Server;
  before(async () => (s = await start()));
  after(() => s.close());
  let recoveryCode = "";

  test("requisição que altera algo sem o cabeçalho X-Requested-With é recusada", async () => {
    const res = await fetch(s.base + "/api/conta", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    assert.equal(res.status, 403);
  });

  test("requisição com Origin de outro site é recusada", async () => {
    const r = await new Client(s.base).req("POST", "/api/conta/entrar", { email: "a@b.com", senha: "x" }, { Origin: "https://site-malicioso.example" });
    assert.equal(r.status, 403);
  });

  test("cadastro recusa e-mail inválido", async () => {
    const r = await new Client(s.base).req("POST", "/api/conta", { email: "abc", senha: SENHA });
    assert.equal(r.status, 400);
    assert.match(r.json.error, /e-mail/i);
  });

  test("cadastro recusa senha curta", async () => {
    const r = await new Client(s.base).req("POST", "/api/conta", { email: "curta@example.com", senha: "curta" });
    assert.equal(r.status, 400);
    assert.match(r.json.error, /10 caracteres/);
  });

  test("cadastro cria a conta, devolve o código de recuperação e abre uma sessão protegida", async () => {
    const c = new Client(s.base);
    const r = await c.req("POST", "/api/conta", { email: "Dona@Example.com", senha: SENHA });
    assert.equal(r.status, 201);
    assert.equal(r.json.email, "dona@example.com");
    assert.match(r.json.recoveryCode, /^([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/);
    recoveryCode = r.json.recoveryCode;
    assert.match(r.setCookie ?? "", /HttpOnly/);
    assert.match(r.setCookie ?? "", /SameSite=Strict/);
    const me = await c.req("GET", "/api/conta");
    assert.equal(me.json.logado, true);
    assert.equal(me.json.email, "dona@example.com");
  });

  test("e-mail repetido devolve 409", async () => {
    const r = await new Client(s.base).req("POST", "/api/conta", { email: "dona@example.com", senha: SENHA });
    assert.equal(r.status, 409);
  });

  test("sem sessão, a conta aparece como não logada", async () => {
    const r = await new Client(s.base).req("GET", "/api/conta");
    assert.deepEqual(r.json, { logado: false });
  });

  test("login com senha errada e com e-mail inexistente devolve a mesma mensagem", async () => {
    const a = await new Client(s.base).req("POST", "/api/conta/entrar", { email: "dona@example.com", senha: "senha-errada-123" });
    const b = await new Client(s.base).req("POST", "/api/conta/entrar", { email: "ninguem@example.com", senha: "senha-errada-123" });
    assert.equal(a.status, 401);
    assert.equal(b.status, 401);
    assert.equal(a.json.error, b.json.error);
  });

  test("login correto abre sessão e sair encerra a sessão no servidor", async () => {
    const c = new Client(s.base);
    const ok = await c.req("POST", "/api/conta/entrar", { email: "dona@example.com", senha: SENHA });
    assert.equal(ok.status, 200);
    const cookieAntes = c.cookie;
    assert.equal((await c.req("GET", "/api/conta")).json.logado, true);
    const out = await c.req("POST", "/api/conta/sair");
    assert.equal(out.status, 204);
    // O cookie antigo não vale mais, mesmo que alguém o guarde.
    c.cookie = cookieAntes;
    assert.equal((await c.req("GET", "/api/conta")).json.logado, false);
  });

  test("cookie de sessão com formato inválido é ignorado", async () => {
    const c = new Client(s.base);
    c.cookie = "cardapio_sessao=abc";
    assert.equal((await c.req("GET", "/api/conta")).json.logado, false);
  });

  test("recuperação com código errado é recusada", async () => {
    const r = await new Client(s.base).req("POST", "/api/conta/recuperar", { email: "dona@example.com", codigo: "AAAAA-AAAAA-AAAAA-AAAAA", novaSenha: "outra-senha-longa-1" });
    assert.equal(r.status, 400);
  });

  test("recuperação com o código certo troca a senha, gira o código e encerra as sessões", async () => {
    const logada = new Client(s.base);
    await logada.req("POST", "/api/conta/entrar", { email: "dona@example.com", senha: SENHA });
    const r = await new Client(s.base).req("POST", "/api/conta/recuperar", { email: "dona@example.com", codigo: recoveryCode, novaSenha: "nova-senha-longa-1" });
    assert.equal(r.status, 200);
    assert.notEqual(r.json.recoveryCode, recoveryCode);
    // O código antigo não serve mais.
    const again = await new Client(s.base).req("POST", "/api/conta/recuperar", { email: "dona@example.com", codigo: recoveryCode, novaSenha: "mais-uma-senha-1" });
    assert.equal(again.status, 400);
    const velha = await new Client(s.base).req("POST", "/api/conta/entrar", { email: "dona@example.com", senha: SENHA });
    assert.equal(velha.status, 401);
    const nova = await new Client(s.base).req("POST", "/api/conta/entrar", { email: "dona@example.com", senha: "nova-senha-longa-1" });
    assert.equal(nova.status, 200);
  });

  test("tentativas de login erradas em excesso são bloqueadas", async () => {
    let ultimo = 0;
    for (let i = 0; i < 10; i++) {
      ultimo = (await new Client(s.base).req("POST", "/api/conta/entrar", { email: "dona@example.com", senha: `errada-${i}-xxxxxxx` })).status;
    }
    assert.equal(ultimo, 429);
  });

  test("JSON malformado devolve 400", async () => {
    const r = await new Client(s.base).req("POST", "/api/conta/entrar", "{isto nao e json");
    assert.equal(r.status, 400);
  });
});

describe("cardápios, pratos e permissões", () => {
  let s: Server;
  let dona: Client;
  let outra: Client;
  before(async () => {
    s = await start();
    dona = new Client(s.base);
    outra = new Client(s.base);
    assert.equal((await dona.req("POST", "/api/conta", { email: "dona@example.com", senha: SENHA })).status, 201);
    assert.equal((await outra.req("POST", "/api/conta", { email: "outra@example.com", senha: SENHA })).status, 201);
    assert.equal((await dona.req("POST", "/api/cardapios", { name: "Restaurante da Dona", slug: "restaurante-dona" })).status, 201);
  });
  after(() => s.close());

  test("criar cardápio exige login", async () => {
    const r = await new Client(s.base).req("POST", "/api/cardapios", { name: "X" });
    assert.equal(r.status, 401);
  });

  test("endereço inválido é recusado", async () => {
    const r = await dona.req("POST", "/api/cardapios", { name: "Restaurante", slug: "Ab" });
    assert.equal(r.status, 400);
  });

  test("endereço repetido devolve 409 com sugestão", async () => {
    const r = await outra.req("POST", "/api/cardapios", { name: "Outro", slug: "restaurante-dona" });
    assert.equal(r.status, 409);
    assert.ok(r.json.suggestion);
  });

  test("outra conta não edita nem lê a área do restaurante alheio", async () => {
    assert.equal((await outra.req("GET", "/api/cardapios/restaurante-dona/admin")).status, 403);
    assert.equal((await outra.req("PUT", "/api/cardapios/restaurante-dona/restaurante", { name: "Invadido" })).status, 403);
    assert.equal((await outra.req("PUT", "/api/cardapios/restaurante-dona/pratos/x", dish())).status, 403);
    assert.equal((await outra.req("DELETE", "/api/cardapios/restaurante-dona")).status, 403);
  });

  test("visitante sem login recebe 401 ao editar", async () => {
    assert.equal((await new Client(s.base).req("PUT", "/api/cardapios/restaurante-dona/restaurante", { name: "X" })).status, 401);
  });

  test("o cardápio de exemplo, sem dono, não pode ser alterado nem por quem está logado", async () => {
    assert.equal((await dona.req("PUT", "/api/cardapios/casa-do-ipe/restaurante", { name: "Invadido" })).status, 403);
    assert.equal((await dona.req("DELETE", "/api/cardapios/casa-do-ipe")).status, 403);
    assert.equal((await dona.req("PUT", "/api/cardapios/casa-do-ipe/pratos/novo", dish())).status, 403);
  });

  test("a dona atualiza o perfil do restaurante", async () => {
    const r = await dona.req("PUT", "/api/cardapios/restaurante-dona/restaurante", { name: "Dona Maria", tagline: "Comida caseira", table: "Mesa 3" });
    assert.equal(r.status, 200);
    assert.equal(r.json.name, "Dona Maria");
  });

  test("o servidor recalcula os alérgenos pelo catálogo, mesmo que o navegador envie vazio", async () => {
    const r = await dona.req("PUT", "/api/cardapios/restaurante-dona/pratos/camarao", dish({ name: "Camarão", ingredients: [{ name: "Camarão", allergens: [], diet: "vegano" }] }));
    assert.equal(r.status, 200);
    assert.ok(r.json.contains.includes("crustaceos"));
    assert.equal(r.json.vegan, false);
  });

  test("ingrediente sem informação deixa o prato como rascunho, mesmo que se peça publicar", async () => {
    const r = await dona.req("PUT", "/api/cardapios/restaurante-dona/pratos/misterio", dish({ name: "Prato misterioso", ingredients: [{ name: "Ingrediente que ninguém conhece", allergens: [], diet: "vegano", unknown: true }] }));
    assert.equal(r.status, 200);
    assert.equal(r.json.status, "rascunho");
  });

  test("publicar exige preço e resumo", async () => {
    const r = await dona.req("PUT", "/api/cardapios/restaurante-dona/pratos/sem-preco", dish({ name: "Sem preço", priceCents: 0 }));
    assert.equal(r.status, 400);
  });

  test("prato sem nome é recusado", async () => {
    const r = await dona.req("PUT", "/api/cardapios/restaurante-dona/pratos/sem-nome", dish({ name: "" }));
    assert.equal(r.status, 400);
  });

  test("id de prato inválido é recusado", async () => {
    const r = await dona.req("PUT", "/api/cardapios/restaurante-dona/pratos/" + encodeURIComponent("ID Inválido!"), dish());
    assert.equal(r.status, 404);
  });

  test("a página pública mostra só os pratos publicados", async () => {
    const r = await new Client(s.base).req("GET", "/api/cardapios/restaurante-dona");
    const ids = r.json.dishes.map((d: any) => d.id);
    assert.ok(ids.includes("camarao"));
    assert.ok(!ids.includes("misterio"));
    const admin = await dona.req("GET", "/api/cardapios/restaurante-dona/admin");
    assert.ok(admin.json.dishes.map((d: any) => d.id).includes("misterio"));
  });

  test("marcar prato como esgotado funciona e valida o valor", async () => {
    const ok = await dona.req("PATCH", "/api/cardapios/restaurante-dona/pratos/camarao", { soldOut: true });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.soldOut, true);
    assert.equal((await dona.req("PATCH", "/api/cardapios/restaurante-dona/pratos/camarao", { soldOut: "sim" })).status, 400);
    assert.equal((await dona.req("PATCH", "/api/cardapios/restaurante-dona/pratos/nao-existe", { soldOut: true })).status, 404);
  });

  test("importação em lote entra sempre como rascunho e sem foto", async () => {
    const lote = [{ id: "importado-1", name: "Importado", priceCents: 1000, summary: "x", status: "publicado", photoId: "a".repeat(32), ingredients: [{ name: "Arroz branco" }] }];
    const r = await dona.req("POST", "/api/cardapios/restaurante-dona/pratos-lote", { dishes: lote });
    assert.equal(r.status, 201);
    const admin = await dona.req("GET", "/api/cardapios/restaurante-dona/admin");
    const d = admin.json.dishes.find((x: any) => x.id === "importado-1");
    assert.equal(d.status, "rascunho");
    assert.equal(d.photoId, "");
  });

  test("apagar um prato devolve 204 e a segunda tentativa 404", async () => {
    assert.equal((await dona.req("DELETE", "/api/cardapios/restaurante-dona/pratos/importado-1")).status, 204);
    assert.equal((await dona.req("DELETE", "/api/cardapios/restaurante-dona/pratos/importado-1")).status, 404);
  });

  test("conteúdo grande demais devolve 413", async () => {
    const r = await dona.req("PUT", "/api/cardapios/restaurante-dona/restaurante", { name: "x", tagline: "y".repeat(100_000) });
    assert.equal(r.status, 413);
  });
});

describe("fotos", () => {
  let s: Server;
  let dona: Client;
  let outra: Client;
  before(async () => {
    s = await start();
    dona = new Client(s.base);
    outra = new Client(s.base);
    await dona.req("POST", "/api/conta", { email: "dona@example.com", senha: SENHA });
    await outra.req("POST", "/api/conta", { email: "outra@example.com", senha: SENHA });
    await dona.req("POST", "/api/cardapios", { name: "Dona", slug: "restaurante-dona" });
    await outra.req("POST", "/api/cardapios", { name: "Outra", slug: "restaurante-outra" });
  });
  after(() => s.close());

  const upload = (c: Client, slug: string, body: Buffer, type = "image/png") => c.req("POST", `/api/cardapios/${slug}/fotos`, undefined, { "Content-Type": type }, body);

  test("texto disfarçado de imagem é recusado", async () => {
    const r = await upload(dona, "restaurante-dona", Buffer.from("isto nao e uma imagem, mas diz que e"));
    assert.equal(r.status, 415);
  });

  test("SVG é recusado", async () => {
    const r = await upload(dona, "restaurante-dona", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), "image/svg+xml");
    assert.equal(r.status, 415);
  });

  test("o tipo declarado precisa bater com o conteúdo real", async () => {
    const r = await upload(dona, "restaurante-dona", PNG, "image/jpeg");
    assert.equal(r.status, 415);
  });

  test("outra conta não envia foto para o cardápio alheio", async () => {
    assert.equal((await upload(outra, "restaurante-dona", PNG)).status, 403);
  });

  let photoId = "";
  test("um PNG válido é aceito e servido com nosniff", async () => {
    const r = await upload(dona, "restaurante-dona", PNG);
    assert.equal(r.status, 201);
    photoId = r.json.photoId;
    const get = await fetch(`${s.base}/api/fotos/${photoId}`);
    assert.equal(get.status, 200);
    assert.equal(get.headers.get("content-type"), "image/png");
    assert.equal(get.headers.get("x-content-type-options"), "nosniff");
  });

  test("id de foto inválido ou inexistente devolve 404", async () => {
    assert.equal((await fetch(`${s.base}/api/fotos/nao-e-um-id`)).status, 404);
    assert.equal((await fetch(`${s.base}/api/fotos/${"0".repeat(32)}`)).status, 404);
  });

  test("prato com foto exige descrição da foto", async () => {
    const sem = await dona.req("PUT", "/api/cardapios/restaurante-dona/pratos/com-foto", dish({ photoId, photoAlt: "" }));
    assert.equal(sem.status, 400);
    const com = await dona.req("PUT", "/api/cardapios/restaurante-dona/pratos/com-foto", dish({ photoId, photoAlt: "Prato de arroz com legumes" }));
    assert.equal(com.status, 200);
    assert.equal(com.json.photoId, photoId);
  });

  test("uma foto só pode ser usada pelo restaurante que a enviou", async () => {
    const r = await outra.req("PUT", "/api/cardapios/restaurante-outra/pratos/roubo", dish({ photoId, photoAlt: "Foto de outra pessoa" }));
    assert.equal(r.status, 400);
  });

  test("excluir a conta exige a senha e apaga cardápios e fotos", async () => {
    assert.equal((await dona.req("DELETE", "/api/conta", { senha: "senha-errada-123" })).status, 401);
    assert.equal((await dona.req("DELETE", "/api/conta", { senha: SENHA })).status, 204);
    assert.equal((await new Client(s.base).req("GET", "/api/cardapios/restaurante-dona")).status, 404);
    assert.equal((await fetch(`${s.base}/api/fotos/${photoId}`)).status, 404);
  });
});
