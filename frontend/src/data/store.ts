import { useMemo, useSyncExternalStore } from "react";
import { ApiError, api } from "./api";
import { DEFAULT_CROSS_CONTACT_DETAIL, DEFAULT_CROSS_CONTACT_NOTICE, type Dish, type MenuData, type RestaurantInfo } from "./menu";

/*
 * Cache do cardápio do restaurante aberto, vindo do servidor.
 * As telas leem daqui; as ações da área do restaurante gravam no servidor e só depois atualizam o cache.
 */

export type MenuStatus = "idle" | "loading" | "ready" | "notfound" | "unauthorized" | "forbidden" | "error";

export interface MenuState {
  slug: string | null;
  status: MenuStatus;
  /** O cache tem os dados completos (inclui rascunhos), não só a versão pública. */
  admin: boolean;
  error: string;
}

const EMPTY: MenuData = {
  restaurant: { name: "", tagline: "", table: "", crossContactNotice: DEFAULT_CROSS_CONTACT_NOTICE, crossContactDetail: DEFAULT_CROSS_CONTACT_DETAIL },
  dishes: [],
};

let menu: MenuData = EMPTY;
let state: MenuState = { slug: null, status: "idle", admin: false, error: "" };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

let token = 0;

/** Carrega o cardápio público, ou o completo (com rascunhos) quando `admin` é verdadeiro e quem está logado é o dono. */
export async function loadMenu(slug: string, admin = false): Promise<void> {
  const mine = ++token;
  if (state.slug !== slug) menu = EMPTY;
  state = { slug, status: "loading", admin: false, error: "" };
  emit();
  try {
    const data = admin ? await api.getAdminMenu(slug) : await api.getMenu(slug);
    if (mine !== token) return;
    menu = { restaurant: data.restaurant, dishes: data.dishes };
    state = { slug, status: "ready", admin, error: "" };
  } catch (e) {
    if (mine !== token) return;
    const err = e instanceof ApiError ? e : new ApiError(0, "Não foi possível carregar o cardápio.");
    menu = EMPTY;
    state = {
      slug,
      status: err.status === 404 ? "notfound" : err.status === 401 ? "unauthorized" : err.status === 403 ? "forbidden" : "error",
      admin: false,
      error: err.message,
    };
  }
  emit();
}

/* ------------------------------ leitura ------------------------------ */

export const getMenu = (): MenuData => menu;
export const getAnyDish = (id: string): Dish | undefined => menu.dishes.find((d) => d.id === id);
export const getPublishedDish = (id: string): Dish | undefined => menu.dishes.find((d) => d.id === id && d.status === "publicado");
export const getPublishedDishes = (): Dish[] => menu.dishes.filter((d) => d.status === "publicado");

export function useMenu(): MenuData {
  return useSyncExternalStore(subscribe, () => menu, () => menu);
}

export function useMenuState(): MenuState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function usePublishedDishes(): Dish[] {
  const { dishes } = useMenu();
  return useMemo(() => dishes.filter((d) => d.status === "publicado"), [dishes]);
}

/* ------------------------- ações da área do restaurante ------------------------- */

/** Executa uma ação do dono. Se a sessão acabou (401), a tela passa a pedir o login de novo. */
async function withOwner<T>(action: (slug: string) => Promise<T>): Promise<T> {
  const slug = state.slug;
  if (!slug) throw new ApiError(401, "Entre na sua conta para continuar.");
  try {
    return await action(slug);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) {
      state = { ...state, status: "unauthorized", error: e.message };
      emit();
    }
    throw e;
  }
}

function put(dish: Dish) {
  const exists = menu.dishes.some((d) => d.id === dish.id);
  menu = { ...menu, dishes: exists ? menu.dishes.map((d) => (d.id === dish.id ? dish : d)) : [...menu.dishes, dish] };
  emit();
}

export const adminActions = {
  saveDish: (dish: Dish) =>
    withOwner(async (slug) => {
      const saved = await api.saveDish(slug, dish);
      put(saved);
      return saved;
    }),

  setSoldOut: (id: string, soldOut: boolean) =>
    withOwner(async (slug) => {
      const saved = await api.setSoldOut(slug, id, soldOut);
      put(saved);
      return saved;
    }),

  deleteDish: (id: string) =>
    withOwner(async (slug) => {
      await api.deleteDish(slug, id);
      menu = { ...menu, dishes: menu.dishes.filter((d) => d.id !== id) };
      emit();
    }),

  importDishes: (dishes: Dish[]) =>
    withOwner(async (slug) => {
      const result = await api.importDishes(slug, dishes);
      menu = { ...menu, dishes: [...menu.dishes, ...result.saved] };
      emit();
      return result;
    }),

  saveRestaurant: (info: RestaurantInfo) =>
    withOwner(async (slug) => {
      const saved = await api.saveRestaurant(slug, info);
      menu = { ...menu, restaurant: saved };
      emit();
      return saved;
    }),

  uploadPhoto: (blob: Blob) => withOwner((slug) => api.uploadPhoto(slug, blob)),

  deleteMenu: () =>
    withOwner(async (slug) => {
      await api.deleteMenu(slug);
      menu = EMPTY;
      state = { slug: null, status: "idle", admin: false, error: "" };
      emit();
    }),
};

/** Esquece o cardápio carregado (ao sair da conta, por exemplo). */
export function resetMenuCache() {
  menu = EMPTY;
  state = { slug: null, status: "idle", admin: false, error: "" };
  emit();
}
