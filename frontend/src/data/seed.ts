import { findCatalogIngredient } from "./catalog";
import {
  DEFAULT_CROSS_CONTACT_DETAIL,
  DEFAULT_CROSS_CONTACT_NOTICE,
  finalizeDish,
  type Customization,
  type Ingredient,
  type MenuData,
} from "./menu";

function ing(name: string, note?: string): Ingredient {
  const found = findCatalogIngredient(name, note);
  if (!found) throw new Error(`Ingrediente fora do catálogo: ${name}`);
  return found;
}

const remove = (id: string, label: string, summary: string): Customization => ({
  id,
  label,
  onText: "Sim, remover",
  offText: "Não, manter",
  summary,
});

const UPDATED = "2026-11-12T12:00:00.000Z";

/** Cardápio de exemplo (restaurante fictício) usado quando o navegador ainda não tem dados. */
export function seedMenu(): MenuData {
  return {
    restaurant: {
      name: "Casa do Ipê",
      tagline: "Comida de verdade, para todos.",
      table: "Mesa 08",
      crossContactNotice: DEFAULT_CROSS_CONTACT_NOTICE,
      crossContactDetail: DEFAULT_CROSS_CONTACT_DETAIL,
    },
    dishes: [
      finalizeDish({
        id: "frango-com-amendoim",
        name: "Frango com amendoim",
        priceCents: 3800,
        category: "Pratos principais",
        summary: "Frango grelhado, arroz, brócolis e molho de soja com amendoim.",
        description: "Frango grelhado, arroz, brócolis e molho de soja com amendoim. Uma porção individual, preparada na hora.",
        ingredients: [
          ing("Filé de peito de frango", "150 g"),
          ing("Arroz branco"),
          ing("Brócolis"),
          ing("Amendoim tostado"),
          ing("Molho de soja sem glúten", "soja, água e sal"),
          ing("Azeite de oliva"),
          ing("Alho"),
          ing("Sal"),
        ],
        allergenNote:
          "O amendoim é usado na cobertura. A soja está no molho e permanece na receita, mesmo se remover a cobertura.",
        customizations: [
          remove("sem-amendoim", "Remover amendoim", "sem cobertura de amendoim"),
          remove("sem-brocolis", "Remover brócolis", "sem brócolis"),
        ],
        customizationWarning:
          "Remover não torna o prato seguro para alérgicos. Se a cobertura de amendoim for removida, ainda pode haver contato cruzado. Fale com a equipe antes de pedir.",
        photoId: "",
        photoAlt: "",
        status: "publicado",
        soldOut: false,
        updatedAt: UPDATED,
      }),
      finalizeDish({
        id: "bowl-da-horta",
        name: "Bowl da horta",
        priceCents: 3200,
        category: "Pratos principais",
        summary: "Arroz integral, grão-de-bico, abóbora, brócolis e molho de limão.",
        description: "Arroz integral, grão-de-bico, abóbora, brócolis e molho de limão.",
        ingredients: [
          ing("Arroz integral"),
          ing("Grão-de-bico"),
          ing("Abóbora assada"),
          ing("Brócolis"),
          ing("Molho de limão", "limão, azeite, sal e ervas"),
        ],
        allergenNote: "",
        customizations: [
          remove("sem-brocolis", "Remover brócolis", "sem brócolis"),
          { id: "molho-a-parte", label: "Molho à parte", onText: "Sim, à parte", offText: "Não, sobre o prato", summary: "molho à parte" },
        ],
        customizationWarning:
          "Ajustes não eliminam o risco de contato cruzado na cozinha. Fale com a equipe antes de pedir se você tem alergia.",
        photoId: "",
        photoAlt: "",
        status: "publicado",
        soldOut: false,
        updatedAt: UPDATED,
      }),
      finalizeDish({
        id: "risotto-de-camarao",
        name: "Risotto de camarão",
        priceCents: 5200,
        category: "Pratos principais",
        summary: "Arroz arbóreo, camarão, leite, manteiga, parmesão e salsinha.",
        description: "Arroz arbóreo, camarão, leite, manteiga, parmesão e salsinha.",
        ingredients: [
          ing("Arroz arbóreo"),
          ing("Camarão", "fruto do mar"),
          ing("Leite"),
          ing("Manteiga"),
          ing("Queijo parmesão"),
          ing("Salsinha"),
        ],
        allergenNote: "O camarão é o fruto do mar da receita. O leite, a manteiga e o parmesão contêm lactose.",
        customizations: [
          remove("sem-salsinha", "Remover salsinha", "sem salsinha"),
          remove("sem-parmesao", "Remover parmesão", "sem parmesão"),
        ],
        customizationWarning: "Remover o parmesão não elimina a lactose do leite e da manteiga. Fale com a equipe antes de pedir.",
        photoId: "",
        photoAlt: "",
        status: "publicado",
        soldOut: false,
        updatedAt: UPDATED,
      }),
    ],
  };
}
