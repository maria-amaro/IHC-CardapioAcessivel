# Checklist de Entrega e Próximas Etapas

## Escopo oficial
Cardápio web para restaurante presencial, aberto pelo cliente ao escanear um QR code na mesa. Não é um aplicativo de delivery. O cliente não precisa de conta; o restaurante cria uma conta para cadastrar o cardápio. O envio de pedido à equipe e o chamado de atendimento continuam sendo demonstrações, não uma integração operacional.

## Concluído no protótipo atual
- [x] Substituir a implementação anterior do frontend pela aplicação da pasta `IHC`.
- [x] Layout responsivo de cardápio para celular e desktop.
- [x] Busca por pratos/ingredientes, sugestões e filtros alimentares.
- [x] Detalhes de prato com ingredientes, alérgenos, personalizações e aviso de contato cruzado.
- [x] Pedido demonstrativo com quantidade, remoção e resumo.
- [x] Ajustes de texto, contraste, daltonismo, leitura e voz.
- [x] Documentar limitações dos dados fictícios e do pedido demonstrativo.
- [x] Backend real (Express + SQLite) com contas, cardápios, pratos e fotos, integrado ao frontend.
- [x] Cada restaurante com endereço próprio (`/nome-do-restaurante`); cliente sem conta.
- [x] Login apenas para o restaurante, com permissões: só o dono edita o cardápio dele.
- [x] Cadastro do cardápio pelo restaurante: ingredientes de um catálogo, alérgenos e dieta calculados, foto com descrição obrigatória, pré-visualização, rascunho/publicação, "esgotado hoje" e importação de planilha.
- [x] Lista de alérgenos conferida com a RDC 26/2015 da ANVISA (`ALERGENOS_ANVISA.md`).
- [x] Tradução para Libras com o VLibras, botão sempre visível nas páginas do cardápio (`LIBRAS.md`).
- [x] Testes automáticos do comportamento do sistema: 74 verificações da API (login, permissões, fotos, limites) e 41 no navegador (cadastro, login, fotos, Libras). Eles **não** substituem avaliação de acessibilidade ou de usabilidade com pessoas.
- [x] Build e verificação de tipos do frontend e do backend aprovados.

## Pendências prioritárias antes de um piloto em restaurante
- [ ] Confirmar com o restaurante os pratos, ingredientes, receitas, preços, alérgenos e textos de contato cruzado, cadastrando-os pela área do restaurante.
- [ ] Validar com nutricionista ou vigilância sanitária as linhas "Receita sem glúten e sem lactose" e os avisos de contato cruzado (a RDC 26/2015 se aplica a alimentos embalados; o uso aqui é referência técnica).
- [ ] Definir se o fluxo será somente consulta ou se o cliente poderá enviar pedido à equipe.
- [ ] Se houver envio de pedido, implementar o recebimento no backend (hoje ele não recebe pedidos), confirmação para cliente/equipe, tratamento de falhas e proteção contra pedidos duplicados.
- [ ] Implementar notificação real ao chamar a equipe; o controle atual apenas anuncia uma confirmação no próprio navegador.
- [ ] Definir como as mesas serão identificadas; hoje o restaurante tem um endereço próprio, mas a mesa é só um texto no perfil ("Mesa 08"), sem QR code por mesa.
- [ ] Hospedar o sistema (site e API no mesmo processo) com HTTPS, disco persistente, `COOKIE_SECURE=1` e endereço estável.
- [ ] Gerar QR code com a URL final, imprimir para a mesa e testar câmera, foco, abertura e retorno em diferentes celulares.
- [ ] Definir manutenção do cardápio: responsável, atualização de preço/ingredientes e processo para retirar prato indisponível (a área do restaurante já permite editar e marcar "esgotado").
- [ ] Revisar privacidade e segurança: o sistema agora guarda e-mails de restaurantes e o navegador de todo visitante contacta o VLibras e o jsDelivr. Escrever a política de privacidade.
- [ ] Decidir se o login próprio será mantido ou trocado por um provedor de identidade gerenciado (há verificação de e-mail e recuperação por e-mail apenas se isso for implementado).

## Acessibilidade e validação
- [ ] Testar teclado, foco e fluxos completos em desktop e celular, incluindo a área do restaurante.
- [ ] Testar VoiceOver no iOS e TalkBack no Android; avaliar leitor de tela de desktop conforme a plataforma escolhida.
- [ ] Verificar contraste, ampliação de texto, reflow, orientações e estados com ferramentas e inspeção manual.
- [ ] Validar reconhecimento e síntese de voz nos navegadores suportados; garantir alternativa sem voz.
- [ ] Testar o recurso de Libras com pessoas surdas; a tradução é automática e não foi avaliada.
- [ ] Concluir auditoria MobileDU diretriz por diretriz, confirmar manualmente os resultados e registrar evidências.
- [ ] Fazer avaliação heurística/usabilidade com tarefas e participantes, se exigida; guardar consentimento e resultados reais.
- [ ] Não relatar SUS ou entrevistas como concluídos sem coleta e análise correspondentes.

## Documentação e apresentação
- [ ] Atualizar a matriz de rastreabilidade para o escopo de QR code presencial e ligar requisitos a evidências reais.
- [ ] Completar referências bibliográficas e conferir citações no projeto escrito.
- [ ] Atualizar o PPT (`docs/APRESENTACAO_CARDAPIO_ACESSIVEL.pptx`, ainda da versão anterior) para mostrar o fluxo presencial QR code → cardápio → detalhes → pedido demonstrativo/real, e os novos recursos (contas de restaurante, fotos, Libras, alérgenos da ANVISA).
- [ ] Preparar capturas antes/depois, relatórios e prompts exigidos pelas atividades.
- [ ] Conferir consistência entre protótipo, código, relatório e apresentação.
- [ ] Fazer revisão final do pacote de entrega e submissão no Moodle.

## Compartilhamento
- [x] Repositório Git e remoto do grupo configurados.
- [x] Versão anterior do frontend e da documentação publicada em `main` (commit `de3a9c7`).
- [ ] Publicar esta atualização (frontend, backend e documentação) em `main`.
- [ ] Pedir a outro integrante para clonar, instalar e executar seguindo o README (`npm run install:all` e `npm run dev`).
