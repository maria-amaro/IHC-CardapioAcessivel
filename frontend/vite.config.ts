import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Servidor de desenvolvimento só neste computador. As chamadas /api vão para o backend (porta 3000).
export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    proxy: { "/api": { target: "http://127.0.0.1:3000", changeOrigin: false } },
  },
});
