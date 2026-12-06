import { useMemo, useSyncExternalStore, type MouseEvent } from "react";
import { allowsLibras, parsePath, type Route } from "../data/paths";
import { isLibrasLoaded } from "../lib/libras";

export { parsePath, type Route };

export type NavTo = "home" | "login" | "signup" | "recover" | "menu" | "settings" | "order" | "admin" | { dish: string } | { adminDish: string | null };

const EVENT = "cardapio:navigate";

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVENT, cb);
  };
}

const snapshot = () => window.location.pathname;

export function useRoute(): Route {
  const pathname = useSyncExternalStore(subscribe, snapshot, () => "/");
  return useMemo(() => parsePath(pathname), [pathname]);
}

/** Endereço do restaurante na página atual, se houver. */
export function currentSlug(): string | null {
  const r = parsePath(window.location.pathname);
  return "slug" in r ? r.slug : null;
}

export function pathFor(to: NavTo, slug: string | null = currentSlug()): string {
  if (to === "home") return "/";
  if (to === "login") return "/entrar";
  if (to === "signup") return "/criar-conta";
  if (to === "recover") return "/recuperar";
  if (!slug) return "/";
  const base = `/${encodeURIComponent(slug)}`;
  if (to === "menu") return base;
  if (to === "settings") return `${base}/ajustes`;
  if (to === "order") return `${base}/pedido`;
  if (to === "admin") return `${base}/editar`;
  if ("dish" in to) return `${base}/prato/${encodeURIComponent(to.dish)}`;
  return `${base}/editar/prato/${to.adminDish ? encodeURIComponent(to.adminDish) : "novo"}`;
}

/**
 * Troca de página. Se o script de Libras (de terceiros) já está carregado e o destino é uma página sensível
 * (inicial ou área do restaurante), faz uma navegação completa, que descarta o script.
 */
function go(path: string, replace: boolean) {
  if (isLibrasLoaded() && !allowsLibras(parsePath(path.split("?")[0]).name)) {
    if (replace) window.location.replace(path);
    else window.location.assign(path);
    return;
  }
  if (replace) window.history.replaceState(null, "", path);
  else window.history.pushState(null, "", path);
  window.dispatchEvent(new Event(EVENT));
}

export function navigate(to: NavTo, opts: { replace?: boolean } = {}) {
  const path = pathFor(to);
  if (path === window.location.pathname && !window.location.hash) return;
  go(path, !!opts.replace);
}

/** Navega para o cardápio de um restaurante específico (usado fora do contexto de um cardápio, como na página inicial). */
export function navigateToPath(path: string) {
  go(path, false);
}

/** Props para um link interno: mantém o clique com Ctrl/Cmd (abrir em nova aba) funcionando. */
export function linkProps(to: NavTo, slug?: string | null) {
  return pathLinkProps(pathFor(to, slug === undefined ? currentSlug() : slug));
}

/** Igual a linkProps, mas para um caminho já pronto (por exemplo, com parâmetros). */
export function pathLinkProps(path: string) {
  return {
    href: path,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigateToPath(path);
    },
  };
}

/** Endereço de login que volta para `next` depois de entrar. */
export function loginPath(next?: string): string {
  return next && isSafeNext(next) ? `/entrar?proximo=${encodeURIComponent(next)}` : "/entrar";
}

/** Só aceita voltar para páginas do próprio site (evita redirecionamento para sites de fora). */
export function isSafeNext(next: string): boolean {
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\") || next.length > 200) return false;
  const route = parsePath(next.split("?")[0].split("#")[0]);
  return route.name !== "notfound";
}

export function nextFromLocation(): string | null {
  const value = new URLSearchParams(window.location.search).get("proximo");
  return value && isSafeNext(value) ? value : null;
}
