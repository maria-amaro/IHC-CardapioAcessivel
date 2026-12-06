import { ALLERGENS, normalize, stricterDiet, type Allergen, type DietKind, type Ingredient } from "./menu";

interface CatalogEntry {
  name: string;
  diet: DietKind;
  allergens: Allergen[];
}

const e = (name: string, diet: DietKind, ...allergens: Allergen[]): CatalogEntry => ({ name, diet, allergens });

/** Laticínios: contêm leite (alergia) e lactose (intolerância). */
const dairy = (name: string): CatalogEntry => e(name, "vegetariano", "leite", "lactose");

/**
 * Catálogo de ingredientes comuns, com alérgenos conhecidos.
 * O restaurante escolhe daqui, então não precisa lembrar de marcar cada alérgeno à mão.
 * O servidor também usa este catálogo: um ingrediente com nome do catálogo nunca é salvo com menos alérgenos.
 */
export const CATALOG: CatalogEntry[] = [
  // Grãos, massas e pães
  e("Arroz branco", "vegano"),
  e("Arroz integral", "vegano"),
  e("Arroz arbóreo", "vegano"),
  e("Feijão", "vegano"),
  e("Grão-de-bico", "vegano"),
  e("Lentilha", "vegano"),
  e("Milho", "vegano"),
  e("Quinoa", "vegano"),
  e("Macarrão de trigo", "vegano", "gluten"),
  e("Macarrão de arroz", "vegano"),
  e("Macarrão de ovos", "vegetariano", "gluten", "ovo"),
  e("Farinha de trigo", "vegano", "gluten"),
  e("Aveia", "vegano", "gluten"),
  e("Pão", "vegano", "gluten"),
  e("Massa de pizza", "vegano", "gluten"),
  e("Tapioca", "vegano"),
  // Carnes
  e("Filé de peito de frango", "animal"),
  e("Carne bovina", "animal"),
  e("Carne suína", "animal"),
  e("Bacon", "animal"),
  e("Linguiça", "animal"),
  // Peixes
  e("Peixe", "animal", "peixe"),
  e("Salmão", "animal", "peixe"),
  e("Atum", "animal", "peixe"),
  e("Bacalhau", "animal", "peixe"),
  e("Sardinha", "animal", "peixe"),
  // Crustáceos
  e("Camarão", "animal", "crustaceos"),
  e("Siri", "animal", "crustaceos"),
  e("Caranguejo", "animal", "crustaceos"),
  e("Lagosta", "animal", "crustaceos"),
  // Moluscos
  e("Lula", "animal", "moluscos"),
  e("Polvo", "animal", "moluscos"),
  e("Mexilhão", "animal", "moluscos"),
  e("Ostra", "animal", "moluscos"),
  e("Vôngole", "animal", "moluscos"),
  // Laticínios e ovos
  dairy("Leite"),
  dairy("Creme de leite"),
  dairy("Manteiga"),
  dairy("Queijo mussarela"),
  dairy("Queijo parmesão"),
  dairy("Queijo minas"),
  dairy("Queijo cream cheese"),
  dairy("Iogurte"),
  e("Ovo", "vegetariano", "ovo"),
  e("Maionese", "vegetariano", "ovo"),
  // Amendoim, castanhas e nozes
  e("Amendoim tostado", "vegano", "amendoim"),
  e("Pasta de amendoim", "vegano", "amendoim"),
  e("Amêndoa", "vegano", "castanhas"),
  e("Avelã", "vegano", "castanhas"),
  e("Castanha-de-caju", "vegano", "castanhas"),
  e("Castanha-do-pará", "vegano", "castanhas"),
  e("Macadâmia", "vegano", "castanhas"),
  e("Nozes", "vegano", "castanhas"),
  e("Noz-pecã", "vegano", "castanhas"),
  e("Pistache", "vegano", "castanhas"),
  e("Pinoli", "vegano", "castanhas"),
  e("Castanha portuguesa", "vegano", "castanhas"),
  // Soja e molhos
  e("Molho de soja (shoyu)", "vegano", "soja", "gluten"),
  e("Molho de soja sem glúten", "vegano", "soja"),
  e("Tofu", "vegano", "soja"),
  e("Molho de tomate", "vegano"),
  e("Molho de limão", "vegano"),
  // Vegetais e temperos
  e("Brócolis", "vegano"),
  e("Abóbora", "vegano"),
  e("Abóbora assada", "vegano"),
  e("Tomate", "vegano"),
  e("Cebola", "vegano"),
  e("Cenoura", "vegano"),
  e("Batata", "vegano"),
  e("Alface", "vegano"),
  e("Rúcula", "vegano"),
  e("Cogumelo", "vegano"),
  e("Pimentão", "vegano"),
  e("Abobrinha", "vegano"),
  e("Alho", "vegano"),
  e("Limão", "vegano"),
  e("Azeite de oliva", "vegano"),
  e("Salsinha", "vegano"),
  e("Coentro", "vegano"),
  e("Sal", "vegano"),
  e("Pimenta", "vegano"),
  e("Mel", "vegetariano"),
];

const byName = new Map(CATALOG.map((c) => [normalize(c.name), c]));

export function findCatalogIngredient(name: string, note?: string): Ingredient | undefined {
  const c = byName.get(normalize(name));
  if (!c) return undefined;
  const ing: Ingredient = { name: c.name, allergens: [...c.allergens], diet: c.diet };
  if (note?.trim()) ing.note = note.trim();
  return ing;
}

/**
 * Garante que um ingrediente com nome do catálogo nunca tenha MENOS alérgenos nem uma origem menos restritiva
 * que a do catálogo. Ingredientes fora do catálogo ficam como estão.
 */
export function enforceCatalog(ing: Ingredient): Ingredient {
  if (ing.unknown) return ing;
  const c = byName.get(normalize(ing.name));
  if (!c) return ing;
  const merged = new Set<Allergen>([...ing.allergens, ...c.allergens]);
  const allergens = ALLERGENS.filter((a) => merged.has(a));
  return { ...ing, allergens, diet: stricterDiet(ing.diet, c.diet) };
}

/** Ingrediente que o restaurante ainda precisa informar (ex.: importado de planilha). */
export function unknownIngredient(name: string, note?: string): Ingredient {
  const ing: Ingredient = { name, allergens: [], diet: "animal", unknown: true };
  if (note?.trim()) ing.note = note.trim();
  return ing;
}
