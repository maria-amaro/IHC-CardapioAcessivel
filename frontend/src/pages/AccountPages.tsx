import { useEffect, useState } from "react";
import { Icon } from "../components/Icon";
import { TextField } from "../components/TextField";
import { ApiError, api } from "../data/api";
import { copyText } from "../lib/clipboard";
import { useAnnounce } from "../state/app";
import { useAccount } from "../state/account";
import { linkProps, navigateToPath, nextFromLocation } from "../state/router";

const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : "Algo deu errado. Tente de novo.");

const PRIVACY_NOTE =
  "Guardamos o seu e-mail só para identificar a conta. Não enviamos e-mails. Quem consulta o cardápio não precisa de conta.";

/** Mostra o código de recuperação uma única vez. */
function RecoveryCode({ code, onDone, doneLabel }: { code: string; onDone: () => void; doneLabel: string }) {
  const { announce } = useAnnounce();
  const [saved, setSaved] = useState(false);
  return (
    <div className="detail">
      <h1 id="page-title" tabIndex={-1} className="page-title">
        Guarde seu código de recuperação
      </h1>
      <div className="notice notice--warn notice--lg" role="alert">
        <Icon name="alert" size={22} />
        <div>
          <p>
            <strong>Este código não será mostrado de novo.</strong>
          </p>
          <p>
            Como não enviamos e-mails, ele é a única forma de criar uma nova senha se você esquecer a atual. Guarde em um lugar seguro, como um
            gerenciador de senhas.
          </p>
        </div>
      </div>
      <section className="panel stack" aria-labelledby="code-title">
        <h2 id="code-title" className="section-title">
          Código de recuperação
        </h2>
        <div className="copy-row">
          <input aria-labelledby="code-title" className="input input--plain code-input" readOnly value={code} onFocus={(e) => e.currentTarget.select()} />
          <button
            type="button"
            className="btn btn--secondary"
            onClick={async () => announce((await copyText(code)) ? "Código copiado." : "Não foi possível copiar. Selecione o texto e copie manualmente.")}
          >
            <Icon name="check" size={18} />
            Copiar código
          </button>
        </div>
      </section>
      <label className="check check--lg">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
        <span>Guardei o código de recuperação em um lugar seguro.</span>
      </label>
      <div>
        <button type="button" className="btn btn--primary" disabled={!saved} onClick={onDone}>
          <Icon name="check" size={18} />
          {doneLabel}
        </button>
      </div>
    </div>
  );
}

export function LoginPage() {
  const account = useAccount();
  const { announce } = useAnnounce();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const next = nextFromLocation();

  // Quem já está logado não precisa ver o formulário.
  useEffect(() => {
    if (account.status === "logged") navigateToPath(next ?? "/");
  }, [account.status, next]);

  const submit = async () => {
    if (!email.trim() || !senha) {
      setError("Informe o e-mail e a senha.");
      document.getElementById(email.trim() ? "login-senha" : "login-email")?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      await account.login(email.trim(), senha);
      announce("Você entrou na sua conta.");
      navigateToPath(next ?? "/");
    } catch (e) {
      setError(messageOf(e));
      setSenha("");
      document.getElementById("login-senha")?.focus();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="detail">
      <h1 id="page-title" tabIndex={-1} className="page-title">
        Entrar na área do restaurante
      </h1>
      <p className="lead">Esta área é só para quem cadastra o cardápio de um restaurante.</p>
      <form
        className="panel stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <TextField id="login-email" label="E-mail" required value={email} autoComplete="email" inputMode="email" onChange={setEmail} />
        <TextField id="login-senha" label="Senha" required type="password" value={senha} autoComplete="current-password" onChange={setSenha} />
        {error ? (
          <p className="notice notice--danger" role="alert">
            <Icon name="x" size={18} />
            <span>{error}</span>
          </p>
        ) : null}
        <div className="dish__actions">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            <Icon name="check" size={18} />
            {busy ? "Entrando…" : "Entrar"}
          </button>
          <a className="btn btn--secondary" {...linkProps("signup", null)}>
            Criar conta de restaurante
          </a>
        </div>
        <p className="hint">
          <a className="footer__link" {...linkProps("recover", null)}>
            Esqueci minha senha
          </a>
        </p>
      </form>
      <p className="hint">{PRIVACY_NOTE}</p>
    </div>
  );
}

export function SignupPage() {
  const account = useAccount();
  const { announce } = useAnnounce();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [senha2, setSenha2] = useState("");
  const [errors, setErrors] = useState<{ email?: string; senha?: string; senha2?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    if (account.status === "logged" && code === null && !busy) navigateToPath("/");
  }, [account.status, code, busy]);

  const submit = async () => {
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Informe um e-mail válido.";
    if (senha.length < 10) next.senha = "A senha precisa ter pelo menos 10 caracteres.";
    else if (senha !== senha2) next.senha2 = "As senhas não são iguais.";
    setErrors(next);
    const first = next.email ? "signup-email" : next.senha ? "signup-senha" : next.senha2 ? "signup-senha2" : null;
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    setBusy(true);
    try {
      setCode(await account.signup(email.trim(), senha));
      announce("Conta criada. Guarde o código de recuperação.");
    } catch (e) {
      setErrors({ form: messageOf(e) });
    } finally {
      setBusy(false);
      setSenha("");
      setSenha2("");
    }
  };

  if (code) return <RecoveryCode code={code} doneLabel="Continuar" onDone={() => navigateToPath("/")} />;

  return (
    <div className="detail">
      <h1 id="page-title" tabIndex={-1} className="page-title">
        Criar conta de restaurante
      </h1>
      <p className="lead">Com a conta você cria e edita o cardápio do seu restaurante.</p>
      <form
        className="panel stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <TextField id="signup-email" label="E-mail" required value={email} autoComplete="email" inputMode="email" error={errors.email} onChange={setEmail} />
        <TextField id="signup-senha" label="Senha" required type="password" hint="Pelo menos 10 caracteres." value={senha} autoComplete="new-password" error={errors.senha} onChange={setSenha} />
        <TextField id="signup-senha2" label="Repita a senha" required type="password" value={senha2} autoComplete="new-password" error={errors.senha2} onChange={setSenha2} />
        {errors.form ? (
          <p className="notice notice--danger" role="alert">
            <Icon name="x" size={18} />
            <span>{errors.form}</span>
          </p>
        ) : null}
        <div className="dish__actions">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            <Icon name="plus" size={18} />
            {busy ? "Criando…" : "Criar conta"}
          </button>
          <a className="btn btn--secondary" {...linkProps("login", null)}>
            Já tenho conta
          </a>
        </div>
      </form>
      <p className="hint">{PRIVACY_NOTE}</p>
    </div>
  );
}

export function RecoverPage() {
  const { announce } = useAnnounce();
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  const submit = async () => {
    if (!email.trim() || !codigo.trim() || !senha) {
      setError("Preencha o e-mail, o código de recuperação e a nova senha.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      setCode(await api.recover(email.trim(), codigo.trim(), senha));
      announce("Senha trocada. Guarde o novo código de recuperação.");
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
      setSenha("");
    }
  };

  if (code) return <RecoveryCode code={code} doneLabel="Ir para o login" onDone={() => navigateToPath("/entrar")} />;

  return (
    <div className="detail">
      <h1 id="page-title" tabIndex={-1} className="page-title">
        Recuperar o acesso
      </h1>
      <p className="lead">Use o código de recuperação que você recebeu ao criar a conta para definir uma nova senha.</p>
      <form
        className="panel stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <TextField id="rec-email" label="E-mail" required value={email} autoComplete="email" inputMode="email" onChange={setEmail} />
        <TextField id="rec-codigo" label="Código de recuperação" required hint="Exemplo: AB3DE-FGH2J-KMNPQ-RSTVW" value={codigo} onChange={setCodigo} />
        <TextField id="rec-senha" label="Nova senha" required type="password" hint="Pelo menos 10 caracteres." value={senha} autoComplete="new-password" onChange={setSenha} />
        {error ? (
          <p className="notice notice--danger" role="alert">
            <Icon name="x" size={18} />
            <span>{error}</span>
          </p>
        ) : null}
        <div className="dish__actions">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            <Icon name="check" size={18} />
            {busy ? "Trocando…" : "Definir nova senha"}
          </button>
          <a className="btn btn--secondary" {...linkProps("login", null)}>
            Voltar ao login
          </a>
        </div>
        <p className="hint">Perdeu o código também? Não há como recuperar a conta. Crie uma nova conta com outro e-mail.</p>
      </form>
    </div>
  );
}
