/*
 * Tradução para Libras com o VLibras, tradutor gratuito do governo federal (https://vlibras.gov.br).
 *
 * É um script de terceiros: ao abrir qualquer página do cardápio, o navegador contacta o vlibras.gov.br
 * (o que expõe o endereço IP e o navegador a esse serviço) e o texto que a pessoa seleciona para traduzir
 * é enviado a ele. O site não tem contas nem senhas, então não há sessão a proteger nesta versão.
 */
const SCRIPT_URL = "https://vlibras.gov.br/app/vlibras-plugin.js";
const LOAD_TIMEOUT_MS = 20000;
let scriptEl: HTMLScriptElement | null = null;

function widgetButton(): HTMLElement | null {
  const w = (window as unknown as { VLibrasWidget?: { initBtn?: HTMLElement } }).VLibrasWidget;
  return w?.initBtn ?? null;
}

/** Carrega o VLibras uma vez e mostra o botão dele, sempre visível, na borda direita da tela. */
export function startLibras() {
  if (scriptEl) return;
  scriptEl = document.createElement("script");
  scriptEl.src = SCRIPT_URL;
  scriptEl.async = true;
  document.head.appendChild(scriptEl);
  const started = Date.now();
  const timer = window.setInterval(() => {
    if (widgetButton()) {
      window.clearInterval(timer);
      // O CSS reserva uma faixa à direita para o botão não cobrir o conteúdo.
      document.documentElement.dataset.libras = "on";
    } else if (Date.now() - started > LOAD_TIMEOUT_MS) {
      window.clearInterval(timer);
    }
  }, 150);
}
