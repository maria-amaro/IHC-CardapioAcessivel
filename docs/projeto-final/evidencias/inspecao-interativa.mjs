import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = "http://127.0.0.1:3100";
const OUT = "/tmp/ihc-figs";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const result = { data: new Date().toISOString(), base: BASE };

async function mk(w, h, mobile) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: !!mobile, hasTouch: !!mobile });
  return p;
}
const go = async (p, path) => { await p.goto(BASE + path, { waitUntil: "networkidle0" }); await sleep(400); };
const live = (p) => p.evaluate(() => (document.querySelector("[role=status]")?.textContent || "").trim());
const toast = (p) => p.evaluate(() => (document.querySelector(".toast")?.textContent || "").trim());

// ---------- 1. Teclado: percurso até filtrar e abrir um prato
{
  const p = await mk(1280, 900, false);
  await go(p, "/casa-do-ipe");
  const trail = [];
  let foundFilter = false, foundDetail = false;
  for (let i = 1; i <= 80; i++) {
    await p.keyboard.press("Tab");
    const info = await p.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const cs = getComputedStyle(e);
      const outline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
      const shadow = cs.boxShadow && cs.boxShadow !== "none";
      const r = e.getBoundingClientRect();
      return { text: (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40), tag: e.tagName, visibleFocus: outline || !!shadow, w: Math.round(r.width), h: Math.round(r.height) };
    });
    if (!info) continue;
    trail.push({ i, ...info });
    if (!foundFilter && /Sem amendoim/i.test(info.text)) {
      foundFilter = true;
      result.teclado_tabs_ate_filtro_amendoim = i;
      await p.keyboard.press("Space");
      await sleep(400);
      result.teclado_filtro_resultado = await p.evaluate(() => (document.querySelector("[aria-live], .hint")?.textContent || "").slice(0, 80));
      result.teclado_pratos_visiveis_apos_filtro = await p.evaluate(() => document.querySelectorAll("article").length);
    }
    if (foundFilter && !foundDetail && /Ver detalhes/i.test(info.text)) {
      foundDetail = true;
      result.teclado_tabs_ate_ver_detalhes = i;
      await p.keyboard.press("Enter");
      await sleep(600);
      result.teclado_url_apos_enter = p.url().replace(BASE, "");
      break;
    }
  }
  result.teclado_trilha = trail.map((t) => `${t.i}:${t.text}${t.visibleFocus ? "" : " [SEM FOCO VISÍVEL]"}`);
  result.teclado_sem_foco_visivel = trail.filter((t) => !t.visibleFocus).map((t) => t.text);
  // skip link
  const p2 = await mk(1280, 900, false);
  await go(p2, "/casa-do-ipe");
  await p2.keyboard.press("Tab");
  result.primeiro_tab = await p2.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); return { text: e.textContent.trim(), visivel: r.top >= 0 && r.width > 1 }; });
  await p2.close();
  await p.close();
}

// ---------- 2. Reflow e texto ampliado (320 px de largura)
{
  const p = await mk(320, 640, true);
  await go(p, "/casa-do-ipe");
  const medida = () => p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  result.reflow_320_100 = await medida();
  await p.screenshot({ path: `${OUT}/h-reflow320.png`, fullPage: false });
  await go(p, "/casa-do-ipe/ajustes");
  await p.evaluate(() => { [...document.querySelectorAll("label,button")].find((x) => /^200%$/.test((x.textContent || "").trim()))?.click(); });
  await sleep(400);
  await go(p, "/casa-do-ipe");
  result.reflow_320_200 = await medida();
  // espaçamento de texto (WCAG 1.4.12)
  await p.addStyleTag({ content: "*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important} p{margin-bottom:2em !important}" });
  await sleep(300);
  result.reflow_320_200_espacamento = await medida();
  await p.close();
}

// ---------- 3. Tamanho dos alvos de toque (celular 390 px)
{
  const p = await mk(390, 844, true);
  await go(p, "/casa-do-ipe");
  result.alvos = await p.evaluate(() => {
    const els = [...document.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea, [role=switch]")];
    const small = [];
    let min = 999;
    for (const e of els) {
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const m = Math.min(r.width, r.height);
      min = Math.min(min, m);
      if (m < 44) small.push({ t: (e.getAttribute("aria-label") || e.textContent || e.type || e.tagName).trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
    }
    return { total: els.length, menor_lado_min: Math.round(min), abaixo_de_44: small.slice(0, 12), qtd_abaixo_de_44: small.length };
  });
  // ---------- 4. Estados de erro e vazio
  await p.type("#search-input", "xyzabc");
  await sleep(500);
  result.busca_sem_resultado = await p.evaluate(() => document.querySelector("section[aria-labelledby=dishes-title]")?.innerText.slice(0, 160));
  await p.screenshot({ path: `${OUT}/h-sem-resultado.png` });
  await go(p, "/casa-do-ipe/pedido");
  result.pedido_vazio = await p.evaluate(() => document.querySelector("main")?.innerText.slice(0, 200));
  // chamar atendimento
  await go(p, "/casa-do-ipe");
  await p.evaluate(() => { [...document.querySelectorAll("button")].find((x) => /Chamar atendimento|Falar com a equipe/i.test(x.textContent))?.click(); });
  await sleep(400);
  result.chamar_atendimento_mensagem = (await toast(p)) || (await live(p));
  // voz
  await p.evaluate(() => { [...document.querySelectorAll("button")].find((x) => /Navegar por voz/i.test(x.textContent))?.click(); });
  await sleep(600);
  result.voz_resposta = (await toast(p)) || (await live(p));
  result.voz_suporte_neste_navegador = await p.evaluate(() => !!(window.SpeechRecognition || window.webkitSpeechRecognition));
  await p.close();
}
// ---------- 5. Pedido de demonstração
{
  const p = await mk(390, 844, true);
  await go(p, "/casa-do-ipe");
  await p.evaluate(() => { [...document.querySelectorAll("button")].find((x) => /Adicionar ao pedido/i.test(x.textContent))?.click(); });
  await sleep(300);
  await go(p, "/casa-do-ipe/pedido").catch(() => {});
  result.pedido_pagina = await p.evaluate(() => document.querySelector("main")?.innerText.slice(0, 260));
  await p.close();
}
// ---------- 6. Formulários: mensagens de erro
{
  const p = await mk(390, 844, true);
  await go(p, "/entrar");
  await p.type("#login-email", "naoexiste@example.com");
  await p.type("#login-senha", "senha-errada-123");
  await p.click("button[type=submit]");
  await sleep(1000);
  result.login_erro = await p.evaluate(() => (document.querySelector("[role=alert]")?.textContent || document.querySelector("main")?.innerText || "").slice(0, 160));
  await p.screenshot({ path: `${OUT}/h-login-erro.png` });
  await go(p, "/criar-conta");
  await p.type("#signup-email", "abc");
  await p.type("#signup-senha", "curta");
  await p.type("#signup-senha2", "outra");
  await p.click("button[type=submit]");
  await sleep(800);
  result.cadastro_erros = await p.evaluate(() => [...document.querySelectorAll("[id$='-error'], .field-error, [role=alert]")].map((e) => e.textContent.trim()).slice(0, 6));
  await p.screenshot({ path: `${OUT}/h-cadastro-erro.png` });
  await p.close();
}
// ---------- 7. Títulos e idioma por página
{
  const p = await mk(1280, 800, false);
  result.paginas = [];
  for (const path of ["/", "/casa-do-ipe", "/casa-do-ipe/ajustes", "/casa-do-ipe/pedido", "/entrar", "/criar-conta", "/casa-do-ipe/prato/inexistente", "/nao-existe-esse-restaurante"]) {
    await go(p, path);
    result.paginas.push(await p.evaluate((path) => ({ path, titulo: document.title, h1: document.querySelector("h1")?.textContent.trim().slice(0, 50), lang: document.documentElement.lang, landmarks: ["header", "nav", "main", "footer"].filter((t) => document.querySelector(t) || document.querySelector(`[role=${t === "header" ? "banner" : t === "footer" ? "contentinfo" : t}]`)) }), path));
  }
  await p.close();
}
// ---------- 8. Tarefas: número de ações
result.acoes_por_tarefa = {
  T1: "1 toque no filtro 'Sem amendoim' (a lista atualiza na hora e informa pratos ocultos)",
  T2: "1 toque em 'Ver detalhes do prato' (alérgenos e contato cruzado na mesma página)",
  T3: "3 toques em A+ (100→125→150→200%) e 1 no interruptor 'Contraste'; ou 1 toque em Ajustes e escolher",
};
fs.writeFileSync("/Users/mcampinh/Documents/IHC/IHC-CardapioAcessivel/docs/projeto-final/evidencias/inspecao-interativa.json", JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
