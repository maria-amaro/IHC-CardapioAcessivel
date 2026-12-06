import { useState } from "react";
import { Icon } from "../components/Icon";
import { Switch } from "../components/Switch";
import { TextField } from "../components/TextField";
import { ApiError } from "../data/api";
import { CSV_MAX_BYTES, CSV_TEMPLATE, importDishes } from "../data/csv";
import { formatDate, formatPrice, isComplete } from "../data/menu";
import { adminActions, getMenu, useMenu } from "../data/store";
import { LIMITS } from "../data/validate";
import { copyText } from "../lib/clipboard";
import { useAnnounce } from "../state/app";
import { useAccount } from "../state/account";
import { navigate, navigateToPath } from "../state/router";

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : "Algo deu errado. Tente de novo.");

export function AdminPage({ slug }: { slug: string }) {
  const { restaurant, dishes } = useMenu();
  const { announce } = useAnnounce();
  const account = useAccount();

  const [profile, setProfile] = useState(restaurant);
  const [profileError, setProfileError] = useState("");
  const [importMsg, setImportMsg] = useState<{ ok: string; problems: string[] } | null>(null);
  const [error, setError] = useState("");
  const [confirmSlug, setConfirmSlug] = useState("");
  const [busy, setBusy] = useState(false);

  const publicUrl = `${window.location.origin}/${slug}`;
  const set = (patch: Partial<typeof profile>) => setProfile((p) => ({ ...p, ...patch }));

  /** Executa uma ação no servidor e mostra a mensagem de erro em um só lugar. */
  const run = async (action: () => Promise<unknown>, success?: string) => {
    setError("");
    setBusy(true);
    try {
      await action();
      if (success) announce(success);
    } catch (e) {
      const msg = messageOf(e);
      setError(msg);
      announce(msg);
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = () => {
    if (!profile.name.trim()) {
      setProfileError("Informe o nome do restaurante.");
      document.getElementById("rest-name")?.focus();
      return;
    }
    setProfileError("");
    void run(
      () =>
        adminActions.saveRestaurant({
          name: profile.name.trim(),
          tagline: profile.tagline.trim(),
          table: profile.table.trim(),
          crossContactNotice: profile.crossContactNotice.trim(),
          crossContactDetail: profile.crossContactDetail.trim(),
        }),
      "Perfil do restaurante salvo.",
    );
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > CSV_MAX_BYTES) {
      setImportMsg({ ok: "", problems: [`O arquivo é grande demais (máximo ${Math.round(CSV_MAX_BYTES / 1024)} KB).`] });
      return;
    }
    const result = importDishes(await file.text(), getMenu().dishes);
    let imported = 0;
    const problems = [...result.problems];
    if (result.dishes.length) {
      try {
        const saved = await adminActions.importDishes(result.dishes);
        imported = saved.saved.length;
        if (saved.skipped) problems.push(`${saved.skipped} prato(s) não foram aceitos pelo servidor.`);
      } catch (e) {
        problems.push(messageOf(e));
      }
    }
    const ok = imported
      ? `${imported} ${imported === 1 ? "prato importado" : "pratos importados"} como rascunho. Revise cada um e publique.`
      : "Nenhum prato foi importado.";
    setImportMsg({ ok, problems });
    announce(ok);
  };

  return (
    <div className="detail">
      <div className="dish__actions">
        <button type="button" className="btn btn--secondary" onClick={() => navigate("menu")}>
          <Icon name="back" size={18} />
          Ver o cardápio como cliente
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={async () => {
            await account.logout();
            announce("Você saiu da conta.");
            navigateToPath("/");
          }}
        >
          Sair da conta
        </button>
      </div>

      <h1 id="page-title" tabIndex={-1} className="page-title">
        Área do restaurante
      </h1>
      <p className="lead">Cadastre os pratos, ingredientes e alérgenos que os clientes vão ver.</p>

      <p className="hint">Você entrou como {account.email}. Só a sua conta pode editar este cardápio.</p>

      {error ? (
        <p className="notice notice--danger" role="alert">
          <Icon name="x" size={18} />
          <span>{error}</span>
        </p>
      ) : null}

      <section className="panel stack" aria-labelledby="link-title">
        <h2 id="link-title" className="section-title">
          Link do seu cardápio
        </h2>
        <div className="copy-row">
          <input aria-label="Link do cardápio para os clientes" className="input input--plain" readOnly value={publicUrl} onFocus={(e) => e.currentTarget.select()} />
          <button
            type="button"
            className="btn btn--secondary"
            onClick={async () => announce((await copyText(publicUrl)) ? "Link copiado." : "Não foi possível copiar. Selecione o texto e copie manualmente.")}
          >
            <Icon name="check" size={18} />
            Copiar link
          </button>
        </div>
        <p className="hint">É este o link que seus clientes usam. Só os pratos publicados aparecem nele.</p>
      </section>

      <section className="panel stack" aria-labelledby="profile-title">
        <h2 id="profile-title" className="section-title">
          Perfil do restaurante
        </h2>
        <div className="form-grid">
          <TextField id="rest-name" label="Nome do restaurante" required value={profile.name} maxLength={LIMITS.name} error={profileError} onChange={(v) => set({ name: v })} />
          <TextField id="rest-tagline" label="Slogan" value={profile.tagline} maxLength={LIMITS.short} onChange={(v) => set({ tagline: v })} />
          <TextField id="rest-table" label="Identificação da mesa ou do balcão" hint="Aparece em “Pedidos abertos”. Deixe vazio para ocultar." value={profile.table} maxLength={30} onChange={(v) => set({ table: v })} />
        </div>
        <TextField
          id="rest-notice"
          label="Aviso de contato cruzado (cardápio)"
          hint="Aparece em destaque no topo da lista de pratos."
          multiline
          value={profile.crossContactNotice}
          maxLength={LIMITS.long}
          onChange={(v) => set({ crossContactNotice: v })}
        />
        <TextField
          id="rest-detail"
          label="Aviso de contato cruzado (página do prato)"
          hint="Explique quais alérgenos passam pela sua cozinha."
          multiline
          value={profile.crossContactDetail}
          maxLength={LIMITS.long}
          onChange={(v) => set({ crossContactDetail: v })}
        />
        <div>
          <button type="button" className="btn btn--primary" disabled={busy} onClick={saveProfile}>
            <Icon name="check" size={18} />
            Salvar perfil
          </button>
        </div>
      </section>

      <section className="panel stack" aria-labelledby="dishes-admin-title">
        <div className="list-head">
          <h2 id="dishes-admin-title" className="section-title">
            Pratos ({dishes.length})
          </h2>
          <button type="button" className="btn btn--primary" onClick={() => navigate({ adminDish: null })}>
            <Icon name="plus" size={18} />
            Novo prato
          </button>
        </div>

        {dishes.length === 0 ? (
          <p className="empty">Nenhum prato cadastrado. Use “Novo prato” ou importe uma planilha.</p>
        ) : (
          <ul className="admin-list">
            {dishes.map((d) => (
              <li key={d.id} className="admin-row">
                <div className="admin-row__main">
                  <h3 className="dish__name">{d.name}</h3>
                  <p className="hint">
                    {d.category} · {formatPrice(d.priceCents)} · atualizado em {formatDate(d.updatedAt)}
                  </p>
                  <p className="badges">
                    {d.status === "publicado" ? (
                      <span className="badge badge--ok">
                        <Icon name="check" size={14} /> Publicado
                      </span>
                    ) : (
                      <span className="badge badge--warn">
                        <Icon name="alert" size={14} /> Rascunho (oculto para clientes)
                      </span>
                    )}
                    {isComplete(d) ? (
                      <span className="badge">Informações completas</span>
                    ) : (
                      <span className="badge badge--warn">
                        <Icon name="alert" size={14} /> Informações incompletas
                      </span>
                    )}
                    {d.photoId ? <span className="badge">Com foto</span> : null}
                    {d.soldOut ? (
                      <span className="badge badge--danger">
                        <Icon name="x" size={14} /> Esgotado
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="admin-row__actions">
                  <button type="button" className="btn btn--secondary" onClick={() => navigate({ adminDish: d.id })}>
                    <Icon name="gear" size={18} />
                    Editar<span className="sr-only"> {d.name}</span>
                  </button>
                  <Switch
                    label="Esgotado hoje"
                    stateText={d.soldOut ? "· sim" : "· não"}
                    checked={d.soldOut}
                    onChange={(on) =>
                      void run(() => adminActions.setSoldOut(d.id, on), `${d.name} ${on ? "marcado como esgotado" : "disponível de novo"}.`)
                    }
                  />
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      if (window.confirm(`Remover “${d.name}” do cardápio? Esta ação não pode ser desfeita.`)) {
                        void run(() => adminActions.deleteDish(d.id), `${d.name} removido.`);
                      }
                    }}
                  >
                    <Icon name="trash" size={18} />
                    Remover<span className="sr-only"> {d.name}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel stack" aria-labelledby="data-title">
        <h2 id="data-title" className="section-title">
          Planilha e dados
        </h2>
        <p className="hint">
          Já tem o cardápio em uma planilha? Salve como CSV com as colunas <strong>nome</strong>, <strong>preco</strong>,{" "}
          <strong>categoria</strong>, <strong>resumo</strong> e <strong>ingredientes</strong> (separe os ingredientes com “|”). Os pratos
          entram como rascunho e só podem ser publicados depois que todos os ingredientes tiverem os alérgenos informados.
        </p>
        <div className="dish__actions">
          <button type="button" className="btn btn--secondary" onClick={() => download("modelo-cardapio.csv", CSV_TEMPLATE, "text/csv;charset=utf-8")}>
            <Icon name="download" size={18} />
            Baixar modelo de planilha
          </button>
          <label className="btn btn--secondary file-btn">
            <Icon name="upload" size={18} />
            Importar planilha (CSV)
            <input
              type="file"
              className="sr-only"
              accept=".csv,text/csv,text/plain"
              onChange={(e) => {
                const input = e.currentTarget;
                const file = input.files?.[0];
                void onFile(file).finally(() => {
                  input.value = "";
                });
              }}
            />
          </label>
          <button type="button" className="btn btn--secondary" onClick={() => download("cardapio.json", JSON.stringify(getMenu(), null, 2), "application/json")}>
            <Icon name="download" size={18} />
            Exportar cardápio (JSON)
          </button>
        </div>

        {importMsg ? (
          <div className="notice notice--ok" role="status">
            <Icon name="info" size={18} />
            <div>
              {importMsg.ok ? <p>{importMsg.ok}</p> : null}
              {importMsg.problems.length ? (
                <>
                  <p>
                    <strong>Atenção:</strong>
                  </p>
                  <ul className="plain-list">
                    {importMsg.problems.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>

      <section className="panel stack" aria-labelledby="danger-title">
        <h2 id="danger-title" className="section-title">
          Excluir este cardápio
        </h2>
        <p className="hint">
          Apaga o cardápio, todos os pratos e as fotos, e libera o endereço <strong>{slug}</strong>. Os clientes que usam o link verão “não
          encontrado”. Esta ação não pode ser desfeita.
        </p>
        <TextField id="confirm-slug" label={`Para confirmar, digite “${slug}”`} value={confirmSlug} onChange={setConfirmSlug} />
        <div>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={busy || confirmSlug.trim() !== slug}
            onClick={() => void run(async () => {
              await adminActions.deleteMenu();
              navigateToPath("/");
            })}
          >
            <Icon name="trash" size={18} />
            Excluir cardápio
          </button>
        </div>
      </section>
    </div>
  );
}
