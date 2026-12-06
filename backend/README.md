# Cardápio Acessível: backend

API do Cardápio Acessível, em Express 5 com SQLite (`node:sqlite`, embutido no Node). Requer **Node 22.13 ou mais novo**.

Leitura é pública. Escrita exige estar logado como **dono do cardápio**. Veja `../docs/CONTAS_E_SEGURANCA.md`.

## Como rodar

```bash
npm install
npm run dev     # http://127.0.0.1:3000, reinicia ao salvar
npm start       # sem reinício automático
npm run typecheck
```

Se `../frontend/dist` existir (depois de `npm run build` no frontend), o mesmo processo também entrega o site. Sem ele, o backend serve só a API.

O backend reaproveita o modelo e as regras de validação de `../frontend/src/data/` (mesmo código nos dois lados).

## Variáveis de ambiente

| Variável | Padrão | Para que serve |
|---|---|---|
| `HOST` | `127.0.0.1` | Endereço de escuta. O padrão só aceita conexões deste computador. Em hospedagem, o provedor costuma pedir `0.0.0.0`; faça isso só atrás do proxy dele. |
| `PORT` | `3000` | Porta. |
| `DATA_DIR` | `backend/data` | Pasta do banco SQLite (`cardapio.sqlite`). Precisa ser um disco que **persista**. |
| `STATIC_DIR` | `frontend/dist` | Pasta do site compilado. |
| `SEED_DEMO` | ligado | `0` para não criar o cardápio de exemplo `/casa-do-ipe`. |
| `TRUST_PROXY` | desligado | Número de proxies confiáveis à frente (ex.: `1`). Necessário para o limite de requisições enxergar o IP real. |
| `COOKIE_SECURE` | desligado | `1` para sempre marcar o cookie de sessão como `Secure`. **Use em produção com HTTPS.** |

## Rotas

| Método e rota | Acesso | O que faz |
|---|---|---|
| `GET /api/health` | público | Verifica se o servidor está no ar. |
| `GET /api/cardapios/:slug` | público | Restaurante e pratos **publicados**. |
| `GET /api/fotos/:id` | público | Foto (id aleatório de 128 bits). |
| `GET /api/conta` | público | Diz se há alguém logado (`{logado: false}` para visitantes) e lista os cardápios dela. |
| `POST /api/conta` | público, limitado | Cria a conta, inicia a sessão e devolve o código de recuperação (uma vez). |
| `POST /api/conta/entrar` | público, limitado | Login. |
| `POST /api/conta/sair` | qualquer | Encerra a sessão. |
| `POST /api/conta/recuperar` | público, limitado | Nova senha com o código de recuperação. |
| `DELETE /api/conta` | conta (pede a senha) | Exclui a conta e tudo que é dela. |
| `POST /api/cardapios` | conta | Cria um cardápio (até 10 por conta). |
| `GET /api/cardapios/:slug/admin` | dono | Cardápio completo, com rascunhos. |
| `PUT /api/cardapios/:slug/restaurante` | dono | Atualiza o perfil. |
| `PUT /api/cardapios/:slug/pratos/:id` | dono | Cria ou atualiza um prato. |
| `PATCH /api/cardapios/:slug/pratos/:id` | dono | Marca esgotado. |
| `DELETE /api/cardapios/:slug/pratos/:id` | dono | Remove o prato (e a foto sem uso). |
| `POST /api/cardapios/:slug/pratos-lote` | dono | Importação de planilha (sempre rascunho). |
| `POST /api/cardapios/:slug/fotos` | dono, limitado | Envia uma foto (JPEG, PNG ou WebP, até 1 MB). |
| `DELETE /api/cardapios/:slug` | dono | Exclui o cardápio inteiro. |

Toda requisição que altera algo precisa do cabeçalho `X-Requested-With: cardapio` (proteção contra requisições forjadas por outros sites).

## Estrutura

```
src/
  index.ts      configuração, cardápio de exemplo, inicialização
  app.ts        rotas, sessão e autorização
  db.ts         banco (SQLite) e consultas
  security.ts   senhas, sessões, limites de requisição e cabeçalhos de segurança
  images.ts     confere o tipo real das fotos
```

## Hospedagem

O site e a API rodam no **mesmo processo**. Basta uma hospedagem que execute Node 22.13+ e tenha **disco persistente** para `DATA_DIR` (o banco e as fotos ficam lá). Hospedagens gratuitas que apagam o disco a cada reinício **perdem os cardápios e as contas**. Confira esse ponto no plano escolhido antes de publicar. Em produção, use HTTPS e `COOKIE_SECURE=1`.

## Limites

- O limite de requisições vale por processo e reinicia junto com ele.
- Não há verificação de e-mail nem recuperação por e-mail; a recuperação usa o código mostrado no cadastro.
- Os pedidos dos clientes não são enviados ao backend: o botão "Enviar pedido" é demonstrativo.

## Testes

```bash
cd backend
npm test            # 49 testes da API (node:test): permissões, login, validação, alérgenos, fotos e cabeçalhos de segurança
```

Testes de navegador (precisam do Chrome, do site compilado e do pacote `puppeteer-core`):

```bash
npm --prefix frontend run build
npm install --no-save puppeteer-core     # em qualquer pasta
PUPPETEER_DIR=/pasta/onde/instalou node backend/tests/e2e-navegador.mjs   # 32 verificações
```

Esses testes verificam o comportamento do sistema. Eles não medem usabilidade nem acessibilidade com pessoas.
