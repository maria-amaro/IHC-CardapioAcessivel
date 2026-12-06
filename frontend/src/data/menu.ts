/*
 * Modelo do cardápio. Este arquivo é usado pelo site e pelo servidor: não importe React nem APIs do navegador aqui.
 *
 * Alérgenos: seguem o Anexo da RDC 26/2015 da ANVISA (ver docs/ALERGENOS_ANVISA.md), mais dois itens extras
 * que não fazem parte da lista oficial: lactose (intolerância) e moluscos.
 */

export type Allergen =
  | "gluten"
  | "leite"
  | "lactose"
  | "ovo"
  | "amendoim"
  | "castanhas"
  | "soja"
  | "peixe"
  | "crustaceos"
  | "moluscos"
  | "latex";

export interface AllergenInfo {
  id: Allergen;
  /** Texto usado em frases: "Contém glúten e leite." */
  label: string;
  /** Texto do botão de filtro. */
  filterLabel: string;
  /** Item(ns) do Anexo da RDC 26/2015, ou null quando é um extra nosso. */
  anvisaItems: string | null;
  /** Explicação curta mostrada ao usuário e ao restaurante. */
  description: string;
}

/** Ordem de exibição. */
export const ALLERGEN_INFO: AllergenInfo[] = [
  { id: "gluten", label: "glúten", filterLabel: "Sem glúten", anvisaItems: "1", description: "Trigo, centeio, cevada, aveia e suas variedades híbridas." },
  { id: "leite", label: "leite", filterLabel: "Sem leite", anvisaItems: "7", description: "Leite de qualquer animal mamífero e derivados, como queijo, manteiga, iogurte e creme de leite." },
  { id: "lactose", label: "lactose", filterLabel: "Sem lactose", anvisaItems: null, description: "Açúcar do leite. É uma intolerância, não uma alergia, e não está na lista da ANVISA. Está presente na maioria dos derivados do leite." },
  { id: "ovo", label: "ovo", filterLabel: "Sem ovo", anvisaItems: "3", description: "Ovos e preparos com ovo, como maionese e massas de ovos." },
  { id: "amendoim", label: "amendoim", filterLabel: "Sem amendoim", anvisaItems: "5", description: "Amendoim e pasta de amendoim." },
  { id: "castanhas", label: "castanhas e nozes", filterLabel: "Sem castanhas e nozes", anvisaItems: "8 a 17", description: "Amêndoa, avelã, castanha-de-caju, castanha-do-pará, macadâmia, nozes, pecã, pistache, pinoli e castanhas." },
  { id: "soja", label: "soja", filterLabel: "Sem soja", anvisaItems: "6", description: "Soja e derivados, como tofu e molho de soja." },
  { id: "peixe", label: "peixe", filterLabel: "Sem peixe", anvisaItems: "4", description: "Qualquer peixe, como salmão, atum e bacalhau." },
  { id: "crustaceos", label: "crustáceos", filterLabel: "Sem crustáceos", anvisaItems: "2", description: "Camarão, siri, caranguejo e lagosta." },
  { id: "moluscos", label: "moluscos", filterLabel: "Sem moluscos", anvisaItems: null, description: "Lula, polvo, mexilhão, ostra e vôngole. Não estão na lista da ANVISA, mas causam alergia e foram incluídos por segurança." },
  { id: "latex", label: "látex natural", filterLabel: "Sem látex natural", anvisaItems: "18", description: "Raro em ingredientes. Pode estar em luvas de manipulação e embalagens." },
];

/** Alérgenos que o cardápio sabe filtrar (na ordem de exibição). */
export const ALLERGENS: Allergen[] = ALLERGEN_INFO.map((a) => a.id);

export const ALLERGEN_LABEL = Object.fromEntries(ALLERGEN_INFO.map((a) => [a.id, a.label])) as Record<Allergen, string>;

/** Ids antigos que ainda podem aparecer em dados salvos. "frutos-do-mar" vira crustáceos e moluscos (o mais seguro). */
export const LEGACY_ALLERGENS: Record<string, Allergen[]> = {
  "frutos-do-mar": ["crustaceos", "moluscos"],
};

export type FilterId = `sem-${Allergen}` | "vegano" | "vegetariano";

export interface FilterDef {
  id: FilterId;
  label: string;
  /** Alérgeno evitado por este filtro (quando aplicável). */
  avoids?: Allergen;
}

export const FILTERS: FilterDef[] = [
  ...ALLERGEN_INFO.map((a): FilterDef => ({ id: `sem-${a.id}`, label: a.filterLabel, avoids: a.id })),
  { id: "vegano", label: "Vegano" },
  { id: "vegetariano", label: "Vegetariano" },
];

/** Origem do ingrediente, usada para derivar "vegano" e "vegetariano". */
export type DietKind = "vegano" | "vegetariano" | "animal";
export const DIETS: DietKind[] = ["vegano", "vegetariano", "animal"];
export const DIET_LABEL: Record<DietKind, string> = {
  vegano: "Vegetal",
  vegetariano: "Derivado de animal (leite, ovos, mel)",
  animal: "Carne, peixe ou frutos do mar",
};

export interface Ingredient {
  name: string;
  /** Detalhe opcional, ex.: quantidade ou composição do molho. */
  note?: string;
  allergens: Allergen[];
  diet: DietKind;
  /** O restaurante ainda não informou os alérgenos deste ingrediente (ex.: veio de planilha). */
  unknown?: boolean;
}

export interface Customization {
  id: string;
  /** Texto do ajuste, ex.: "Remover amendoim". */
  label: string;
  /** Texto exibido quando o ajuste está ativo. */
  onText: string;
  /** Texto exibido quando o ajuste está inativo. */
  offText: string;
  /** Texto curto usado no resumo do pedido, ex.: "sem cobertura de amendoim". */
  summary: string;
}

export type DishStatus = "rascunho" | "publicado";

export interface Dish {
  id: string;
  name: string;
  /** Preço em centavos, para evitar erros de ponto flutuante. */
  priceCents: number;
  category: string;
  /** Resumo curto exibido no cartão da lista. */
  summary: string;
  /** Descrição completa exibida na página do prato. */
  description: string;
  ingredients: Ingredient[];
  /** Derivados dos ingredientes (sempre recalculados, nunca digitados). */
  contains: Allergen[];
  vegan: boolean;
  vegetarian: boolean;
  /** Texto opcional do restaurante explicando onde estão os alérgenos. Substitui o texto automático. */
  allergenNote: string;
  customizations: Customization[];
  /** Aviso sobre o que a remoção de um item NÃO resolve. Vazio usa o texto padrão. */
  customizationWarning: string;
  /** Identificador da foto no servidor ("" quando não há foto). */
  photoId: string;
  /** Descrição da foto para quem não enxerga a imagem. Obrigatória quando há foto. */
  photoAlt: string;
  status: DishStatus;
  soldOut: boolean;
  /** Data ISO da última edição (definida pelo servidor). */
  updatedAt: string;
}

export type DishInput = Omit<Dish, "contains" | "vegan" | "vegetarian">;

export interface RestaurantInfo {
  name: string;
  tagline: string;
  table: string;
  crossContactNotice: string;
  crossContactDetail: string;
}

export interface MenuData {
  restaurant: RestaurantInfo;
  dishes: Dish[];
}

export const DEFAULT_CROSS_CONTACT_NOTICE =
  "Nossa cozinha compartilha utensílios e superfícies. Não garantimos ausência de alérgenos. Se você tem alergia alimentar, converse com nossa equipe antes de pedir.";

export const DEFAULT_CROSS_CONTACT_DETAIL =
  "A cozinha manipula vários alérgenos, como glúten, leite, ovo, amendoim, castanhas, soja, peixes e frutos do mar, em utensílios e superfícies compartilhados. Não garantimos ausência de alérgenos.";

export const DEFAULT_CUSTOMIZATION_WARNING =
  "Ajustar o prato não o torna seguro para alérgicos, pois ainda pode haver contato cruzado. Fale com a equipe antes de pedir.";

/* ------------------------------------------------------------------ */
/* Derivação: alérgenos e dieta vêm sempre dos ingredientes            */
/* ------------------------------------------------------------------ */

const DIET_RANK: Record<DietKind, number> = { vegano: 0, vegetariano: 1, animal: 2 };

/** Retorna a origem mais restritiva entre duas. */
export function stricterDiet(a: DietKind, b: DietKind): DietKind {
  return DIET_RANK[a] >= DIET_RANK[b] ? a : b;
}

export function deriveFromIngredients(ingredients: Ingredient[]) {
  const contains = ALLERGENS.filter((a) => ingredients.some((i) => i.allergens.includes(a)));
  const complete = ingredients.length > 0 && ingredients.every((i) => !i.unknown);
  // Sem informação completa, nada é afirmado como vegano ou vegetariano.
  const vegan = complete && ingredients.every((i) => i.diet === "vegano");
  const vegetarian = complete && ingredients.every((i) => i.diet !== "animal");
  return { contains, vegan, vegetarian, complete };
}

export function finalizeDish(input: DishInput): Dish {
  const { contains, vegan, vegetarian, complete } = deriveFromIngredients(input.ingredients);
  // Um prato incompleto nunca fica publicado.
  const status: DishStatus = input.status === "publicado" && complete ? "publicado" : "rascunho";
  return { ...input, status, contains, vegan, vegetarian };
}

export function isComplete(dish: Pick<Dish, "ingredients">): boolean {
  return deriveFromIngredients(dish.ingredients).complete;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Explica onde está cada alérgeno. Usa o texto do restaurante, se houver. */
export function allergenDetail(dish: Dish): string {
  if (!isComplete(dish)) return "Informações de alérgenos ainda não preenchidas.";
  if (dish.allergenNote.trim()) return dish.allergenNote.trim();
  if (!dish.contains.length) return "Nenhum dos alérgenos dos filtros faz parte da receita.";
  return dish.contains
    .map((a) => {
      const names = dish.ingredients.filter((i) => i.allergens.includes(a)).map((i) => i.name.toLowerCase());
      return `${cap(ALLERGEN_LABEL[a])}: ${joinList(names)}.`;
    })
    .join(" ");
}

/** Os dois itens mais procurados, que o cartão destaca quando ausentes. */
const HIGHLIGHT_ABSENT: Allergen[] = ["gluten", "lactose"];

/** Linha positiva do cartão ("Receita sem glúten..."). Vazia quando não há o que afirmar. */
export function freeFromText(dish: Dish): string {
  if (!isComplete(dish)) return "";
  if (dish.vegan) return "Receita vegana e vegetariana.";
  const absent = HIGHLIGHT_ABSENT.filter((a) => !dish.contains.includes(a)).map((a) => `sem ${ALLERGEN_LABEL[a]}`);
  const parts: string[] = [];
  if (dish.vegetarian) parts.push("vegetariana");
  if (absent.length) parts.push(joinList(absent));
  return parts.length ? `Receita ${parts.join(", ")}.` : "";
}

/** Retorna os motivos pelos quais o prato NÃO atende aos filtros ativos. */
export function conflicts(dish: Dish, active: FilterId[]): string[] {
  const out: string[] = [];
  for (const id of active) {
    const def = FILTERS.find((f) => f.id === id);
    if (!def) continue;
    if (def.avoids && dish.contains.includes(def.avoids)) {
      out.push(`contém ${ALLERGEN_LABEL[def.avoids]}`);
    } else if (id === "vegano" && !dish.vegan) {
      out.push("não é vegano");
    } else if (id === "vegetariano" && !dish.vegetarian) {
      out.push("não é vegetariano");
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Formatação e utilitários                                            */
/* ------------------------------------------------------------------ */

export function listAllergens(contains: Allergen[]): string {
  return joinList(contains.map((a) => ALLERGEN_LABEL[a]));
}

export function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export function formatPrice(cents: number): string {
  return brl.format(cents / 100).replace(/\u00a0/g, " ");
}

/** Preço dito em voz alta, ex.: "38 reais". */
export function spokenPrice(cents: number): string {
  const reais = Math.floor(cents / 100);
  const c = cents % 100;
  const r = `${reais} ${reais === 1 ? "real" : "reais"}`;
  return c ? `${r} e ${c} centavos` : r;
}

/** Aceita "38", "38,5", "38.50", "R$ 1.038,00". Retorna centavos ou null se inválido. */
export function parsePrice(raw: string): number | null {
  let s = raw.replace(/R\$/gi, "").replace(/\s/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(s)) return null;
  const cents = Math.round(parseFloat(s) * 100);
  return cents > 0 ? cents : null;
}

export function normalize(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("pt-BR");
}

/** Gera um id de prato único a partir do nome. */
export function uniqueDishId(name: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const base = normalize(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "prato";
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  return id;
}

/* ------------------------------------------------------------------ */
/* Endereço do cardápio (/nome-do-cardapio)                            */
/* ------------------------------------------------------------------ */

/** Endereços que não podem ser usados por restaurantes (rotas do sistema). */
export const RESERVED_SLUGS = new Set([
  "api", "admin", "editar", "novo", "prato", "pratos", "pedido", "ajustes", "fotos", "assets", "static",
  "health", "login", "entrar", "sair", "criar", "criar-conta", "cadastrar", "recuperar", "conta", "cardapio", "cardapios",
  "www", "index", "favicon", "robots", "sitemap",
]);

export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

export function isValidSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug) && !slug.includes("--") && !RESERVED_SLUGS.has(slug);
}

export function slugFromName(name: string): string {
  return normalize(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-").slice(0, 40).replace(/-+$/g, "");
}
