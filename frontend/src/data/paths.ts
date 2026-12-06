import { isValidSlug } from "./menu";

/*
 * Endereços do site. Usado pelo navegador (rotas) e pelo servidor (política de segurança por página).
 *
 *   /                              página inicial
 *   /entrar  /criar-conta  /recuperar   conta do restaurante
 *   /nome-do-cardapio              cardápio do restaurante
 *   /nome-do-cardapio/prato/ID     detalhes do prato
 *   /nome-do-cardapio/pedido       meu pedido
 *   /nome-do-cardapio/ajustes      ajustes de acessibilidade
 *   /nome-do-cardapio/editar       área do restaurante
 *   /nome-do-cardapio/editar/prato/novo | /ID
 */

export type Route =
  | { name: "home" }
  | { name: "login" }
  | { name: "signup" }
  | { name: "recover" }
  | { name: "notfound" }
  | { name: "menu"; slug: string }
  | { name: "dish"; slug: string; id: string }
  | { name: "settings"; slug: string }
  | { name: "order"; slug: string }
  | { name: "admin"; slug: string }
  /** id nulo = novo prato */
  | { name: "adminDish"; slug: string; id: string | null };

function safeDecode(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    return "";
  }
}

export function parsePath(pathname: string): Route {
  const parts = pathname.split("/").filter(Boolean).map(safeDecode);
  if (parts.length === 0) return { name: "home" };
  const first = parts[0].toLowerCase();
  if (parts.length === 1) {
    if (first === "entrar") return { name: "login" };
    if (first === "criar-conta") return { name: "signup" };
    if (first === "recuperar") return { name: "recover" };
  }
  const slug = first;
  if (!isValidSlug(slug)) return { name: "notfound" };
  const [, a, b, c] = parts;
  if (parts.length === 1) return { name: "menu", slug };
  if (a === "prato" && b && parts.length === 3) return { name: "dish", slug, id: b };
  if (a === "ajustes" && parts.length === 2) return { name: "settings", slug };
  if (a === "pedido" && parts.length === 2) return { name: "order", slug };
  if (a === "editar") {
    if (parts.length === 2) return { name: "admin", slug };
    if (b === "prato" && c && parts.length === 4) return { name: "adminDish", slug, id: c === "novo" ? null : c };
  }
  return { name: "notfound" };
}

/**
 * Páginas em que o tradutor de Libras (VLibras, de terceiros) pode ser usado: só as de quem consulta o cardápio.
 * A página inicial e a área do restaurante ficam de fora de propósito, porque lidam com a chave de edição
 * e um script de terceiros não deve rodar onde ela pode ser digitada ou lida.
 */
export function allowsLibras(name: Route["name"]): boolean {
  return name === "menu" || name === "dish" || name === "order" || name === "settings";
}
