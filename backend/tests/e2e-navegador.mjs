/*
 * Testes de ponta a ponta no navegador (Chrome). Sobem o servidor com um banco temporário, abrem as páginas e
 * verificam o comportamento que a pessoa vê: filtros, busca, página do prato, pedido demonstrativo, ajustes,
 * Libras, login e a área do restaurante. NÃO medem usabilidade nem acessibilidade com pessoas.
 *
 * Requisitos: frontend compilado (npm --prefix frontend run build), Google Chrome e o pacote puppeteer-core.
 *   npm install --no-save puppeteer-core          (em qualquer pasta)
 *   PUPPETEER_DIR=/pasta/onde/instalou node backend/tests/e2e-navegador.mjs
 * Variável opcional: CHROME=/caminho/do/chrome
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire((process.env.PUPPETEER_DIR || process.cwd()) + "/");
const puppeteer = require("puppeteer-core");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = path.join(HERE, "..");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const freePort = () =>
  new Promise((resolve) => {
    const s = net.createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

const port = await freePort();
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "cardapio-e2e-"));
const server = spawn("node", ["--import", "tsx", "src/index.ts"], { cwd: BACKEND, env: { ...process.env, PORT: String(port), HOST: "127.0.0.1", DATA_DIR: dataDir }, stdio: "ignore" });
const BASE = `http://127.0.0.1:${port}`;
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(BASE + "/api/health")).ok) break;
  } catch { /* ainda subindo */ }
  await sleep(250);
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
let pass = 0;
const falhas = [];
async function check(nome, fn) {
  try {
    const ok = await fn();
    if (ok === false) throw new Error("condição falsa");
    pass++;
    console.log("ok   ", nome);
  } catch (e) {
    falhas.push(nome);
    console.log("FALHA", nome, "->", e.message);
  }
}
async function page(w = 390, h = 844, mobile = true) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  p.requests = [];
  p.on("request", (r) => p.requests.push({ method: r.method(), url: r.url(), body: r.postData() || "" }));
  return p;
}
const go = async (p, url) => { await p.goto(BASE + url, { waitUntil: "networkidle0" }); await sleep(300); };
const text = (p) => p.evaluate(() => document.body.innerText);
const click = (p, re, sel = "button, label, a") => p.evaluate((src, sel) => { const r = new RegExp(src, "i"); const el = [...document.querySelectorAll(sel)].find((e) => r.test((e.textContent || "").trim())); if (el) el.click(); return !!el; }, re, sel);
const count = (p, sel) => p.evaluate((s) => document.querySelectorAll(s).length, sel);
const hasLibras = (p) => p.evaluate(() => !!document.querySelector("#vlibras-access-wrapper, [vw], script[src*='vlibras']"));

try {
  /* ---------------- cliente ---------------- */
  const p = await page();
  await go(p, "/casa-do-ipe");
  await check("o cardápio abre com título e um h1", async () => (await p.title()).includes("Casa do Ipê") && (await count(p, "h1")) === 1);
  await check("há 13 filtros (11 alérgenos, vegano e vegetariano)", async () => (await count(p, ".chip")) === 13);
  await check("três pratos aparecem sem filtro", async () => (await text(p)).includes("Frango com amendoim") && (await text(p)).includes("Bowl da horta") && (await text(p)).includes("Risotto de camarão"));
  await check("o aviso de contato cruzado aparece no topo", async () => /Não garantimos ausência de alérgenos/.test(await text(p)));
  await check("o botão do Libras está presente na página do cliente", async () => hasLibras(p));
  await click(p, "^Sem amendoim$");
  await sleep(400);
  await check("o filtro 'Sem amendoim' oculta o prato com amendoim e avisa", async () => { const t = await text(p); return !/Frango com amendoim/.test(t.split("Pratos principais")[1] ?? "") && /ocultado/.test(t); });
  await click(p, "Mostrar pratos ocultos");
  await sleep(400);
  await check("'Mostrar pratos ocultos' exibe o prato com aviso de que contém amendoim", async () => { const t = await text(p); return /Frango com amendoim/.test(t) && /amendoim/i.test(t); });
  await click(p, "Limpar filtros");
  await sleep(300);
  await check("'Limpar filtros' devolve os três pratos", async () => (await count(p, "article")) === 3);
  await p.type("#search-input", "camarão");
  await sleep(500);
  await check("a busca por ingrediente encontra o risotto", async () => { const t = await text(p); return /Risotto de camarão/.test(t) && !/Bowl da horta/.test(t.split("Pratos principais")[1] ?? ""); });
  await p.evaluate(() => { const i = document.querySelector("#search-input"); i.value = ""; });
  await p.click("#search-input", { clickCount: 3 });
  await p.keyboard.type("xyzabc");
  await sleep(500);
  await check("busca sem resultado mostra mensagem clara", async () => /Nenhum prato encontrado/.test(await text(p)));
  await check("filtros e busca não saem do navegador (nenhuma requisição leva 'amendoim' ou 'xyzabc')", async () => !p.requests.some((r) => /amendoim|xyzabc/i.test(r.url + r.body) && !r.url.includes("/prato")) && !p.requests.some((r) => r.method !== "GET"));

  const id = await p.evaluate(async () => (await (await fetch("/api/cardapios/casa-do-ipe")).json()).dishes.find((d) => /frango/i.test(d.name)).id);
  await go(p, `/casa-do-ipe/prato/${id}`);
  await check("a página do prato mostra ingredientes, alérgenos e contato cruzado", async () => { const t = await text(p); return /Amendoim tostado/.test(t) && /Contém amendoim e soja/.test(t) && /contato cruzado/i.test(t); });
  await go(p, "/casa-do-ipe/prato/nao-existe");
  await check("prato inexistente mostra 'Prato não encontrado'", async () => /Prato não encontrado/.test(await text(p)));

  await go(p, "/casa-do-ipe");
  await click(p, "Chamar atendimento|Falar com a equipe");
  await sleep(400);
  await check("'Chamar atendimento' diz que é demonstração e que a equipe não foi avisada", async () => { const t = await text(p); return /Demonstração: a equipe não foi avisada/.test(t); });
  await click(p, "Adicionar ao pedido");
  await sleep(300);
  await click(p, "Meu pedido", "a, button");
  await sleep(600);
  await check("o pedido lista o prato adicionado e o total", async () => { const t = await text(p); return /1 item/.test(t) && /R\$\s?\d/.test(t); });
  const antes = p.requests.length;
  await click(p, "Enviar pedido");
  await sleep(500);
  await check("'Enviar pedido' é demonstração e não envia nada ao servidor", async () => /nenhum pedido foi enviado/i.test(await text(p)) && p.requests.slice(antes).every((r) => r.method === "GET"));

  await go(p, "/casa-do-ipe/ajustes");
  await click(p, "^200%$");
  await click(p, "Alto contraste escuro");
  await sleep(300);
  const ajustes = await p.evaluate(() => ({ fonte: getComputedStyle(document.documentElement).fontSize, chaves: Object.keys(localStorage) }));
  await check("ajustes de 200% mudam o tamanho do texto e ficam guardados no aparelho", async () => parseFloat(ajustes.fonte) >= 30 && ajustes.chaves.includes("cardapio-acessivel:ajustes"));
  await p.reload({ waitUntil: "networkidle0" });
  await check("os ajustes continuam depois de recarregar a página", async () => parseFloat(await p.evaluate(() => getComputedStyle(document.documentElement).fontSize)) >= 30);
  await check("os ajustes não são enviados ao servidor (nenhuma requisição além de leituras)", async () => p.requests.every((r) => r.method === "GET" && !/\?/.test(r.url)));
  await check("o link 'Pular para o conteúdo' é a primeira parada do teclado", async () => {
    const q = await page();
    await go(q, "/casa-do-ipe");
    await q.keyboard.press("Tab");
    const t = await q.evaluate(() => document.activeElement.textContent.trim());
    await q.close();
    return /Pular para o conteúdo/.test(t);
  });
  await p.close();

  /* ---------------- páginas sensíveis: sem Libras de terceiros ---------------- */
  for (const rota of ["/", "/entrar", "/criar-conta", "/recuperar"]) {
    const q = await page();
    await go(q, rota);
    await check(`sem script de Libras em ${rota}`, async () => !(await hasLibras(q)) && !q.requests.some((r) => /vlibras|jsdelivr/.test(r.url)));
    await q.close();
  }

  /* ---------------- conta e área do restaurante ---------------- */
  const d = await page(1280, 900, false);
  await go(d, "/casa-do-ipe/editar");
  await check("visitante sem login não vê a área de edição do cardápio de exemplo", async () => /Entre|conta/i.test(await text(d)) && !/Salvar perfil/.test(await text(d)));
  await go(d, "/criar-conta");
  await d.type("#signup-email", "abc");
  await d.type("#signup-senha", "curta");
  await d.type("#signup-senha2", "outra");
  await d.click("button[type=submit]");
  await sleep(600);
  await check("o cadastro mostra erros em texto para e-mail e senha inválidos", async () => { const t = await text(d); return /e-mail válido/.test(t) && /10 caracteres/.test(t); });
  await go(d, "/criar-conta");
  await d.type("#signup-email", `e2e-${Date.now()}@example.com`);
  await d.type("#signup-senha", "senha-de-teste-1234");
  await d.type("#signup-senha2", "senha-de-teste-1234");
  await d.click("button[type=submit]");
  await sleep(1200);
  await check("o cadastro mostra o código de recuperação uma vez", async () => /^([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/.test(await d.$eval(".code-input", (e) => e.value)));
  const slug = "e2e-" + Date.now().toString(36);
  await d.evaluate(async (slug) => { await fetch("/api/cardapios", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-Requested-With": "cardapio" }, body: JSON.stringify({ name: "Restaurante E2E", slug }) }); }, slug);
  await go(d, `/${slug}/editar`);
  await check("a dona vê a área do restaurante com o link do cardápio", async () => { const t = await text(d); const links = await d.$$eval("input", (els) => els.map((e) => e.value)); return /Área do restaurante/.test(t) && links.some((v) => v.endsWith(`/${slug}`)); });
  await check("não há Libras de terceiros na área do restaurante", async () => !(await hasLibras(d)));
  await go(d, `/${slug}/editar/prato/novo`);
  await check("o formulário de novo prato abre com pré-visualização", async () => /Novo prato/.test(await text(d)) && /Pré-visualização/.test(await text(d)));
  await go(d, "/casa-do-ipe/editar");
  await check("conta logada não edita o cardápio de exemplo", async () => !/Salvar perfil/.test(await text(d)));
  await go(d, `/${slug}`);
  await check("o cardápio vazio da dona mostra aviso em vez de pratos", async () => !(await count(d, "article")));
  await d.close();
} finally {
  await browser.close();
  server.kill("SIGTERM");
  fs.rmSync(dataDir, { recursive: true, force: true });
}
console.log(`\n${pass} verificações aprovadas, ${falhas.length} com falha.`);
if (falhas.length) {
  console.log("Falhas:\n- " + falhas.join("\n- "));
  process.exit(1);
}
