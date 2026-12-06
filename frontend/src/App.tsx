import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityBar } from "./components/AccessibilityBar";
import { ForbiddenPanel, LoginRequired, NotFoundPanel, StatusPanel } from "./components/Gate";
import { LibrasController } from "./components/LibrasController";
import { ColorBlindFilters, Dock, Footer, LiveRegion } from "./components/Shell";
import { getPublishedDish, loadMenu, useMenu, useMenuState } from "./data/store";
import { AccountProvider, useAccount } from "./state/account";
import { AdminDishPage } from "./pages/AdminDishPage";
import { LoginPage, RecoverPage, SignupPage } from "./pages/AccountPages";
import { AdminPage } from "./pages/AdminPage";
import { DishPage } from "./pages/DishPage";
import { HomePage } from "./pages/HomePage";
import { MenuPage } from "./pages/MenuPage";
import { OrderPage } from "./pages/OrderPage";
import { SettingsPage } from "./pages/SettingsPage";
import { AnnounceProvider, FilterProvider, OrderProvider, useAnnounce } from "./state/app";
import { navigate, useRoute, type Route } from "./state/router";
import { SettingsProvider, useSettings } from "./state/settings";
import { VoiceProvider } from "./state/voice";

type RestaurantRoute = Extract<Route, { slug: string }>;

function routeTitle(route: Route, dishName: string): string {
  switch (route.name) {
    case "home":
      return "Cardápio Acessível";
    case "login":
      return "Entrar na área do restaurante";
    case "signup":
      return "Criar conta de restaurante";
    case "recover":
      return "Recuperar o acesso";
    case "dish":
      return dishName || "Prato";
    case "settings":
      return "Ajustes de acessibilidade";
    case "order":
      return "Meu pedido";
    case "admin":
      return "Área do restaurante";
    case "adminDish":
      return route.id ? `Editar ${dishName || "prato"}` : "Novo prato";
    case "notfound":
      return "Página não encontrada";
    default:
      return "Cardápio";
  }
}

function MissingDish() {
  return (
    <StatusPanel title="Prato não encontrado">
      <p className="lead">Este prato não está no cardápio, ou ainda não foi publicado.</p>
      <div>
        <button type="button" className="btn btn--primary" onClick={() => navigate("menu")}>
          Voltar ao cardápio
        </button>
      </div>
    </StatusPanel>
  );
}

function Page({ route }: { route: RestaurantRoute }) {
  useMenu(); // atualiza a tela quando o cardápio muda
  switch (route.name) {
    case "dish": {
      const dish = getPublishedDish(route.id);
      return dish ? <DishPage dish={dish} /> : <MissingDish />;
    }
    case "settings":
      return <SettingsPage />;
    case "order":
      return <OrderPage />;
    case "admin":
      return <AdminPage slug={route.slug} />;
    case "adminDish":
      return <AdminDishPage key={route.id ?? "novo"} slug={route.slug} dishId={route.id} />;
    default:
      return <MenuPage />;
  }
}

/** Carrega o cardápio do endereço e mostra o estado (carregando, não encontrado, pedir login, erro). */
function RestaurantRoutes({ route }: { route: RestaurantRoute }) {
  const { slug } = route;
  const admin = route.name === "admin" || route.name === "adminDish";
  const state = useMenuState();
  const account = useAccount();
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (admin) {
      // A área do restaurante só carrega depois que a conta foi confirmada.
      if (account.status !== "logged") return;
      if (!(state.slug === slug && state.status === "ready" && state.admin)) void loadMenu(slug, true);
    } else if (!(state.slug === slug && state.status === "ready")) {
      void loadMenu(slug, false);
    }
    // Recarrega apenas ao mudar de endereço, de modo (público/editor), de conta ou ao tentar de novo.
  }, [slug, admin, account.status, retry]);

  // A sessão acabou no meio do uso: confirma com o servidor (uma vez) para voltar à tela de login.
  const confirmedExpiry = useRef(false);
  useEffect(() => {
    const expired = admin && state.slug === slug && state.status === "unauthorized" && account.status === "logged";
    if (!expired) {
      confirmedExpiry.current = false;
    } else if (!confirmedExpiry.current) {
      confirmedExpiry.current = true;
      void account.refresh();
    }
  }, [admin, slug, state.slug, state.status, account]);

  if (admin) {
    if (account.status === "loading") {
      return (
        <StatusPanel title="Carregando…" busy>
          <p className="hint">Só um instante.</p>
        </StatusPanel>
      );
    }
    if (account.status === "anon") return <LoginRequired slug={slug} expired={state.slug === slug && state.status === "unauthorized"} />;
  }
  if (state.slug !== slug || state.status === "idle" || state.status === "loading") {
    return (
      <StatusPanel title="Carregando o cardápio…" busy>
        <p className="hint">Só um instante.</p>
      </StatusPanel>
    );
  }
  if (state.status === "notfound") return <NotFoundPanel />;
  if (state.status === "forbidden") return <ForbiddenPanel slug={slug} />;
  if (state.status === "unauthorized") return <LoginRequired slug={slug} expired />;
  if (state.status === "error") {
    return (
      <StatusPanel title="Não foi possível carregar o cardápio">
        <p className="lead">{state.error}</p>
        <div>
          <button type="button" className="btn btn--primary" onClick={() => setRetry((n) => n + 1)}>
            Tentar de novo
          </button>
        </div>
      </StatusPanel>
    );
  }
  return <Page route={route} />;
}

function Layout() {
  const route = useRoute();
  const { announce } = useAnnounce();
  const { settings } = useSettings();
  const { restaurant, dishes } = useMenu();
  const routeKey = window.location.pathname;
  const previousKey = useRef(routeKey);
  const isAdmin = route.name === "admin" || route.name === "adminDish";
  const dishId = route.name === "dish" || route.name === "adminDish" ? route.id : null;
  const dishName = dishId ? (dishes.find((d) => d.id === dishId)?.name ?? "") : "";
  const hasMenu = "slug" in route;

  /* Em troca de página: atualiza o título, volta ao topo e move o foco para o título (WCAG 2.4.3). */
  useEffect(() => {
    const title = routeTitle(route, dishName);
    document.title = hasMenu && restaurant.name ? `${title} · ${restaurant.name}` : title === "Cardápio Acessível" ? title : `${title} · Cardápio Acessível`;
    if (previousKey.current === routeKey) return;
    previousKey.current = routeKey;
    window.scrollTo({ top: 0 });
    document.getElementById("page-title")?.focus({ preventScroll: true });
    if (settings.screenReader) announce(`Página: ${title}.`, { silentToast: true });
    // Só reage à mudança de página, não a mudanças de ajustes.
  }, [routeKey, restaurant.name, dishName]);

  let content: ReactNode;
  if (route.name === "home") content = <HomePage />;
  else if (route.name === "login") content = <LoginPage />;
  else if (route.name === "signup") content = <SignupPage />;
  else if (route.name === "recover") content = <RecoverPage />;
  else if (route.name === "notfound") content = <NotFoundPanel what="Página não encontrada" />;
  else content = <RestaurantRoutes route={route} />;

  return (
    <>
      <ColorBlindFilters />
      <LibrasController routeName={route.name} />
      <div id="app-root" className="app">
        <a
          className="skip-link"
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            const m = document.getElementById("main");
            m?.focus();
            m?.scrollIntoView();
          }}
        >
          Pular para o conteúdo
        </a>
        <AccessibilityBar />
        <main id="main" tabIndex={-1} className="main">
          {content}
        </main>
        <Footer hasMenu={hasMenu} />
        <Dock showOrder={hasMenu && !isAdmin} />
      </div>
      <LiveRegion />
    </>
  );
}

/** Reinicia busca, filtros e pedido ao trocar de restaurante. */
function Scope() {
  const route = useRoute();
  const scope = "slug" in route ? route.slug : "-";
  return (
    <FilterProvider key={scope}>
      <OrderProvider key={scope}>
        <VoiceProvider key={scope}>
          <Layout />
        </VoiceProvider>
      </OrderProvider>
    </FilterProvider>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AnnounceProvider>
        <AccountProvider>
          <Scope />
        </AccountProvider>
      </AnnounceProvider>
    </SettingsProvider>
  );
}
