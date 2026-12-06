import { useEffect, useMemo, useRef, useState } from "react";
import { DishCard } from "../components/DishCard";
import { Icon } from "../components/Icon";
import { TextField } from "../components/TextField";
import { CATALOG, findCatalogIngredient } from "../data/catalog";
import {
  ALLERGENS,
  ALLERGEN_LABEL,
  DIETS,
  DIET_LABEL,
  allergenDetail,
  deriveFromIngredients,
  finalizeDish,
  formatPrice,
  listAllergens,
  normalize,
  parsePrice,
  uniqueDishId,
  type Allergen,
  type Customization,
  type DietKind,
  type Dish,
  type Ingredient,
} from "../data/menu";
import { ApiError, photoUrl } from "../data/api";
import { adminActions, getAnyDish, getMenu, useMenu } from "../data/store";
import { LIMITS } from "../data/validate";
import { PHOTO_ACCEPT, preparePhoto } from "../lib/image";
import { useAnnounce } from "../state/app";
import { navigate } from "../state/router";

interface Form {
  name: string;
  price: string;
  category: string;
  summary: string;
  description: string;
  ingredients: Ingredient[];
  allergenNote: string;
  customizations: Customization[];
  warning: string;
  photoId: string;
  photoAlt: string;
  declared: boolean;
}

interface Pending {
  name: string;
  note?: string;
  allergens: Allergen[];
  diet: DietKind;
  /** Índice do ingrediente que está sendo completado (ou null para um novo). */
  replaceIndex: number | null;
}

interface FormError {
  /** Id do elemento que recebe o foco ao clicar no erro. */
  target: string;
  message: string;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function toForm(d: Dish | undefined): Form {
  return {
    name: d?.name ?? "",
    price: d ? (d.priceCents / 100).toFixed(2).replace(".", ",") : "",
    category: d?.category ?? "Pratos principais",
    summary: d?.summary ?? "",
    description: d && d.description !== d.summary ? d.description : "",
    ingredients: d?.ingredients ?? [],
    allergenNote: d?.allergenNote ?? "",
    customizations: d?.customizations ?? [],
    warning: d?.customizationWarning ?? "",
    photoId: d?.photoId ?? "",
    photoAlt: d?.photoAlt ?? "",
    declared: false,
  };
}

export function AdminDishPage({ dishId }: { slug: string; dishId: string | null }) {
  const existing = dishId ? getAnyDish(dishId) : undefined;
  const { dishes } = useMenu();
  const { announce } = useAnnounce();

  const [form, setForm] = useState<Form>(() => toForm(existing));
  const [ingInput, setIngInput] = useState("");
  const [ingError, setIngError] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [saving, setSaving] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef<HTMLFieldSetElement>(null);

  const isPublished = existing?.status === "publicado";
  const set = (patch: Partial<Form>) => setForm((f) => ({ ...f, ...patch }));
  const errorFor = (id: string) => errors.find((e) => e.target === id)?.message;

  const categories = useMemo(() => [...new Set(dishes.map((d) => d.category))], [dishes]);
  const derived = deriveFromIngredients(form.ingredients);
  const unknownNames = form.ingredients.filter((i) => i.unknown).map((i) => i.name);

  /* Ao pedir informações de um ingrediente novo, leva o foco ao grupo de perguntas. */
  useEffect(() => {
    if (pending) pendingRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  }, [pending?.name, pending?.replaceIndex]);

  /* Ao falhar a validação, o foco vai para o resumo de erros. */
  useEffect(() => {
    if (errors.length) summaryRef.current?.focus();
  }, [errors]);

  /* ------------------------- ingredientes ------------------------- */

  const addIngredient = () => {
    const name = ingInput.trim().slice(0, LIMITS.name);
    if (!name) {
      setIngError("Digite ou escolha um ingrediente.");
      return;
    }
    if (form.ingredients.length >= LIMITS.ingredients) {
      setIngError(`O limite é de ${LIMITS.ingredients} ingredientes por prato.`);
      return;
    }
    if (form.ingredients.some((i) => normalize(i.name) === normalize(name))) {
      setIngError(`“${name}” já está na lista.`);
      return;
    }
    setIngError("");
    const found = findCatalogIngredient(name);
    if (found) {
      set({ ingredients: [...form.ingredients, found] });
      announce(`${found.name} adicionado. ${found.allergens.length ? `Contém ${listAllergens(found.allergens)}.` : "Sem alérgenos dos filtros."}`, { silentToast: true });
      setIngInput("");
      document.getElementById("ing-input")?.focus();
    } else {
      setPending({ name, allergens: [], diet: "vegano", replaceIndex: null });
    }
  };

  const confirmPending = () => {
    if (!pending) return;
    const ing: Ingredient = { name: pending.name, allergens: pending.allergens, diet: pending.diet };
    if (pending.note) ing.note = pending.note;
    if (pending.replaceIndex === null) set({ ingredients: [...form.ingredients, ing] });
    else set({ ingredients: form.ingredients.map((x, i) => (i === pending.replaceIndex ? ing : x)) });
    announce(`${ing.name} confirmado. ${ing.allergens.length ? `Contém ${listAllergens(ing.allergens)}.` : "Sem alérgenos dos filtros."}`, { silentToast: true });
    setPending(null);
    setIngInput("");
    document.getElementById("ing-input")?.focus();
  };

  const removeIngredient = (index: number) => {
    const name = form.ingredients[index].name;
    set({ ingredients: form.ingredients.filter((_, i) => i !== index) });
    announce(`${name} removido da lista.`, { silentToast: true });
    document.getElementById("ing-input")?.focus();
  };

  /* ---------------------------- ajustes ---------------------------- */

  const addCustomization = () => {
    if (form.customizations.length >= LIMITS.customizations) return;
    const used = new Set(form.customizations.map((c) => c.id));
    let n = form.customizations.length + 1;
    while (used.has(`ajuste-${n}`)) n++;
    set({ customizations: [...form.customizations, { id: `ajuste-${n}`, label: "", onText: "Sim", offText: "Não", summary: "" }] });
    window.setTimeout(() => document.getElementById(`cust-label-${form.customizations.length}`)?.focus(), 0);
  };
  const updateCustomization = (i: number, patch: Partial<Customization>) =>
    set({ customizations: form.customizations.map((c, k) => (k === i ? { ...c, ...patch } : c)) });

  /* --------------------------- salvar prato --------------------------- */

  const build = (status: Dish["status"], fallbackName = ""): Dish =>
    finalizeDish({
      id: existing?.id ?? uniqueDishId(form.name || fallbackName, getMenu().dishes.map((d) => d.id)),
      name: form.name.trim() || fallbackName,
      priceCents: parsePrice(form.price) ?? 0,
      category: form.category.trim() || "Pratos principais",
      summary: form.summary.trim(),
      description: form.description.trim() || form.summary.trim(),
      ingredients: form.ingredients,
      allergenNote: form.allergenNote.trim(),
      customizations: form.customizations.filter((c) => c.label.trim()).map((c) => ({ ...c, label: c.label.trim(), summary: c.summary.trim() || c.label.trim().toLowerCase() })),
      customizationWarning: form.warning.trim(),
      photoId: form.photoId,
      photoAlt: form.photoId ? form.photoAlt.trim() : "",
      status,
      soldOut: existing?.soldOut ?? false,
      updatedAt: new Date().toISOString(),
    });

  const validate = (publish: boolean): FormError[] => {
    const list: FormError[] = [];
    const name = form.name.trim();
    if (!name) list.push({ target: "dish-name", message: "Informe o nome do prato." });
    else if (dishes.some((d) => d.id !== existing?.id && normalize(d.name) === normalize(name))) {
      list.push({ target: "dish-name", message: "Já existe um prato com esse nome." });
    }
    if (publish || form.price.trim()) {
      if (parsePrice(form.price) === null) list.push({ target: "dish-price", message: "Informe um preço válido, por exemplo 38,00." });
    }
    form.customizations.forEach((c, i) => {
      if (!c.label.trim() && (c.summary.trim() || publish)) list.push({ target: `cust-label-${i}`, message: `Ajuste ${i + 1}: escreva o texto do ajuste ou remova a linha.` });
    });
    if (form.photoId && form.photoAlt.trim().length < 3) {
      list.push({ target: "photo-alt", message: "Descreva a foto para quem não consegue vê-la." });
    }
    if (publish) {
      if (!form.summary.trim()) list.push({ target: "dish-summary", message: "Escreva um resumo curto do prato." });
      if (form.ingredients.length === 0) list.push({ target: "ing-input", message: "Adicione pelo menos um ingrediente." });
      const firstUnknown = form.ingredients.findIndex((i) => i.unknown);
      if (firstUnknown >= 0) list.push({ target: `ing-fix-${firstUnknown}`, message: `Informe os alérgenos de: ${unknownNames.join(", ")}.` });
      if (!form.declared) list.push({ target: "dish-declared", message: "Confirme a declaração de responsabilidade para publicar." });
    }
    return list;
  };

  const submit = async (publish: boolean) => {
    const found = validate(publish);
    setErrors(found);
    if (found.length) {
      announce(`${found.length} ${found.length === 1 ? "problema encontrado" : "problemas encontrados"} no formulário.`, { silentToast: true });
      return;
    }
    setSaving(true);
    try {
      const saved = await adminActions.saveDish(build(publish ? "publicado" : "rascunho"));
      // O servidor é quem decide o estado final (por exemplo, não publica prato com informação incompleta).
      announce(
        saved.status === "publicado"
          ? `${saved.name} publicado no cardápio.`
          : `${saved.name} salvo como rascunho. Clientes não veem este prato.`,
      );
      navigate("admin");
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "Não foi possível salvar. Tente de novo.";
      setErrors([{ target: "dish-name", message }]);
      announce(message, { silentToast: true });
    } finally {
      setSaving(false);
    }
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError("");
    setPhotoBusy(true);
    try {
      const blob = await preparePhoto(file);
      const photoId = await adminActions.uploadPhoto(blob);
      set({ photoId });
      announce("Foto enviada. Agora descreva a foto.", { silentToast: true });
      window.setTimeout(() => document.getElementById("photo-alt")?.focus(), 0);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Não foi possível enviar a foto.";
      setPhotoError(message);
      announce(message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const preview = useMemo(() => build(isPublished ? "publicado" : "rascunho", "Nome do prato"), [form]);

  const focusTarget = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ block: "center" });
    el?.focus();
  };

  return (
    <div className="detail detail--wide">
      <button type="button" className="btn btn--secondary btn--back" onClick={() => navigate("admin")}>
        <Icon name="back" size={18} />
        Voltar à área do restaurante
      </button>

      <h1 id="page-title" tabIndex={-1} className="page-title">
        {existing ? `Editar: ${existing.name}` : "Novo prato"}
      </h1>
      <p className="lead">
        {isPublished
          ? "Este prato está publicado. As alterações aparecem para os clientes assim que você salvar."
          : "Preencha as informações. O prato só aparece para os clientes depois de publicado."}
      </p>

      {errors.length ? (
        <div ref={summaryRef} tabIndex={-1} className="notice notice--danger notice--lg error-summary" role="alert">
          <Icon name="x" size={22} />
          <div>
            <p>
              <strong>Corrija {errors.length === 1 ? "este item" : "estes itens"} para continuar:</strong>
            </p>
            <ul className="plain-list">
              {errors.map((e) => (
                <li key={e.target + e.message}>
                  <a
                    href={`#${e.target}`}
                    onClick={(ev) => {
                      ev.preventDefault();
                      focusTarget(e.target);
                    }}
                  >
                    {e.message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <div className="editor">
        <form className="editor__form" noValidate onSubmit={(e) => e.preventDefault()}>
          <section className="panel stack" aria-labelledby="basic-title">
            <h2 id="basic-title" className="section-title">
              1. Informações básicas
            </h2>
            <div className="form-grid">
              <TextField id="dish-name" label="Nome do prato" required value={form.name} maxLength={LIMITS.name} error={errorFor("dish-name")} onChange={(v) => set({ name: v })} />
              <TextField id="dish-price" label="Preço (R$)" required value={form.price} inputMode="decimal" placeholder="38,00" maxLength={10} error={errorFor("dish-price")} onChange={(v) => set({ price: v })} />
              <TextField id="dish-category" label="Categoria" value={form.category} maxLength={LIMITS.name} list="category-list" hint="Ex.: Pratos principais, Sobremesas, Bebidas." onChange={(v) => set({ category: v })} />
              <datalist id="category-list">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <TextField id="dish-summary" label="Resumo curto" required hint="Aparece no cartão da lista." value={form.summary} maxLength={LIMITS.short} error={errorFor("dish-summary")} onChange={(v) => set({ summary: v })} />
            <TextField id="dish-description" label="Descrição completa" hint="Opcional. Se vazio, usamos o resumo." multiline value={form.description} maxLength={LIMITS.long} onChange={(v) => set({ description: v })} />

            <div className="stack photo-field">
              <div>
                <p className="field-label">Foto do prato (opcional)</p>
                <p className="hint" id="photo-hint">
                  JPEG, PNG ou WebP. Reduzimos e regravamos a foto antes do envio, o que também remove dados como a localização da câmera.
                </p>
              </div>
              {form.photoId ? (
                <img className="photo-field__preview" src={photoUrl(form.photoId)} alt={form.photoAlt || "Foto enviada, ainda sem descrição"} />
              ) : null}
              <div className="dish__actions">
                <label className="btn btn--secondary file-btn">
                  <Icon name="upload" size={18} />
                  {form.photoId ? "Trocar foto" : "Escolher foto"}
                  <input type="file" className="sr-only" accept={PHOTO_ACCEPT} aria-describedby="photo-hint" disabled={photoBusy} onChange={(e) => {
                    const input = e.currentTarget;
                    const file = input.files?.[0];
                    void onPhoto(file).finally(() => { input.value = ""; });
                  }} />
                </label>
                {form.photoId ? (
                  <button type="button" className="btn btn--secondary" onClick={() => { set({ photoId: "", photoAlt: "" }); announce("Foto removida.", { silentToast: true }); }}>
                    <Icon name="trash" size={18} />
                    Remover foto
                  </button>
                ) : null}
              </div>
              {photoBusy ? <p className="hint" role="status">Enviando a foto…</p> : null}
              {photoError ? (
                <p className="field-error" role="alert">
                  <Icon name="alert" size={16} />
                  <span>{photoError}</span>
                </p>
              ) : null}
              {form.photoId ? (
                <TextField
                  id="photo-alt"
                  label="Descrição da foto"
                  required
                  hint="Para quem não enxerga a imagem. Descreva o que aparece, por exemplo: “Prato com arroz, frango grelhado e brócolis”."
                  value={form.photoAlt}
                  maxLength={LIMITS.short}
                  error={errorFor("photo-alt")}
                  onChange={(v) => set({ photoAlt: v })}
                />
              ) : null}
            </div>
          </section>

          <section className="panel stack" aria-labelledby="ing-title">
            <div>
              <h2 id="ing-title" className="section-title">
                2. Ingredientes
              </h2>
              <p className="hint">
                Escolha da lista para que os alérgenos sejam marcados automaticamente. Se o ingrediente não estiver na lista, você informa os alérgenos dele.
              </p>
            </div>

            <div className="ing-add">
              <TextField
                id="ing-input"
                label="Ingrediente"
                value={ingInput}
                list="catalog-list"
                maxLength={LIMITS.name}
                placeholder="Digite e escolha, ex.: Camarão"
                error={ingError || errorFor("ing-input")}
                onChange={(v) => {
                  setIngInput(v);
                  setIngError("");
                }}
              />
              <datalist id="catalog-list">
                {CATALOG.map((c) => (
                  <option key={c.name} value={c.name} />
                ))}
              </datalist>
              <button type="button" className="btn btn--secondary" onClick={addIngredient}>
                <Icon name="plus" size={18} />
                Adicionar ingrediente
              </button>
            </div>

            {pending ? (
              <fieldset ref={pendingRef} className="panel panel--inner fieldset" aria-describedby="pending-hint">
                <legend className="panel__title">Informar alérgenos de “{pending.name}”</legend>
                <p id="pending-hint" className="hint">
                  Este ingrediente não está na lista. Marque tudo o que ele contém. Se não tiver nenhum, deixe tudo desmarcado.
                </p>
                <div className="check-grid">
                  {ALLERGENS.map((a) => (
                    <label key={a} className="check">
                      <input
                        type="checkbox"
                        checked={pending.allergens.includes(a)}
                        onChange={(e) =>
                          setPending({ ...pending, allergens: e.target.checked ? [...pending.allergens, a] : pending.allergens.filter((x) => x !== a) })
                        }
                      />
                      <span>{cap(ALLERGEN_LABEL[a])}</span>
                    </label>
                  ))}
                </div>
                <div className="radio-cards">
                  <p className="field-label">Origem do ingrediente</p>
                  {DIETS.map((d) => (
                    <label key={d} className="check">
                      <input type="radio" name="pending-diet" checked={pending.diet === d} onChange={() => setPending({ ...pending, diet: d })} />
                      <span>{DIET_LABEL[d]}</span>
                    </label>
                  ))}
                </div>
                <div className="dish__actions">
                  <button type="button" className="btn btn--primary" onClick={confirmPending}>
                    <Icon name="check" size={18} />
                    Confirmar ingrediente
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      setPending(null);
                      document.getElementById("ing-input")?.focus();
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </fieldset>
            ) : null}

            {form.ingredients.length ? (
              <ul className="ing-list" aria-label="Ingredientes do prato">
                {form.ingredients.map((ing, i) => (
                  <li key={ing.name} className="ing-row">
                    <div className="ing-row__main">
                      <p>
                        <strong>{ing.name}</strong>
                      </p>
                      {ing.unknown ? (
                        <p className="notice notice--warn">
                          <Icon name="alert" size={16} />
                          <span>Alérgenos ainda não informados.</span>
                        </p>
                      ) : (
                        <p className="hint">
                          {ing.allergens.length ? `Contém ${listAllergens(ing.allergens)}` : "Sem alérgenos dos filtros"} · {DIET_LABEL[ing.diet]}
                        </p>
                      )}
                    </div>
                    <div className="ing-row__note">
                      <label htmlFor={`ing-note-${i}`} className="hint">
                        Detalhe (opcional)
                      </label>
                      <input
                        id={`ing-note-${i}`}
                        className="input input--plain"
                        type="text"
                        maxLength={60}
                        value={ing.note ?? ""}
                        placeholder="Ex.: 150 g"
                        onChange={(e) => set({ ingredients: form.ingredients.map((x, k) => (k === i ? { ...x, note: e.target.value || undefined } : x)) })}
                      />
                    </div>
                    <div className="ing-row__actions">
                      {ing.unknown ? (
                        <button
                          id={`ing-fix-${i}`}
                          type="button"
                          className="btn btn--secondary"
                          onClick={() => setPending({ name: ing.name, note: ing.note, allergens: [], diet: "vegano", replaceIndex: i })}
                        >
                          Informar alérgenos<span className="sr-only"> de {ing.name}</span>
                        </button>
                      ) : null}
                      <button type="button" className="btn btn--secondary" onClick={() => removeIngredient(i)}>
                        <Icon name="trash" size={18} />
                        Remover<span className="sr-only"> {ing.name}</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="hint">Nenhum ingrediente adicionado ainda.</p>
            )}

            <div className="notice notice--ok" aria-live="polite">
              <Icon name="shield" size={18} />
              <div>
                <p>
                  <strong>O que o sistema detectou</strong>
                </p>
                {unknownNames.length ? (
                  <p>Faltam informações de: {unknownNames.join(", ")}. Enquanto isso, nada é afirmado sobre alérgenos nem sobre dieta.</p>
                ) : form.ingredients.length === 0 ? (
                  <p>Adicione ingredientes para ver os alérgenos.</p>
                ) : (
                  <>
                    <p>{derived.contains.length ? `Contém ${listAllergens(derived.contains)}.` : "Nenhum alérgeno dos filtros."}</p>
                    <p>
                      Vegano: {derived.vegan ? "sim" : "não"} · Vegetariano: {derived.vegetarian ? "sim" : "não"}
                    </p>
                  </>
                )}
              </div>
            </div>

            <TextField
              id="dish-allergen-note"
              label="Explicação dos alérgenos (opcional)"
              hint="Diga onde está cada alérgeno, por exemplo: “O amendoim é usado na cobertura”. Se vazio, o texto automático é usado."
              multiline
              value={form.allergenNote}
              maxLength={LIMITS.long}
              onChange={(v) => set({ allergenNote: v })}
            />
          </section>

          <section className="panel stack" aria-labelledby="cust-title">
            <div>
              <h2 id="cust-title" className="section-title">
                3. Ajustes que o cliente pode fazer (opcional)
              </h2>
              <p className="hint">Ajustes sem custo adicional, como remover um ingrediente.</p>
            </div>
            {form.customizations.length ? (
              <ul className="ing-list">
                {form.customizations.map((c, i) => (
                  <li key={c.id} className="ing-row">
                    <div className="form-grid ing-row__main">
                      <TextField id={`cust-label-${i}`} label="Texto do ajuste" placeholder="Remover amendoim" value={c.label} maxLength={LIMITS.name} error={errorFor(`cust-label-${i}`)} onChange={(v) => updateCustomization(i, { label: v })} />
                      <TextField id={`cust-summary-${i}`} label="Como aparece no pedido" placeholder="sem amendoim" value={c.summary} maxLength={LIMITS.name} onChange={(v) => updateCustomization(i, { summary: v })} />
                    </div>
                    <div className="ing-row__actions">
                      <button type="button" className="btn btn--secondary" onClick={() => set({ customizations: form.customizations.filter((_, k) => k !== i) })}>
                        <Icon name="trash" size={18} />
                        Remover ajuste {i + 1}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
            <div>
              <button type="button" className="btn btn--secondary" disabled={form.customizations.length >= LIMITS.customizations} onClick={addCustomization}>
                <Icon name="plus" size={18} />
                Adicionar ajuste
              </button>
            </div>
            {form.customizations.length ? (
              <TextField
                id="dish-warning"
                label="Aviso sobre os ajustes (opcional)"
                hint="Se vazio, mostramos: “Ajustar o prato não o torna seguro para alérgicos…”."
                multiline
                value={form.warning}
                maxLength={LIMITS.long}
                onChange={(v) => set({ warning: v })}
              />
            ) : null}
          </section>

          <section className="panel stack" aria-labelledby="publish-title">
            <h2 id="publish-title" className="section-title">
              4. Publicar
            </h2>
            <label className={`check check--lg${errorFor("dish-declared") ? " check--error" : ""}`}>
              <input id="dish-declared" type="checkbox" checked={form.declared} aria-invalid={errorFor("dish-declared") ? true : undefined} onChange={(e) => set({ declared: e.target.checked })} />
              <span>Declaro que as informações sobre ingredientes e alérgenos deste prato estão corretas e completas.</span>
            </label>
            <div className="dish__actions">
              <button type="button" className="btn btn--primary" disabled={saving} onClick={() => void submit(true)}>
                <Icon name="check" size={18} />
                {isPublished ? "Salvar alterações" : "Publicar prato"}
              </button>
              <button type="button" className="btn btn--secondary" disabled={saving} onClick={() => void submit(false)}>
                {isPublished ? "Tirar do cardápio (salvar como rascunho)" : "Salvar rascunho"}
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => navigate("admin")}>
                Cancelar
              </button>
            </div>
          </section>
        </form>

        <aside className="editor__preview" aria-labelledby="preview-title">
          <h2 id="preview-title" className="section-title">
            Pré-visualização
          </h2>
          <p className="hint">
            Assim o cliente verá o prato. Use a barra de acessibilidade no topo para simular texto grande e alto contraste.
          </p>
          <DishCard dish={preview} filters={[]} preview />
          <div className="panel">
            <p className="hint">Na página do prato, em “Informações de alérgenos”:</p>
            <p>{allergenDetail(preview)}</p>
            <p className="hint">
              Preço: {preview.priceCents ? formatPrice(preview.priceCents) : "não informado"}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
