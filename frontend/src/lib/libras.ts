import { useSyncExternalStore } from "react";

/*
 * Tradução para Libras com o VLibras, o tradutor gratuito do governo federal (https://vlibras.gov.br).
 *
 * Isso carrega código de terceiros, então é feito com cuidado:
 *  - só carrega quando a pessoa liga o Libras (nada é pedido a terceiros antes disso);
 *  - só nas páginas de quem consulta o cardápio (ver allowsLibras em data/paths.ts);
 *  - o servidor libera os endereços do VLibras apenas nessas páginas (backend/src/security.ts);
 *  - ao sair para uma página sensível, a página é recarregada para descartar o script.
 *
 * O texto que a pessoa seleciona na página é enviado ao serviço do VLibras para ser traduzido.
 */

const SCRIPT_URL = "https://vlibras.gov.br/app/vlibras-plugin.js";
const LOAD_TIMEOUT_MS = 20000;
const RELOAD_FLAG = "cardapio-acessivel:libras-recarregou";

export type LibrasStatus = "idle" | "loading" | "ready" | "blocked" | "error";

let status: LibrasStatus = "idle";
let scriptEl: HTMLScriptElement | null = null;
const listeners = new Set<() => void>();

function setStatus(next: LibrasStatus) {
  if (status === next) return;
  status = next;
  listeners.forEach((l) => l());
}

export function useLibrasStatus(): LibrasStatus {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => status,
    () => "idle",
  );
}

/** O script de terceiros já foi inserido nesta página (e só sai dela com um recarregamento). */
export function isLibrasLoaded(): boolean {
  return scriptEl !== null;
}

function widgetButton(): HTMLElement | null {
  const w = (window as unknown as { VLibrasWidget?: { initBtn?: HTMLElement } }).VLibrasWidget;
  return w?.initBtn ?? null;
}

function setVisible(visible: boolean) {
  document.querySelectorAll<HTMLElement>('[id^="vlibras"]').forEach((el) => {
    el.style.display = visible ? "" : "none";
  });
  // O botão do VLibras fica fixo na borda direita; o CSS reserva uma faixa para ele não cobrir o conteúdo.
  if (visible) document.documentElement.dataset.libras = "on";
  else delete document.documentElement.dataset.libras;
}

/** Carrega o VLibras (se ainda não carregou) e mostra o botão dele. */
export function startLibras(): Promise<LibrasStatus> {
  if (status === "ready") {
    setVisible(true);
    return Promise.resolve(status);
  }
  if (status === "loading") return waitForSettled();

  setStatus("loading");
  let violated = false;
  const onViolation = (e: SecurityPolicyViolationEvent) => {
    if (/vlibras|jsdelivr/.test(e.blockedURI)) violated = true;
  };
  document.addEventListener("securitypolicyviolation", onViolation);

  if (scriptEl) scriptEl.remove();
  scriptEl = document.createElement("script");
  scriptEl.src = SCRIPT_URL;
  scriptEl.async = true;
  document.head.appendChild(scriptEl);

  return new Promise<LibrasStatus>((resolve) => {
    const started = Date.now();
    const finish = (next: LibrasStatus) => {
      window.clearInterval(timer);
      document.removeEventListener("securitypolicyviolation", onViolation);
      if (next === "ready") {
        window.sessionStorage.removeItem(RELOAD_FLAG);
        setVisible(true);
      }
      setStatus(next);
      resolve(next);
    };
    const timer = window.setInterval(() => {
      if (violated) return finish("blocked");
      if (widgetButton()) return finish("ready");
      if (Date.now() - started > LOAD_TIMEOUT_MS) finish("error");
    }, 150);
    scriptEl!.addEventListener("error", () => finish(violated ? "blocked" : "error"), { once: true });
  });
}

function waitForSettled(): Promise<LibrasStatus> {
  return new Promise((resolve) => {
    const check = () => {
      if (status !== "loading") {
        listeners.delete(check);
        resolve(status);
      }
    };
    listeners.add(check);
  });
}

/** Esconde o botão e a janela do VLibras (o script continua na memória até a página ser recarregada). */
export function stopLibras() {
  if (scriptEl) setVisible(false);
}

/**
 * Quando a página foi aberta com a política de segurança estrita (por exemplo, a página inicial) e depois a pessoa foi
 * para o cardápio, o navegador bloqueia o VLibras. Recarregar a página do cardápio resolve; faz isso uma vez só.
 */
export function reloadToEnableLibras(): boolean {
  if (window.sessionStorage.getItem(RELOAD_FLAG)) return false;
  window.sessionStorage.setItem(RELOAD_FLAG, "1");
  window.location.reload();
  return true;
}
