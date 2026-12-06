# Contas, permissões e segurança

## Quem precisa de conta

- **Cliente (quem consulta o cardápio): nunca.** Basta abrir o endereço do restaurante, por exemplo `/casa-do-ipe`, pelo QR code da mesa. Não há login, cadastro nem rastreamento do cliente.
- **Restaurante: sim.** Cria uma conta com e-mail e senha em `/criar-conta`, entra em `/entrar` e passa a ter o painel "Meus cardápios" na página inicial.

Esta separação existe porque o cardápio traz informação de saúde (alérgenos). Se qualquer pessoa pudesse editá-lo, alguém poderia trocar a informação de um restaurante. Por isso só o dono, logado, escreve; todo o resto é leitura pública.

## Como o login funciona

- **Senha:** guardada com `scrypt` (biblioteca padrão do Node) e sal individual. Nunca em texto. Mínimo de 10 caracteres.
- **Sessão:** um token aleatório de 256 bits em um cookie `HttpOnly` e `SameSite=Strict` (e `Secure` em HTTPS). O servidor guarda só o hash do token. Nenhum script da página consegue ler o cookie. Vale 7 dias de inatividade e no máximo 30 dias, e é trocada a cada login.
- **Quem pode editar o quê:** a conta logada vem da sessão (no servidor) e é comparada com o dono do cardápio da URL (no banco). Outra conta recebe 403, e visitantes recebem 401. Cardápios sem dono, como o de exemplo, nunca podem ser alterados.
- **Requisições forjadas por outros sites (CSRF):** toda requisição que altera algo exige o cabeçalho `X-Requested-With` e, se houver `Origin`, ele precisa ser o do próprio site. Além disso, o cookie é `SameSite=Strict`.
- **Tentativas:** limite por IP e por IP + e-mail no login, no cadastro e na recuperação. A resposta de "senha errada" e de "e-mail inexistente" é a mesma e gasta o mesmo tempo, para não revelar quais e-mails têm conta.
- **Recuperação sem e-mail:** não há envio de e-mails. No cadastro a pessoa recebe um **código de recuperação** (~98 bits), mostrado uma única vez. Com ele, em `/recuperar`, define uma nova senha. O código muda a cada uso, e todas as sessões são encerradas. Sem o código, não há como recuperar a conta.
- **Voltar depois do login:** `/entrar?proximo=/nome/editar` volta para a página pedida. Só são aceitos endereços do próprio site.
- **Excluir a conta:** apaga a conta, o e-mail, os cardápios, os pratos e as fotos.

## O que o servidor garante sobre os alérgenos

- Alérgenos e dieta (vegano, vegetariano) são **calculados dos ingredientes**, nunca digitados. O servidor recalcula, mesmo que o navegador envie outra coisa.
- Um ingrediente com nome do catálogo **nunca** é salvo com menos alérgenos que o catálogo.
- Ingrediente sem informação (por exemplo, vindo de planilha) deixa o prato como rascunho e impede qualquer afirmação de "sem alérgenos".
- Prato só é publicado se estiver completo e o restaurante declarar que as informações estão corretas.

## Fotos

- Formatos aceitos: JPEG, PNG e WebP, até 1 MB. SVG é recusado.
- O tipo é conferido pelos primeiros bytes do arquivo, não pelo que o navegador informa.
- O navegador reduz e regrava a foto antes do envio, o que remove metadados como a localização GPS.
- A descrição da foto (texto alternativo) é obrigatória.
- Cada restaurante tem limite de quantidade e de espaço, e uma foto só pode ser usada pelo restaurante que a enviou.
- As fotos são servidas com `X-Content-Type-Options: nosniff`.

## Outras proteções

- Textos são tratados como texto puro; o React os escapa ao exibir. Cada campo tem limite de tamanho.
- Consultas SQL sempre usam parâmetros.
- Cabeçalhos: `Content-Security-Policy` restritiva (mais aberta só nas páginas do cardápio, por causa do Libras), `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` e `Permissions-Policy` (o microfone é liberado só para o próprio site).
- O servidor escuta só em `127.0.0.1` por padrão.

## Privacidade (LGPD)

- Clientes não enviam dados pessoais. Preferências alimentares (dados de saúde) e o pedido ficam só na memória do navegador. Ajustes de acessibilidade ficam no `localStorage`.
- O servidor guarda dados do restaurante (nome, pratos, fotos) e, para quem tem conta, o **e-mail** e o hash da senha.
- Nas páginas do cardápio, o navegador contacta o VLibras (governo federal) e o jsDelivr. Veja `LIBRAS.md`.
- O reconhecimento de voz do Chrome e do Edge envia o áudio ao serviço do próprio navegador.

## Limites e o que fazer antes de um piloto

- **O login é próprio do projeto**, feito só com a biblioteca padrão do Node, e é adequado a um trabalho acadêmico. Para um produto real, use um provedor de identidade gerenciado (por exemplo Cognito, Auth0, Firebase Auth ou outro OIDC), que traz verificação de e-mail, recuperação por e-mail, autenticação em dois fatores e monitoramento.
- **Não há verificação de e-mail:** qualquer pessoa pode cadastrar qualquer e-mail.
- O limite de requisições vale por processo e reinicia junto com ele.
- Em produção, publicar em **HTTPS** e definir `COOKIE_SECURE=1` (e `TRUST_PROXY` se houver proxy).
- Revisar a política de privacidade antes de coletar e-mails de restaurantes reais.
