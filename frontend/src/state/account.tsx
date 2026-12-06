import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "../data/api";
import { resetMenuCache } from "../data/store";

/*
 * Conta do RESTAURANTE. O cliente que consulta o cardápio nunca precisa de conta.
 * A sessão fica em um cookie HttpOnly: o navegador a envia sozinho, e nenhum script da página consegue lê-la.
 */

export type AccountStatus = "loading" | "anon" | "logged";

interface AccountApi {
  status: AccountStatus;
  email: string;
  restaurants: { slug: string; name: string }[];
  refresh: () => Promise<void>;
  login: (email: string, senha: string) => Promise<void>;
  /** Cria a conta e devolve o código de recuperação (mostrado uma única vez). */
  signup: (email: string, senha: string) => Promise<string>;
  logout: () => Promise<void>;
  deleteAccount: (senha: string) => Promise<void>;
}

const Ctx = createContext<AccountApi | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ status: AccountStatus; email: string; restaurants: { slug: string; name: string }[] }>({
    status: "loading",
    email: "",
    restaurants: [],
  });

  const refresh = useCallback(async () => {
    try {
      const a = await api.getAccount();
      setState(a.logado ? { status: "logged", email: a.email, restaurants: a.cardapios } : { status: "anon", email: "", restaurants: [] });
    } catch {
      // Sem conexão com o servidor: trata como visitante (o lado seguro).
      setState({ status: "anon", email: "", restaurants: [] });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<AccountApi>(
    () => ({
      ...state,
      refresh,
      login: async (email, senha) => {
        await api.login(email, senha);
        resetMenuCache();
        await refresh();
      },
      signup: async (email, senha) => {
        const code = await api.signup(email, senha);
        resetMenuCache();
        await refresh();
        return code;
      },
      logout: async () => {
        try {
          await api.logout();
        } finally {
          resetMenuCache();
          setState({ status: "anon", email: "", restaurants: [] });
        }
      },
      deleteAccount: async (senha) => {
        await api.deleteAccount(senha);
        resetMenuCache();
        setState({ status: "anon", email: "", restaurants: [] });
      },
    }),
    [state, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccount(): AccountApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAccount fora do AccountProvider");
  return ctx;
}
