# Projeto Escrito - Cardápio Acessível

## 1. Visão geral
O Cardápio Acessível é um protótipo de cardápio web para uso presencial em restaurantes. A pessoa cliente escaneia um QR code disponibilizado na mesa e consulta o cardápio no navegador do próprio celular, sem instalar um aplicativo e sem criar conta. O foco é tornar ingredientes, alérgenos e opções de acessibilidade fáceis de encontrar antes de escolher um prato.

Cada restaurante tem um endereço próprio (por exemplo, `/casa-do-ipe`). O restaurante cria uma conta, cadastra o cardápio e o publica nesse endereço. O QR code da mesa deve apontar para ele.

O cardápio de exemplo usa a Casa do Ipê e a Mesa 08 como dados demonstrativos. Não representa um restaurante real.

## 2. Problema
Durante uma refeição presencial, clientes podem precisar de informações que não estão claras em cardápios impressos ou digitais: ingredientes, alérgenos, possibilidade de contato cruzado, preço e opções de personalização. Texto pequeno, nomenclatura ambígua, filtros inacessíveis e a necessidade de chamar a equipe para cada dúvida podem reduzir autonomia e dificultar a tomada de decisão.

Esses obstáculos são maiores para pessoas com deficiência visual, daltonismo, pessoas idosas e pessoas surdas, para quem o português escrito pode não ser a primeira língua.

## 3. Objetivo
Projetar e avaliar um cardápio web responsivo, acessado por QR code no contexto de restaurante presencial, que permita consultar pratos e informações alimentares com clareza, autonomia e recursos de acessibilidade. O sistema deve informar limites dos dados e não prometer segurança contra contato cruzado.

## 4. Público-alvo
- Pessoas com alergias ou intolerâncias alimentares.
- Pessoas com baixa visão, cegueira ou que utilizam leitores de tela.
- Pessoas daltônicas.
- Pessoas idosas ou com diferentes níveis de letramento digital.
- Pessoas surdas que se comunicam em Libras (apoio por tradução automática; ainda não validado com esse público).
- Clientes que preferem consultar o cardápio sem aguardar atendimento para obter informações básicas.
- Restaurantes, que precisam cadastrar e manter as informações do cardápio.

## 5. Escopo do protótipo
### Implementado
**Para o cliente (sem conta):**
- Cardápio responsivo para celular e desktop, em um endereço por restaurante.
- Busca por nome e ingrediente, sugestões e 13 filtros: 11 de alérgenos (lista da ANVISA, mais lactose e moluscos) e vegano e vegetariano.
- Ocultação de pratos incompatíveis com filtros, com opção de exibi-los identificados.
- Fotos dos pratos com descrição para leitores de tela.
- Páginas de detalhes com ingredientes, alérgenos, personalizações e avisos de contato cruzado.
- Indicação de prato esgotado.
- Pedido demonstrativo com adição, remoção, alteração de quantidade e resumo.
- Ajuste de texto, modos de cor/contraste, filtros aproximados para daltonismo, leitura em voz alta, navegação e busca por voz.
- Tradução para Libras com o VLibras, com o botão sempre visível nas páginas do cardápio.
- Preferências de acessibilidade persistidas localmente neste aparelho.

**Para o restaurante (com conta):**
- Cadastro de conta com e-mail e senha, login, saída, recuperação de senha por código e exclusão da conta.
- Criação de cardápios com endereço próprio (até 10 por conta).
- Cadastro de pratos com ingredientes escolhidos de um catálogo; alérgenos e dieta são calculados automaticamente.
- Foto do prato, ajustes que o cliente pode fazer, pré-visualização, rascunho e publicação com declaração de responsabilidade.
- Marcar "esgotado hoje", importar planilha CSV e exportar o cardápio.

**Servidor:** API com banco de dados, que valida tudo o que recebe e recalcula os alérgenos.

### Fora do escopo funcional atual
- Gerar ou imprimir QR codes, hospedar o serviço publicamente ou associar QR codes reais a mesas.
- Enviar pedidos à cozinha ou ao sistema de ponto de venda. A confirmação atual é demonstrativa.
- Notificar funcionários ao tocar em "Chamar atendimento"; hoje o botão apenas anuncia uma mensagem local no navegador.
- Verificação de e-mail e recuperação de senha por e-mail.
- Painel de administração para a equipe do projeto.

## 6. Requisitos funcionais
- RF01: consultar o cardápio no navegador em telas de celular e desktop.
- RF02: buscar pratos por nome ou ingrediente.
- RF03: filtrar pratos por alérgenos a evitar e preferências alimentares.
- RF04: explicar quando um prato conflita com filtros ativos e permitir visualizar pratos ocultos com aviso.
- RF05: apresentar ingredientes, alérgenos, preço e possibilidade de contato cruzado.
- RF06: apresentar detalhes e personalizações de cada prato.
- RF07: permitir montar e revisar um pedido demonstrativo.
- RF08: permitir ajustar texto, contraste, filtros de daltonismo e recursos de voz.
- RF09: disponibilizar uma forma de chamar a equipe. No protótipo atual, a ação só apresenta um aviso local; a notificação real está pendente.
- RF10: oferecer tradução do texto do cardápio para Libras, sem exigir que a pessoa ligue um recurso escrito.
- RF11: permitir que o restaurante crie uma conta e gerencie os próprios cardápios, sem que o cliente precise de conta.
- RF12: permitir que o restaurante cadastre pratos com ingredientes, fotos e ajustes, e escolha quais pratos ficam publicados.
- RF13: calcular alérgenos e dieta a partir dos ingredientes, e não aceitar que um prato com informação incompleta seja publicado.
- RF14: permitir que o restaurante marque pratos como esgotados.

## 7. Requisitos não funcionais e de qualidade
- RNF01: interface responsiva e utilizável em telas pequenas e grandes.
- RNF02: estrutura semântica, rótulos acessíveis, foco visível e navegação por teclado.
- RNF03: mensagens importantes não dependem exclusivamente de cor.
- RNF04: linguagem simples e consistente.
- RNF05: ajustes de acessibilidade não removem conteúdo ou funcionalidade.
- RNF06: minimizar dados pessoais e deixar claro quando funções são apenas demonstrativas.
- RNF07: informar que filtros de receita não garantem ausência de contato cruzado.
- RNF08: só o dono do cardápio pode alterá-lo; cardápios de exemplo não podem ser alterados por ninguém.
- RNF09: a lista de alérgenos segue a RDC 26/2015 da ANVISA (ver `ALERGENOS_ANVISA.md`).
- RNF10: informação ausente nunca é apresentada como "sem alérgenos".
- RNF11: scripts de terceiros (Libras) não rodam onde há senha ou sessão de edição.
- RNF12: fotos têm texto alternativo obrigatório.

## 8. Tecnologia e arquitetura atual
- **Frontend** (`frontend/`): React, TypeScript e Vite.
- **Backend** (`backend/`): Node 22, Express 5 e SQLite (`node:sqlite`). Entrega a API e, se o site estiver compilado, o próprio site.
- O modelo do cardápio, o catálogo de ingredientes e as regras de validação ficam em `frontend/src/data/` e são usados também pelo backend, para que o servidor recalcule os alérgenos.
- Rotas por endereço: `/nome-do-restaurante` para o cliente e `/nome-do-restaurante/editar` para o restaurante.
- Login do restaurante com sessão em cookie que scripts não conseguem ler (ver `CONTAS_E_SEGURANCA.md`).
- Preferências de acessibilidade salvas em `localStorage`; busca, filtros e pedido ficam em memória.
- Libras pelo VLibras (governo federal), carregado só nas páginas do cardápio (ver `LIBRAS.md`).

## 9. Pesquisa, avaliação e limites metodológicos
Entrevistas de exemplo são material simulado e não podem ser citadas como dados coletados. Não foram realizados testes com leitores de tela reais, com pessoas surdas nem validação com usuários nesta versão documentada. Avaliações heurísticas, auditorias de acessibilidade e testes com participantes devem ser descritos somente com evidências e registros correspondentes.

Os testes automáticos feitos até aqui (API e navegador, em `backend` e `frontend`) verificam o comportamento do sistema: permissões, validação, login, fotos e carregamento do Libras. Eles **não** substituem avaliação de acessibilidade ou de usabilidade com pessoas.

A interface pode apoiar a consulta, mas não substitui confirmação com o restaurante, especialmente para alergias graves. A tradução para Libras é automática e pode errar. A lista de alérgenos segue a ANVISA como referência técnica, mas não é parecer jurídico nem nutricional. Os dados do cardápio de exemplo são fictícios, e cada restaurante deve revisá-los antes de qualquer uso real.

## 10. Próximos passos
1. Validar o problema, requisitos e fluxo com usuários e equipe de um restaurante.
2. Cadastrar um cardápio real, com preços, ingredientes e alérgenos aprovados pelo estabelecimento.
3. Decidir se o produto será apenas informativo ou se enviará pedidos à equipe; implementar a integração correspondente.
4. Implementar um canal real para solicitar atendimento, ou deixar explícito na interface que a ação é demonstrativa.
5. Hospedar o sistema com HTTPS e disco persistente, gerar e testar QR codes por mesa e confirmar o fluxo em celulares reais.
6. Realizar testes de acessibilidade, usabilidade e privacidade antes de qualquer piloto, incluindo leitores de tela reais e pessoas surdas.
7. Avaliar a troca do login próprio por um provedor de identidade gerenciado.
8. Finalizar relatórios, evidências, referências e apresentação.
