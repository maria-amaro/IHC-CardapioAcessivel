import { enforceCatalog } from "./catalog";
import {
  ALLERGENS,
  DEFAULT_CROSS_CONTACT_DETAIL,
  DEFAULT_CROSS_CONTACT_NOTICE,
  DIETS,
  LEGACY_ALLERGENS,
  finalizeDish,
  type Allergen,
  type Customization,
  type Dish,
  type Ingredient,
  type RestaurantInfo,
} from "./menu";

/*
 * Validação de tudo o que vem de fora (navegador, requisições, banco, planilhas).
 * Usado pelo site e pelo servidor. Textos são limitados em tamanho e sempre tratados como texto puro.
 */

export const LIMITS = { dishes: 200, ingredients: 40, customizations: 10, name: 80, short: 160, long: 600 };

export const PHOTO_ID_PATTERN = /^[a-f0-9]{32}$/;
export const DISH_ID_PATTERN = /^[a-z0-9-]{1,60}$/;

type Obj = Record<string, unknown>;
export const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number): string => (typeof v === "string" ? v.slice(0, max).trim() : "");

function sanitizeIngredient(raw: unknown): Ingredient | null {
  if (!isObj(raw)) return null;
  const name = str(raw.name, LIMITS.name);
  if (!name) return null;

  const allergens = new Set<Allergen>();
  let unrecognized = false;
  for (const a of Array.isArray(raw.allergens) ? raw.allergens : []) {
    if (typeof a !== "string") unrecognized = true;
    else if ((ALLERGENS as string[]).includes(a)) allergens.add(a as Allergen);
    else if (LEGACY_ALLERGENS[a]) LEGACY_ALLERGENS[a].forEach((x) => allergens.add(x));
    else unrecognized = true;
  }
  // Valor desconhecido de dieta: o mais restritivo, para nunca afirmar "vegano" sem base.
  const diet = DIETS.find((d) => d === raw.diet) ?? "animal";
  const ing: Ingredient = { name, allergens: ALLERGENS.filter((a) => allergens.has(a)), diet };
  const note = str(raw.note, 60);
  if (note) ing.note = note;
  // Se havia algo que não entendemos, o ingrediente volta a "sem informação" em vez de perder um alérgeno em silêncio.
  if (raw.unknown === true || unrecognized) ing.unknown = true;
  return enforceCatalog(ing);
}

function sanitizeCustomization(raw: unknown, index: number): Customization | null {
  if (!isObj(raw)) return null;
  const label = str(raw.label, LIMITS.name);
  if (!label) return null;
  const id = typeof raw.id === "string" && /^[a-z0-9-]{1,60}$/.test(raw.id) ? raw.id : `ajuste-${index + 1}`;
  return {
    id,
    label,
    onText: str(raw.onText, 40) || "Sim",
    offText: str(raw.offText, 40) || "Não",
    summary: str(raw.summary, LIMITS.name) || label.toLowerCase(),
  };
}

export function sanitizeDish(raw: unknown): Dish | null {
  if (!isObj(raw)) return null;
  const id = typeof raw.id === "string" && DISH_ID_PATTERN.test(raw.id) ? raw.id : "";
  const name = str(raw.name, LIMITS.name);
  if (!id || !name) return null;
  const cents = typeof raw.priceCents === "number" && Number.isInteger(raw.priceCents) ? raw.priceCents : 0;
  const ingredients = (Array.isArray(raw.ingredients) ? raw.ingredients : [])
    .slice(0, LIMITS.ingredients)
    .map(sanitizeIngredient)
    .filter((i): i is Ingredient => i !== null);
  const customizations = (Array.isArray(raw.customizations) ? raw.customizations : [])
    .slice(0, LIMITS.customizations)
    .map(sanitizeCustomization)
    .filter((c): c is Customization => c !== null);
  const updated = typeof raw.updatedAt === "string" && !Number.isNaN(Date.parse(raw.updatedAt)) ? raw.updatedAt : new Date().toISOString();
  const photoId = typeof raw.photoId === "string" && PHOTO_ID_PATTERN.test(raw.photoId) ? raw.photoId : "";
  return finalizeDish({
    id,
    name,
    priceCents: Math.min(Math.max(cents, 0), 9_999_900),
    category: str(raw.category, LIMITS.name) || "Pratos principais",
    summary: str(raw.summary, LIMITS.short),
    description: str(raw.description, LIMITS.long),
    ingredients,
    allergenNote: str(raw.allergenNote, LIMITS.long),
    customizations,
    customizationWarning: str(raw.customizationWarning, LIMITS.long),
    photoId,
    photoAlt: photoId ? str(raw.photoAlt, LIMITS.short) : "",
    status: raw.status === "publicado" ? "publicado" : "rascunho",
    soldOut: raw.soldOut === true,
    updatedAt: updated,
  });
}

export function sanitizeRestaurant(raw: unknown): RestaurantInfo | null {
  if (!isObj(raw)) return null;
  const name = str(raw.name, LIMITS.name);
  if (!name) return null;
  return {
    name,
    tagline: str(raw.tagline, LIMITS.short),
    table: str(raw.table, 30),
    crossContactNotice: str(raw.crossContactNotice, LIMITS.long) || DEFAULT_CROSS_CONTACT_NOTICE,
    crossContactDetail: str(raw.crossContactDetail, LIMITS.long) || DEFAULT_CROSS_CONTACT_DETAIL,
  };
}
