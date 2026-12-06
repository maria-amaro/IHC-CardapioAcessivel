# Tradução para Libras

## O que foi feito

O botão azul do [VLibras](https://vlibras.gov.br), tradutor gratuito do governo federal, com o símbolo das mãos, fica **sempre visível** na lateral das páginas do cardápio. Não há interruptor: quem não lê português não conseguiria achá-lo. A pessoa toca no botão para abrir o avatar e seleciona o texto do cardápio (por exemplo, a lista de ingredientes) para ver a tradução em Libras.

## Cuidados de segurança

O VLibras é um script de terceiros e roda dentro do site, com os mesmos privilégios dele. Por isso:

- **Só nas páginas de quem consulta o cardápio** (cardápio, prato, pedido e ajustes). Na página inicial, no login, no cadastro e na área do restaurante ele **não carrega**, porque ali há senha e sessão de edição. Também não carrega para quem está **logado como restaurante** (o rodapé avisa e oferece "Sair da conta").
- **Política de segurança por página.** O backend (`backend/src/security.ts`) só libera `vlibras.gov.br`, `traducao2.vlibras.gov.br` e o espelho do VLibras no jsDelivr (limitado ao repositório do VLibras, não ao CDN inteiro) nas páginas do cardápio. Todas as outras páginas seguem com a política estrita, sem terceiros. As origens foram medidas com o widget real, e o teste confirma zero violações.
- **Ao ir para uma página sensível**, a página é recarregada, o que descarta o script. Se a pessoa abriu o site pela página inicial e depois foi ao cardápio, a página recarrega uma vez para liberar o Libras.
- O cookie de sessão não pode ser lido por scripts (`HttpOnly`), e o VLibras nunca roda onde há sessão de edição.
- O botão fica em uma faixa reservada à direita para não cobrir o conteúdo.

## Privacidade

Como o botão está sempre ativo, o navegador de **todo visitante** do cardápio contacta `vlibras.gov.br` e o jsDelivr ao carregar a página, o que expõe o IP e o navegador a esses serviços. O texto que o visitante seleciona para traduzir também é enviado ao VLibras. Isso precisa constar na política de privacidade se o sistema for usado de verdade.

## Limites

- **A tradução é automática, pode errar e não substitui um intérprete de Libras.** A tela de ajustes avisa que, em caso de alergia, a confirmação é com a equipe do restaurante. Não afirmar que o site "tem intérprete de Libras" nem que o conteúdo está "totalmente em Libras". O correto é dizer que ele "traduz o texto selecionado para Libras com o VLibras".
- A política de segurança do cardápio precisa de `'unsafe-inline'` para estilos, porque o VLibras injeta CSS. Scripts não têm `unsafe-inline` nem `unsafe-eval`.
- O código do VLibras é atualizado pelo governo sem que o projeto controle a versão.
- **Não foi testado com pessoas surdas.** Isso deve ser feito antes de afirmar que o recurso atende esse público.
