import { isObj, sanitizeDish, sanitizeRestaurant } from "./validate";
import type { Dish, RestaurantInfo } from "./menu";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly data?: Record<string, unknown>,
  ) {
    super(message);
  }
}

export interface MenuPayload {
  slug: string;
  restaurant: RestaurantInfo;
  dishes: Dish[];
}

export interface AccountPayload {
  logado: boolean;
  email: string;
  cardapios: { slug: string; name: string }[];
}

interface RequestOptions {
  body?: unknown;
  /** Corpo binário (foto). */
  blob?: Blob;
}

/**
 * Toda chamada leva o cookie de sessão (mesmo site) e o cabeçalho X-Requested-With, que o servidor exige em
 * qualquer requisição que altera algo (proteção contra requisições forjadas por outros sites).
 */
async function request(method: string, path: string, opts: RequestOptions = {}): Promise<unknown> {
  const headers: Record<string, string> = { "X-Requested-With": "cardapio" };
  let body: BodyInit | undefined;
  if (opts.blob) {
    headers["Content-Type"] = opts.blob.type;
    body = opts.blob;
  } else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }
  let res: Response;
  try {
    res = await fetch(path, { method, headers, body, cache: "no-store", credentials: "same-origin" });
  } catch {
    throw new ApiError(0, "Sem conexão com o servidor. Verifique a internet e tente de novo.");
  }
  if (res.status === 204) return undefined;
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* resposta sem JSON */
  }
  if (!res.ok) {
    const message = isObj(data) && typeof data.error === "string" ? data.error : "Algo deu errado. Tente de novo.";
    throw new ApiError(res.status, message, isObj(data) ? data : undefined);
  }
  return data;
}

/** Revalida o que o servidor devolveu, como defesa extra. */
function parseMenu(raw: unknown): MenuPayload {
  if (!isObj(raw) || typeof raw.slug !== "string" || !Array.isArray(raw.dishes)) throw new ApiError(502, "Resposta inesperada do servidor.");
  const restaurant = sanitizeRestaurant(raw.restaurant);
  if (!restaurant) throw new ApiError(502, "Resposta inesperada do servidor.");
  const dishes = raw.dishes.map(sanitizeDish).filter((d): d is Dish => d !== null);
  return { slug: raw.slug, restaurant, dishes };
}

function parseDish(raw: unknown): Dish {
  const d = sanitizeDish(raw);
  if (!d) throw new ApiError(502, "Resposta inesperada do servidor.");
  return d;
}

function parseAccount(raw: unknown): AccountPayload {
  if (!isObj(raw)) throw new ApiError(502, "Resposta inesperada do servidor.");
  if (raw.logado !== true) return { logado: false, email: "", cardapios: [] };
  const cardapios = Array.isArray(raw.cardapios)
    ? raw.cardapios.filter((c): c is { slug: string; name: string } => isObj(c) && typeof c.slug === "string" && typeof c.name === "string")
    : [];
  return { logado: true, email: typeof raw.email === "string" ? raw.email : "", cardapios };
}

const base = (slug: string) => `/api/cardapios/${encodeURIComponent(slug)}`;

export const api = {
  /* ------------------------------ conta do restaurante ------------------------------ */
  async getAccount() {
    return parseAccount(await request("GET", "/api/conta"));
  },
  async signup(email: string, senha: string) {
    const raw = await request("POST", "/api/conta", { body: { email, senha } });
    if (!isObj(raw) || typeof raw.recoveryCode !== "string") throw new ApiError(502, "Resposta inesperada do servidor.");
    return raw.recoveryCode;
  },
  async login(email: string, senha: string) {
    await request("POST", "/api/conta/entrar", { body: { email, senha } });
  },
  async logout() {
    await request("POST", "/api/conta/sair");
  },
  async recover(email: string, codigo: string, novaSenha: string) {
    const raw = await request("POST", "/api/conta/recuperar", { body: { email, codigo, novaSenha } });
    if (!isObj(raw) || typeof raw.recoveryCode !== "string") throw new ApiError(502, "Resposta inesperada do servidor.");
    return raw.recoveryCode;
  },
  async deleteAccount(senha: string) {
    await request("DELETE", "/api/conta", { body: { senha } });
  },

  /* ----------------------------------- cardápios ----------------------------------- */
  async getMenu(slug: string) {
    return parseMenu(await request("GET", base(slug)));
  },
  async getAdminMenu(slug: string) {
    return parseMenu(await request("GET", `${base(slug)}/admin`));
  },
  async createMenu(name: string, slug: string) {
    return parseMenu(await request("POST", "/api/cardapios", { body: { name, slug } }));
  },
  async saveRestaurant(slug: string, info: RestaurantInfo) {
    const saved = sanitizeRestaurant(await request("PUT", `${base(slug)}/restaurante`, { body: info }));
    if (!saved) throw new ApiError(502, "Resposta inesperada do servidor.");
    return saved;
  },
  async saveDish(slug: string, dish: Dish) {
    return parseDish(await request("PUT", `${base(slug)}/pratos/${encodeURIComponent(dish.id)}`, { body: dish }));
  },
  async setSoldOut(slug: string, id: string, soldOut: boolean) {
    return parseDish(await request("PATCH", `${base(slug)}/pratos/${encodeURIComponent(id)}`, { body: { soldOut } }));
  },
  async deleteDish(slug: string, id: string) {
    await request("DELETE", `${base(slug)}/pratos/${encodeURIComponent(id)}`);
  },
  async importDishes(slug: string, dishes: Dish[]) {
    const raw = await request("POST", `${base(slug)}/pratos-lote`, { body: { dishes } });
    if (!isObj(raw) || !Array.isArray(raw.saved)) throw new ApiError(502, "Resposta inesperada do servidor.");
    return { saved: raw.saved.map(parseDish), skipped: typeof raw.skipped === "number" ? raw.skipped : 0 };
  },
  async uploadPhoto(slug: string, blob: Blob) {
    const raw = await request("POST", `${base(slug)}/fotos`, { blob });
    if (!isObj(raw) || typeof raw.photoId !== "string" || !/^[a-f0-9]{32}$/.test(raw.photoId)) throw new ApiError(502, "Resposta inesperada do servidor.");
    return raw.photoId;
  },
  async deleteMenu(slug: string) {
    await request("DELETE", base(slug));
  },
};

export const photoUrl = (photoId: string) => `/api/fotos/${encodeURIComponent(photoId)}`;
