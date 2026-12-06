import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedMenu } from "../../frontend/src/data/seed";
import { createApp } from "./app";
import { Repo } from "./db";

/*
 * Configuração por variáveis de ambiente:
 *   HOST        Endereço de escuta. Padrão: 127.0.0.1 (só este computador).
 *   PORT        Porta. Padrão: 3000.
 *   DATA_DIR    Pasta do banco de dados. Padrão: backend/data
 *   STATIC_DIR  Pasta do site compilado. Padrão: frontend/dist
 *   SEED_DEMO   "0" para não criar o cardápio de exemplo (/casa-do-ipe). Padrão: cria se o banco estiver vazio.
 *   TRUST_PROXY Número de proxies confiáveis à frente do servidor (ex.: 1 em hospedagens com proxy reverso).
 *   COOKIE_SECURE "1" para sempre marcar o cookie de sessão como Secure (use em produção com HTTPS).
 */

const HOST = process.env.HOST?.trim() || "127.0.0.1";
const PORT = Number(process.env.PORT) || 3000;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(process.env.DATA_DIR?.trim() || path.join(HERE, "..", "data"));
// O backend também entrega o site compilado (frontend/dist), para rodar tudo em um único processo.
const DIST = path.resolve(process.env.STATIC_DIR?.trim() || path.join(HERE, "..", "..", "frontend", "dist"));
const trustProxy = process.env.TRUST_PROXY ? Number(process.env.TRUST_PROXY) || false : false;

fs.mkdirSync(DATA_DIR, { recursive: true });
const repo = new Repo(path.join(DATA_DIR, "cardapio.sqlite"));

// O cardápio de exemplo não tem dono: qualquer pessoa pode vê-lo, e ninguém consegue alterá-lo.
if (process.env.SEED_DEMO !== "0" && !repo.getRestaurantRow("casa-do-ipe")) {
  const demo = seedMenu();
  repo.createRestaurant("casa-do-ipe", demo.restaurant, null);
  for (const d of demo.dishes) repo.upsertDish("casa-do-ipe", d);
  console.log("Cardápio de exemplo criado em /casa-do-ipe (somente leitura).");
}

const app = createApp({ repo, staticDir: DIST, trustProxy });

// Fotos enviadas e nunca usadas em um prato são apagadas depois de 2 horas.
const sweep = () => {
  const n = repo.sweepOrphanPhotos(2 * 60 * 60 * 1000);
  if (n) console.log(`${n} foto(s) sem uso removida(s).`);
};
sweep();
setInterval(sweep, 60 * 60 * 1000).unref();

const server = app.listen(PORT, HOST, () => {
  console.log(`Servidor em http://${HOST}:${PORT}${fs.existsSync(DIST) ? " (entregando o site de frontend/dist)" : " (somente API)"}`);
  if (HOST !== "127.0.0.1" && HOST !== "localhost" && HOST !== "::1") {
    console.warn(`ATENÇÃO: o servidor está acessível além deste computador (HOST=${HOST}).`);
  }
});

const shutdown = () => {
  server.close(() => {
    repo.close();
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
