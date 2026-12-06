# Cardápio Acessível

Cardápio digital para uso presencial em restaurantes. A proposta é que a pessoa escaneie um QR code na mesa, abra o cardápio web no próprio celular e consulte pratos, ingredientes e alérgenos com recursos de acessibilidade. Não é um aplicativo de delivery.

Projeto da disciplina de Interação Humano-Computador (UFABC).

## Como funciona

- **Cliente:** abre o endereço do restaurante (por exemplo `/casa-do-ipe`) e consulta o cardápio. Não precisa de conta.
- **Restaurante:** cria uma conta, cadastra o cardápio (pratos, ingredientes, alérgenos, fotos) e o publica em um endereço próprio.

Cada restaurante tem a sua página: `https://endereço-do-site/nome-do-restaurante`.

## Estrutura do repositório

```
frontend/   Site (React, TypeScript, Vite): cardápio, ajustes de acessibilidade, área do restaurante
backend/    API (Express, SQLite): contas, cardápios, pratos e fotos
docs/       Projeto escrito, checklist, análise do Figma, alérgenos (ANVISA), Libras, segurança
```

O backend reaproveita o modelo e as regras de validação que ficam em `frontend/src/data/`. É o mesmo código nos dois lados, para que o servidor recalcule os alérgenos e nunca confie no que o navegador envia.

## Como rodar

Requer **Node 22.13 ou mais novo** (o banco usa o SQLite embutido do Node).

```bash
npm run install:all   # instala a raiz, o frontend e o backend
npm run dev           # sobe backend (porta 3000) e frontend (porta 5173)
```

Abra http://127.0.0.1:5173. Na primeira execução o backend cria o cardápio de exemplo em `/casa-do-ipe`. Ele não tem dono: todos podem vê-lo e ninguém consegue alterá-lo.

Para criar o seu cardápio: **Criar conta** → guardar o código de recuperação → **Criar cardápio**.

Também dá para rodar cada parte separada:

```bash
cd backend  && npm install && npm run dev   # API em http://127.0.0.1:3000
cd frontend && npm install && npm run dev   # site em http://127.0.0.1:5173
```

Para rodar como em produção (um único processo entrega o site e a API):

```bash
cd frontend && npm install && npm run build
cd ../backend && npm install && npm start    # http://127.0.0.1:3000
```

Verificar tipos e compilação: `npm run typecheck` e `npm run build` (na raiz).

## Estado da integração

O que existe e funciona:

- Cardápio responsivo com busca, filtros de alérgenos (lista da ANVISA), detalhes do prato, fotos com descrição e pedido demonstrativo.
- Ajustes de texto, contraste, daltonismo, leitura em voz alta, navegação e busca por voz, e tradução para Libras (VLibras).
- Backend real com contas de restaurante, cardápios por endereço, pratos, fotos e importação de planilha.
- Área do restaurante: cadastro de pratos com pré-visualização, rascunho/publicação e "esgotado hoje".

O que **não** existe ainda:

- **QR code:** o sistema não gera nem imprime QR codes. O endereço de cada restaurante já existe, então o QR é a próxima etapa.
- **Hospedagem pública** com HTTPS e endereço estável.
- **Envio de pedido à equipe:** o pedido continua demonstrativo e não chega ao restaurante.
- **"Chamar atendimento":** só anuncia uma confirmação neste navegador; não notifica funcionários.
- **Dados reais:** a Casa do Ipê e a Mesa 08 do exemplo são fictícias.
- **Validação com pessoas:** não foram feitos testes com leitores de tela reais (NVDA, TalkBack, VoiceOver), com pessoas surdas nem entrevistas. Veja os limites em `docs/PROJETO_ESCRITO.md`.

## Documentação

| Documento | Conteúdo |
|---|---|
| [`docs/PROJETO_ESCRITO.md`](docs/PROJETO_ESCRITO.md) | Visão geral, requisitos, arquitetura e limites metodológicos |
| [`docs/CHECKLIST_ENTREGA.md`](docs/CHECKLIST_ENTREGA.md) | O que está pronto e o que falta para a entrega e para um piloto |
| [`docs/ALERGENOS_ANVISA.md`](docs/ALERGENOS_ANVISA.md) | Conferência da lista de alérgenos com a RDC 26/2015 da ANVISA |
| [`docs/CONTAS_E_SEGURANCA.md`](docs/CONTAS_E_SEGURANCA.md) | Login do restaurante, sessões, permissões e privacidade (LGPD) |
| [`docs/LIBRAS.md`](docs/LIBRAS.md) | Como o VLibras foi integrado, e os cuidados de segurança e privacidade |
| [`docs/ANALISE_FIGMA_HEURISTICA.md`](docs/ANALISE_FIGMA_HEURISTICA.md) | Protótipo do Figma e perguntas de inspeção heurística |
| [`docs/ORIENTACAO_PROJETO_ENTREGA_DESIGN_UNIVERSAL.md`](docs/ORIENTACAO_PROJETO_ENTREGA_DESIGN_UNIVERSAL.md) | Orientação de Design Universal para a entrega |
| [`frontend/README.md`](frontend/README.md) | Telas, recursos de acessibilidade e estrutura do frontend |
| [`backend/README.md`](backend/README.md) | API, variáveis de ambiente e hospedagem |
