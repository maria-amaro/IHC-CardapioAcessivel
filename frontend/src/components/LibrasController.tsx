import { useEffect } from "react";
import { allowsLibras, type Route } from "../data/paths";
import { reloadToEnableLibras, startLibras, stopLibras } from "../lib/libras";
import { useAccount } from "../state/account";
import { useAnnounce } from "../state/app";

/**
 * Mantém o botão do VLibras (tradução para Libras) sempre visível nas páginas do cardápio, sem precisar ligar nada:
 * quem não lê português precisa encontrá-lo sem passar por menus escritos.
 *
 * Não aparece na página inicial, no login nem na área do restaurante, e também não para quem está logado como
 * restaurante, porque o VLibras é um script de terceiros e não deve rodar onde há uma sessão de edição.
 */
export function LibrasController({ routeName }: { routeName: Route["name"] }) {
  const account = useAccount();
  const { announce } = useAnnounce();
  const wanted = allowsLibras(routeName) && account.status === "anon";

  useEffect(() => {
    if (!wanted) {
      stopLibras();
      return;
    }
    let cancelled = false;
    // Espera a página ficar ociosa para não atrasar o carregamento do cardápio.
    const run = () => {
      void startLibras().then((status) => {
        if (cancelled) return;
        // A página foi aberta com a política estrita (ex.: pela página inicial); recarregar o cardápio libera o VLibras.
        if (status === "blocked" && reloadToEnableLibras()) announce("Recarregando a página para mostrar o botão de Libras.", { silentToast: true });
      });
    };
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const handle = idle ? idle(run, { timeout: 1500 }) : window.setTimeout(run, 300);
    return () => {
      cancelled = true;
      if (idle) (window as unknown as { cancelIdleCallback: (h: number) => void }).cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, [wanted, announce]);

  return null;
}
