import { linkProps, loginPath, pathLinkProps } from "../state/router";
import { Icon } from "./Icon";

/** Painel de estado simples (carregando, não encontrado, erro). */
export function StatusPanel({
  title,
  children,
  busy = false,
}: {
  title: string;
  children?: React.ReactNode;
  busy?: boolean;
}) {
  return (
    <div className="detail">
      <div className="panel stack" role={busy ? "status" : undefined}>
        <h1 id="page-title" tabIndex={-1} className="page-title">
          {title}
        </h1>
        {children}
      </div>
    </div>
  );
}

export function NotFoundPanel({ what = "Cardápio não encontrado" }: { what?: string }) {
  return (
    <StatusPanel title={what}>
      <p className="lead">Confira o endereço digitado ou peça o link de novo ao restaurante.</p>
      <div>
        <a className="btn btn--primary" {...linkProps("home", null)}>
          <Icon name="back" size={18} />
          Ir para a página inicial
        </a>
      </div>
    </StatusPanel>
  );
}

/** A área do restaurante pede login. Depois de entrar, a pessoa volta para esta mesma página. */
export function LoginRequired({ slug, expired = false }: { slug: string; expired?: boolean }) {
  return (
    <StatusPanel title="Área do restaurante">
      <p className="lead">
        {expired ? "Sua sessão acabou. " : ""}Entre na sua conta para editar o cardápio <strong>{slug}</strong>.
      </p>
      <div className="dish__actions">
        <a className="btn btn--primary" {...pathLinkProps(loginPath(`/${slug}/editar`))}>
          <Icon name="check" size={18} />
          Entrar
        </a>
        <a className="btn btn--secondary" {...linkProps("menu", slug)}>
          Ver o cardápio como cliente
        </a>
      </div>
      <p className="hint">Quem consulta o cardápio não precisa de conta.</p>
    </StatusPanel>
  );
}

export function ForbiddenPanel({ slug }: { slug: string }) {
  return (
    <StatusPanel title="Este cardápio não é da sua conta">
      <p className="lead">
        Só a conta que criou o cardápio <strong>{slug}</strong> pode editá-lo. Se você tem outra conta, saia e entre com ela.
      </p>
      <div className="dish__actions">
        <a className="btn btn--primary" {...linkProps("home", null)}>
          Ir para os meus cardápios
        </a>
        <a className="btn btn--secondary" {...linkProps("menu", slug)}>
          Ver o cardápio como cliente
        </a>
      </div>
    </StatusPanel>
  );
}
