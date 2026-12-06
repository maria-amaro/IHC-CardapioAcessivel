import { useState } from "react";
import { Icon } from "../components/Icon";
import { TextField } from "../components/TextField";
import { ApiError, api } from "../data/api";
import { isValidSlug, slugFromName } from "../data/menu";
import { useAnnounce } from "../state/app";
import { useAccount } from "../state/account";
import { linkProps, navigateToPath } from "../state/router";

const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : "Algo deu errado. Tente de novo.");

/** Página inicial: apresenta o projeto e, para o restaurante, leva ao login ou mostra os cardápios dele. */
export function HomePage() {
  const account = useAccount();

  return (
    <div className="detail">
      <h1 id="page-title" tabIndex={-1} className="page-title">
        Cardápio Acessível
      </h1>
      <p className="lead">
        Cardápios digitais com ingredientes e alérgenos claros, que qualquer pessoa consegue usar: com leitor de tela, voz, texto grande,
        alto contraste, filtros para daltonismo e tradução para Libras.
      </p>

      <div className="detail__grid">
        {account.status === "logged" ? <Dashboard /> : <ForRestaurants loading={account.status === "loading"} />}

        <section className="panel stack" aria-labelledby="try-title">
          <h2 id="try-title" className="section-title">
            Sou cliente
          </h2>
          <p className="hint">
            Clientes não precisam de conta. Basta abrir o endereço do restaurante, por exemplo <strong>/nome-do-restaurante</strong>, ou o
            QR code que ele disponibilizar. Veja um exemplo:
          </p>
          <div>
            <a className="btn btn--secondary" {...linkProps("menu", "casa-do-ipe")}>
              <Icon name="leaf" size={18} />
              Abrir o cardápio de exemplo
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

function ForRestaurants({ loading }: { loading: boolean }) {
  return (
    <section className="panel stack" aria-labelledby="rest-title">
      <h2 id="rest-title" className="section-title">
        Sou um restaurante
      </h2>
      <p className="hint">Crie uma conta para montar o cardápio do seu restaurante e publicá-lo em um endereço só seu.</p>
      <div className="dish__actions">
        <a className="btn btn--primary" aria-disabled={loading || undefined} {...linkProps("login", null)}>
          <Icon name="check" size={18} />
          Entrar
        </a>
        <a className="btn btn--secondary" {...linkProps("signup", null)}>
          <Icon name="plus" size={18} />
          Criar conta
        </a>
      </div>
    </section>
  );
}

function Dashboard() {
  const account = useAccount();
  const { announce } = useAnnounce();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; slug?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const effectiveSlug = slugTouched ? slug : slugFromName(name);
  const origin = window.location.origin;

  const create = async () => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Informe o nome do restaurante.";
    if (!isValidSlug(effectiveSlug)) {
      next.slug = "Use de 3 a 40 letras minúsculas, números e hífens, sem começar ou terminar com hífen. Alguns nomes são reservados.";
    }
    setErrors(next);
    if (next.name || next.slug) {
      document.getElementById(next.name ? "new-name" : "new-slug")?.focus();
      return;
    }
    setBusy(true);
    try {
      const created = await api.createMenu(name.trim(), effectiveSlug);
      announce("Cardápio criado.");
      navigateToPath(`/${created.slug}/editar`);
    } catch (e) {
      if (e instanceof ApiError && e.status === 409 && typeof e.data?.suggestion === "string") {
        setErrors({ slug: `${e.message} Que tal “${e.data.suggestion}”?` });
        document.getElementById("new-slug")?.focus();
      } else if (e instanceof ApiError && e.status === 401) {
        await account.refresh();
      } else {
        setErrors({ form: messageOf(e) });
      }
    } finally {
      setBusy(false);
    }
  };

  const removeAccount = async () => {
    if (!password) {
      setDeleteError("Digite a sua senha para confirmar.");
      return;
    }
    setDeleting(true);
    setDeleteError("");
    try {
      await account.deleteAccount(password);
      announce("Conta excluída.");
    } catch (e) {
      setDeleteError(messageOf(e));
    } finally {
      setDeleting(false);
      setPassword("");
    }
  };

  return (
    <div className="stack">
      <section className="panel stack" aria-labelledby="mine-title">
        <h2 id="mine-title" className="section-title">
          Meus cardápios
        </h2>
        <p className="hint">Você entrou como {account.email}.</p>
        {account.restaurants.length === 0 ? (
          <p className="empty">Você ainda não tem cardápios. Crie o primeiro abaixo.</p>
        ) : (
          <ul className="admin-list">
            {account.restaurants.map((r) => (
              <li key={r.slug} className="admin-row">
                <div className="admin-row__main">
                  <h3 className="dish__name">{r.name}</h3>
                  <p className="hint">
                    {origin}/{r.slug}
                  </p>
                </div>
                <div className="admin-row__actions">
                  <a className="btn btn--primary" {...linkProps("admin", r.slug)}>
                    <Icon name="gear" size={18} />
                    Editar<span className="sr-only"> {r.name}</span>
                  </a>
                  <a className="btn btn--secondary" {...linkProps("menu", r.slug)}>
                    Ver como cliente<span className="sr-only"> {r.name}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={async () => {
              await account.logout();
              announce("Você saiu da conta.");
            }}
          >
            Sair da conta
          </button>
        </div>
      </section>

      <section className="panel stack" aria-labelledby="create-title">
        <h2 id="create-title" className="section-title">
          Criar um cardápio
        </h2>
        <form
          className="stack"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void create();
          }}
        >
          <TextField id="new-name" label="Nome do restaurante" required value={name} maxLength={80} error={errors.name} onChange={setName} />
          <TextField
            id="new-slug"
            label="Endereço do cardápio"
            hint={`Seus clientes acessarão ${origin}/${effectiveSlug || "nome-do-restaurante"}`}
            value={slugTouched ? slug : effectiveSlug}
            maxLength={40}
            error={errors.slug}
            onChange={(v) => {
              setSlugTouched(true);
              setSlug(v.toLowerCase());
            }}
          />
          {errors.form ? (
            <p className="notice notice--danger" role="alert">
              <Icon name="x" size={18} />
              <span>{errors.form}</span>
            </p>
          ) : null}
          <div>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              <Icon name="plus" size={18} />
              {busy ? "Criando…" : "Criar cardápio"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel stack" aria-labelledby="del-title">
        <h2 id="del-title" className="section-title">
          Excluir minha conta
        </h2>
        <p className="hint">
          Apaga a sua conta, o seu e-mail, todos os seus cardápios, pratos e fotos. Os endereços ficam livres. Não pode ser desfeito.
        </p>
        <TextField id="del-senha" label="Digite sua senha para confirmar" type="password" value={password} autoComplete="current-password" error={deleteError || undefined} onChange={setPassword} />
        <div>
          <button type="button" className="btn btn--secondary" disabled={deleting || !password} onClick={() => void removeAccount()}>
            <Icon name="trash" size={18} />
            Excluir conta e cardápios
          </button>
        </div>
      </section>
    </div>
  );
}
