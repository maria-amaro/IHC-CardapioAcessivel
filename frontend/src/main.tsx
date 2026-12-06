import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import { startLibras } from "./lib/libras";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
// O botão de Libras fica sempre visível; espera a página ficar ociosa para não atrasar o cardápio.
const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
if (idle) idle(startLibras, { timeout: 1500 });
else window.setTimeout(startLibras, 300);
