# Análise do Protótipo Figma - Cardápio Acessível

## Referência e cenário
Protótipo: https://www.figma.com/design/ZIVOfNYTfKekosmA44cS64/Prot%C3%B3tipo?t=a0esSpED2SJHKLsy-1

O cenário definido é o de um cardápio de restaurante presencial aberto no navegador após a leitura de um QR code na mesa. A implementação atual reproduz as telas do protótipo e agora funciona com um backend (contas de restaurante, cardápios, pratos e fotos). Não se deve confundir o QR code de entrada nem o envio de pedido com funcionalidades já integradas: o sistema não gera QR codes e o pedido é demonstrativo.

## Elementos observados no protótipo
- Cabeçalho de acessibilidade separado dos controles e dos dados do restaurante.
- Ajuste de texto, contraste, navegação por voz, leitor de tela e limpeza de filtros.
- Identificação do restaurante, chamada de atendimento e acesso ao pedido.
- Busca, sugestões e filtros alimentares.
- Lista de pratos com preço, ingredientes/resumo, alérgenos e ações.
- Detalhes de prato, ajustes de acessibilidade e fluxo de pedido.

## Diferenças entre o protótipo do Figma e a implementação
O Figma mostra quatro telas: cardápio no celular, detalhes do prato, ajustes de acessibilidade e cardápio no computador. A implementação acrescenta itens que **não estão no Figma** e que precisam ser avaliados com a mesma régua:
- Área do restaurante (login, cadastro de pratos, pré-visualização, importação de planilha) e páginas de conta (`/entrar`, `/criar-conta`, `/recuperar`).
- Foto do prato, com descrição obrigatória.
- Botão do VLibras (tradução para Libras), sempre visível na lateral das páginas do cardápio.
- Botão "Área do restaurante" no cabeçalho do cardápio.
- Filtros de alérgenos baseados na lista da ANVISA: 11 alérgenos mais vegano e vegetariano (13 filtros), com explicação de cada um. O protótipo mostrava 8 filtros, e "frutos do mar" foi separado em crustáceos e moluscos.
- Agrupamento dos pratos por categoria e indicação de prato esgotado.
- Tela "Meu pedido" completa (o Figma mostra o acesso ao pedido, mas o fluxo foi desenhado na implementação).
- Textos derivados dos ingredientes (por exemplo, "Receita sem glúten e sem lactose"), calculados pelo sistema.

Essas diferenças devem ser confirmadas ou revertidas pela pessoa responsável pelo design.

## Estado da avaliação heurística
Os itens abaixo são perguntas de inspeção que ainda precisam ser avaliadas diretriz por diretriz e registradas com evidência. Não são achados confirmados:
1. H1 - Visibilidade do status: filtros, atualizações de quantidade e confirmação do pedido são anunciados?
2. H2 - Compatibilidade com o mundo real: termos, preço por porção, mesa e informações alimentares são compreensíveis?
3. H3 - Controle e liberdade: é possível voltar, limpar filtros e remover itens sem perder contexto?
4. H4 - Consistência e padrões: controles mantêm posições, rótulos e estados entre páginas e tamanhos de tela?
5. H5 - Prevenção de erros: conflito entre filtros e dados dos pratos é identificado sem sugerir segurança absoluta?
6. H6 - Reconhecimento: ingredientes e alérgenos podem ser consultados sem depender da memória entre telas?
7. H7 - Flexibilidade e eficiência: os controles por toque, teclado e voz funcionam como alternativas equivalentes?
8. H8 - Design minimalista: avisos e informações prioritárias permanecem fáceis de localizar?
9. H9 - Recuperação de erros: busca sem resultados ou falha no reconhecimento de voz oferece uma alternativa clara?
10. H10 - Ajuda: a forma de chamar a equipe é fácil de encontrar e tem comportamento previsível?

Perguntas adicionais para os elementos que não estão no Figma:
11. H4 - Consistência: o botão do VLibras tem posição estável e não cobre conteúdo em nenhuma tela, tamanho de texto ou modo de contraste?
12. H2 - Compatibilidade com o mundo real: o símbolo do VLibras é reconhecido por pessoas surdas sem texto de apoio?
13. H5 - Prevenção de erros: a área do restaurante impede publicar um prato com ingredientes sem alérgenos informados e deixa claro o motivo?
14. H9 - Recuperação de erros: mensagens de login, de senha e de foto (formato, tamanho, descrição ausente) dizem o que fazer?
15. H10 - Ajuda: o restaurante entende que precisa guardar o código de recuperação e o que acontece se o perder?

## Verificações necessárias
- Fazer a inspeção manual de todas as telas e estados do Figma e da implementação.
- Testar combinação e limpeza de filtros, ausência de resultados, pedido vazio e pedido preenchido.
- Testar o cadastro de um prato do início ao fim (com foto, ingrediente fora do catálogo e publicação) usando só teclado e leitor de tela.
- Testar o botão do VLibras em celular e computador, com texto ampliado e em cada modo de cor.
- Conferir contraste, ampliação, navegação por teclado e nomes acessíveis.
- Validar os fluxos de voz em navegadores compatíveis e confirmar alternativa textual.
- Diferenciar dados observados de hipóteses; registrar severidade e evidência para cada achado real.

## Evidências a guardar
- Tela inicial em celular e desktop.
- Preferências selecionadas e resultado dos filtros.
- Detalhe de prato com ingredientes, alérgenos e aviso de contato cruzado.
- Página de ajustes em cada modo de cor e tamanho de texto.
- Pedido, estado vazio, edição de quantidade e confirmação demonstrativa.
- Resultado dos testes de teclado e tecnologia assistiva.
