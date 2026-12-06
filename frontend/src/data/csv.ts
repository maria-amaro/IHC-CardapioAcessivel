import { findCatalogIngredient, unknownIngredient } from "./catalog";
import { finalizeDish, normalize, parsePrice, uniqueDishId, type Dish, type Ingredient } from "./menu";
import { LIMITS } from "./validate";

export const CSV_MAX_BYTES = 200 * 1024;
export const CSV_MAX_ROWS = 100;

/** Modelo para o restaurante preencher (UTF-8 com BOM, para o Excel abrir com acentos). */
export const CSV_TEMPLATE =
  "\uFEFF" +
  [
    "nome;preco;categoria;resumo;ingredientes",
    "Frango com legumes;34,00;Pratos principais;Frango grelhado com arroz e legumes;Filé de peito de frango (150 g)|Arroz branco|Cenoura|Brócolis|Azeite de oliva|Sal",
  ].join("\r\n") +
  "\r\n";

/** Lê CSV com aspas, aceitando ";" ou "," como separador. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

function parseIngredient(token: string): Ingredient | null {
  const trimmed = token.trim().slice(0, LIMITS.name + 70);
  if (!trimmed) return null;
  const m = trimmed.match(/^(.*?)\s*\(([^)]{1,60})\)\s*$/);
  const name = (m ? m[1] : trimmed).trim().slice(0, LIMITS.name);
  const note = m ? m[2] : undefined;
  if (!name) return null;
  return findCatalogIngredient(name, note) ?? unknownIngredient(name, note);
}

export interface CsvImportResult {
  dishes: Dish[];
  problems: string[];
}

/**
 * Converte a planilha em pratos RASCUNHO. Ingredientes que não estão no catálogo ficam
 * "sem informação" e o prato só pode ser publicado depois que o restaurante os preencher.
 */
export function importDishes(text: string, existing: Dish[]): CsvImportResult {
  const problems: string[] = [];
  const rows = parseCsv(text);
  if (rows.length < 2) return { dishes: [], problems: ["A planilha precisa ter o cabeçalho e pelo menos uma linha de prato."] };

  const header = rows[0].map((h) => normalize(h));
  const col = (...names: string[]) => header.findIndex((h) => names.includes(h));
  const iName = col("nome", "prato");
  const iPrice = col("preco", "valor");
  const iCategory = col("categoria");
  const iSummary = col("resumo", "descricao");
  const iIngredients = col("ingredientes");
  if (iName < 0 || iPrice < 0) {
    return { dishes: [], problems: ["Faltam as colunas obrigatórias “nome” e “preco” no cabeçalho."] };
  }

  const dishes: Dish[] = [];
  const names = new Set(existing.map((d) => normalize(d.name)));
  const ids = new Set(existing.map((d) => d.id));
  const body = rows.slice(1);
  if (body.length > CSV_MAX_ROWS) problems.push(`Só as primeiras ${CSV_MAX_ROWS} linhas foram lidas.`);

  body.slice(0, CSV_MAX_ROWS).forEach((r, idx) => {
    const line = idx + 2;
    const name = (r[iName] ?? "").trim().slice(0, LIMITS.name);
    if (!name) return void problems.push(`Linha ${line}: nome vazio.`);
    if (names.has(normalize(name))) return void problems.push(`Linha ${line}: “${name}” já existe no cardápio.`);
    const cents = parsePrice(r[iPrice] ?? "");
    if (cents === null) return void problems.push(`Linha ${line}: preço inválido em “${name}”.`);
    const ingredients = (iIngredients >= 0 ? (r[iIngredients] ?? "").split("|") : [])
      .slice(0, LIMITS.ingredients)
      .map(parseIngredient)
      .filter((i): i is Ingredient => i !== null);
    const summary = ((iSummary >= 0 ? r[iSummary] : "") ?? "").trim().slice(0, LIMITS.short) || ingredients.map((i) => i.name).join(", ").slice(0, LIMITS.short);
    const id = uniqueDishId(name, ids);
    ids.add(id);
    names.add(normalize(name));
    dishes.push(
      finalizeDish({
        id,
        name,
        priceCents: cents,
        category: ((iCategory >= 0 ? r[iCategory] : "") ?? "").trim().slice(0, LIMITS.name) || "Pratos principais",
        summary,
        description: summary,
        ingredients,
        allergenNote: "",
        customizations: [],
        customizationWarning: "",
        photoId: "",
        photoAlt: "",
        status: "rascunho",
        soldOut: false,
        updatedAt: new Date().toISOString(),
      }),
    );
  });
  return { dishes, problems };
}
