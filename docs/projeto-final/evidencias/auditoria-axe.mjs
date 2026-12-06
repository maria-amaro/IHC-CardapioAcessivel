import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const OUT = process.env.OUT || "/tmp/ihc-shots";
const LABEL = process.env.LABEL || "depois";
fs.mkdirSync(OUT, { recursive: true });
const axeSrc = fs.readFileSync("/tmp/pt/node_modules/axe-core/axe.min.js", "utf8");
const axeVersion = JSON.parse(fs.readFileSync("/tmp/pt/node_modules/axe-core/package.json", "utf8")).version;

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--no-sandbox"],
});
const results = [];

async function newPage(width, height, mobile) {
  const page = await browser.newPage();
  await page.setBypassCSP(true); // só neste navegador de teste, para poder injetar o axe-core
  await page.setViewport({ width, height, deviceScaleFactor: 2, isMobile: !!mobile, hasTouch: !!mobile });
  return page;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runAxe(page, name, url, extra) {
  const res = await page.evaluate(async (src) => {
    // eslint-disable-next-line no-eval
    (0, eval)(src);
    // eslint-disable-next-line no-undef
    return await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
      resultTypes: ["violations", "incomplete"],
    });
  }, axeSrc);
  const rec = {
    name,
    url,
    violations: res.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      tags: v.tags.filter((t) => /^wcag\d|^best/.test(t)),
      nodes: v.nodes.length,
      targets: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
    })),
    incomplete: res.incomplete.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.length })),
    passes: res.passes.length,
    ...extra,
  };
  results.push(rec);
  console.log(`${name}: ${rec.violations.length} violações, ${rec.incomplete.length} a revisar, ${rec.passes} regras ok`);
  for (const v of rec.violations) console.log(`   - [${v.impact}] ${v.id} (${v.nodes}): ${v.help} ${v.targets[0] || ""}`);
}

async function shot(page, file, fullPage = true) {
  await page.screenshot({ path: `${OUT}/${file}.png`, fullPage });
}

async function go(page, path) {
  await page.goto(BASE + path, { waitUntil: "networkidle0" });
  await sleep(400);
}

for (const [vpName, w, h, mobile] of [["mobile", 390, 844, true], ["desktop", 1280, 800, false]]) {
  const page = await newPage(w, h, mobile);
  await go(page, "/");
  await shot(page, `${vpName}-01-inicial`);
  await runAxe(page, `${vpName} · página inicial`, "/");

  await go(page, "/casa-do-ipe");
  await shot(page, `${vpName}-02-cardapio`);
  await runAxe(page, `${vpName} · cardápio`, "/casa-do-ipe");

  // Filtro "sem amendoim"
  const clicked = await page.evaluate(() => {
    const labels = [...document.querySelectorAll("label, button")];
    const el = labels.find((l) => /amendoim/i.test(l.textContent || "") && !/frango/i.test(l.textContent || ""));
    if (el) { el.click(); return el.textContent.trim().slice(0, 40); }
    return null;
  });
  await sleep(500);
  console.log("filtro clicado:", clicked);
  await shot(page, `${vpName}-03-filtro-amendoim`);
  await runAxe(page, `${vpName} · cardápio com filtro`, "/casa-do-ipe (filtro amendoim)");

  // Detalhe de prato
  const dishId = await page.evaluate(async () => (await (await fetch("/api/cardapios/casa-do-ipe")).json()).dishes[0].id);
  const dishHref = `/casa-do-ipe/prato/${dishId}`;
  await go(page, dishHref);
  await shot(page, `${vpName}-04-prato`);
  await runAxe(page, `${vpName} · detalhe do prato`, dishHref);
  await go(page, "/casa-do-ipe/ajustes");
  await shot(page, `${vpName}-05-ajustes`);
  await runAxe(page, `${vpName} · ajustes`, "/casa-do-ipe/ajustes");

  await go(page, "/casa-do-ipe/pedido");
  await shot(page, `${vpName}-06-pedido`);
  await runAxe(page, `${vpName} · pedido`, "/casa-do-ipe/pedido");

  await go(page, "/entrar");
  await shot(page, `${vpName}-07-entrar`);
  await runAxe(page, `${vpName} · entrar`, "/entrar");

  await go(page, "/criar-conta");
  await shot(page, `${vpName}-08-criar-conta`);
  await runAxe(page, `${vpName} · criar conta`, "/criar-conta");
  await page.close();
}

// Alto contraste + texto grande (preferências salvas no localStorage; descobre as chaves)
{
  const page = await newPage(390, 844, true);
  await go(page, "/casa-do-ipe/ajustes");
  const keys = await page.evaluate(() => Object.keys(localStorage));
  console.log("localStorage keys:", keys);
  const radios = await page.evaluate(() => [...document.querySelectorAll("input[type=radio], button, label")].map((e) => (e.textContent || e.value || "").trim().slice(0, 40)).filter(Boolean).slice(0, 60));
  console.log("controles:", radios.join(" | "));
  await page.close();
}

// Área do restaurante: cria conta de teste e audita a edição
{
  const page = await newPage(1280, 800, false);
  await go(page, "/criar-conta");
  const email = `auditoria-${Date.now()}@example.com`;
  await page.type("#signup-email", email);
  await page.type("#signup-senha", "senha-de-teste-1234");
  await page.type("#signup-senha2", "senha-de-teste-1234");
  await Promise.all([page.waitForNetworkIdle({ idleTime: 500 }).catch(() => {}), page.click("button[type=submit]")]);
  await sleep(800);
  await shot(page, "desktop-09-codigo-recuperacao");
  await runAxe(page, "desktop · código de recuperação", "/criar-conta (após cadastro)");
  // cria um cardápio na conta de teste e audita a edição
  const slug = "auditoria-" + Date.now().toString(36);
  const made = await page.evaluate(async (slug) => {
    const r = await fetch("/api/cardapios", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-Requested-With": "cardapio" }, body: JSON.stringify({ name: "Restaurante de teste", slug }) });
    return r.status;
  }, slug);
  console.log("criar cardápio:", made);
  await go(page, `/${slug}/editar`);
  await shot(page, "desktop-10-area-restaurante");
  await runAxe(page, "desktop · área do restaurante", `/${slug}/editar`);
  await go(page, `/${slug}/editar/prato/novo`);
  await shot(page, "desktop-11-novo-prato");
  await runAxe(page, "desktop · novo prato", `/${slug}/editar/prato/novo`);
  await page.close();
}

fs.writeFileSync(`${OUT}/axe-${LABEL}.json`, JSON.stringify({ axeVersion, date: new Date().toISOString(), base: BASE, results }, null, 2));
await browser.close();
