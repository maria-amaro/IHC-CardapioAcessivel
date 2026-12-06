import { conflicts, formatPrice, freeFromText, isComplete, joinList, listAllergens, type Dish, type FilterId } from "../data/menu";
import { useAnnounce, useOrder } from "../state/app";
import { navigate } from "../state/router";
import { useSettings } from "../state/settings";
import { dishAriaSummary } from "../lib/readAloud";
import { DishPhoto } from "./DishPhoto";
import { Icon } from "./Icon";

interface DishCardProps {
  dish: Dish;
  filters: FilterId[];
  /** Nível do título do prato (4 quando a lista está agrupada por categoria). */
  headingLevel?: 3 | 4;
  /** Pré-visualização na área do restaurante: botões desativados. */
  preview?: boolean;
}

export function DishCard({ dish, filters, headingLevel = 3, preview = false }: DishCardProps) {
  const { add, count } = useOrder();
  const { announce } = useAnnounce();
  const { settings } = useSettings();
  const problems = conflicts(dish, filters);
  const titleId = `dish-title-${dish.id}${preview ? "-preview" : ""}`;
  const summaryId = `dish-summary-${dish.id}${preview ? "-preview" : ""}`;
  const Heading = headingLevel === 4 ? "h4" : "h3";
  const free = freeFromText(dish);
  const blocked = preview || dish.soldOut;
  const complete = isComplete(dish);

  return (
    <article className={`dish${problems.length ? " dish--conflict" : ""}`} aria-labelledby={titleId} aria-describedby={settings.screenReader ? summaryId : undefined}>
      {settings.screenReader ? (
        <p id={summaryId} className="sr-only">
          {dishAriaSummary(dish, filters)}
          {dish.soldOut ? " Esgotado hoje." : ""}
        </p>
      ) : null}

      <DishPhoto photoId={dish.photoId} alt={dish.photoAlt} />

      <div className="dish__head">
        <Heading id={titleId} className="dish__name">
          {dish.name}
        </Heading>
        <p className="dish__price">{formatPrice(dish.priceCents)}</p>
      </div>
      <p className="dish__desc">{dish.summary}</p>

      {dish.soldOut ? (
        <p className="notice notice--danger">
          <Icon name="x" size={18} />
          <span>
            <strong>Esgotado hoje.</strong>
          </span>
        </p>
      ) : null}

      {problems.length ? (
        <p className="notice notice--danger">
          <Icon name="x" size={18} />
          <span>
            <strong>Não atende aos seus filtros:</strong> {joinList(problems)}.
          </span>
        </p>
      ) : null}

      {free ? (
        <p className="notice notice--ok">
          <Icon name="check" size={18} />
          <span>{free}</span>
        </p>
      ) : null}

      <div className="notice notice--warn">
        <Icon name="alert" size={18} />
        <div>
          <p>
            <strong>
              {!complete
                ? "Alérgenos ainda não informados."
                : dish.contains.length
                  ? `Contém ${listAllergens(dish.contains)}.`
                  : "Nenhum alérgeno dos filtros na receita."}
            </strong>
          </p>
          <p>Pode haver contato cruzado na cozinha.</p>
        </div>
      </div>

      <div className="dish__actions">
        <button type="button" className="btn btn--secondary" disabled={preview} onClick={() => navigate({ dish: dish.id })}>
          Ver detalhes do prato<span className="sr-only"> {dish.name}</span>
        </button>
        <button
          type="button"
          className="btn btn--primary"
          disabled={blocked}
          onClick={() => {
            add(dish.id, []);
            announce(`${dish.name} adicionado ao pedido. Seu pedido tem ${count + 1} ${count + 1 === 1 ? "item" : "itens"}.`);
          }}
        >
          <Icon name="plus" size={18} />
          {dish.soldOut ? "Esgotado" : "Adicionar ao pedido"}
          <span className="sr-only"> {dish.name}</span>
        </button>
      </div>
    </article>
  );
}
