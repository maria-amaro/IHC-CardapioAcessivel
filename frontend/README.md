# Cardápio Acessível: frontend

Aplicação web responsiva para consulta presencial de cardápio em restaurante. A experiência prevista é a pessoa escanear um QR code na mesa e abrir o cardápio no navegador do celular, sem instalar aplicativo. A geração do QR code, a hospedagem pública e a associação real entre QR code e mesa ainda não estão implementadas.

O projeto da disciplina de Interação Humano-Computador (UFABC) prioriza informações de ingredientes e alérgenos e inclui recursos para pessoas com deficiência visual, deficiência auditiva (Libras), daltonismo, baixa visão e pessoas idosas.

## Telas

| Endereço | Tela |
|---|---|
| `/` | Página inicial. Para o restaurante: entrar, criar conta e "Meus cardápios" |
| `/entrar`, `/criar-conta`, `/recuperar` | Conta do restaurante |
| `/nome-do-restaurante` | Cardápio (é o endereço que o cliente usa) |
| `/nome-do-restaurante/prato/ID` | Detalhes do prato |
| `/nome-do-restaurante/pedido` | Pedido demonstrativo |
| `/nome-do-restaurante/ajustes` | Ajustes de acessibilidade |
| `/nome-do-restaurante/editar` | Área do restaurante (exige login) |

## Como rodar

O frontend precisa do backend para carregar cardápios. O jeito mais simples é rodar tudo pela raiz do repositório (`npm run dev`, veja o README principal). Só o frontend:

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # checa tipos e gera dist/
```

Em desenvolvimento, as chamadas `/api` são encaminhadas para o backend em `http://127.0.0.1:3000` (veja `vite.config.ts`). Para reconhecimento de voz, use Chrome ou Edge.

## O que está implementado

| Área | Comportamento |
|---|---|
| Cardápio | Busca por nome ou ingrediente, sugestões e 13 filtros: 11 de alérgenos (lista da ANVISA, mais lactose e moluscos) e vegano e vegetariano. Pratos que conflitam com os filtros ficam ocultos, com aviso e botão para exibi-los marcados como "Não atende aos seus filtros". Cada filtro tem uma explicação. Pratos são agrupados por categoria. |
| Prato | Foto com descrição, ingredientes, alérgenos presentes e onde aparecem, aviso de contato cruzado, ajustes ("Do seu jeito"), "esgotado" e resumo com total. |
| Pedido | Adiciona, altera quantidade e remove. O envio é demonstrativo e não chega ao restaurante. |
| Atendimento | A ação produz apenas um aviso local neste navegador; não notifica funcionários. |
| Texto | 100%, 125%, 150% e 200%, com layout em rem que reflui sem rolagem horizontal. |
| Cores | Padrão, alto contraste escuro, alto contraste claro e monocromático. |
| Daltonismo | Filtros SVG para protanopia, deuteranopia e tritanopia (aproximações de daltonização). Todo alerta usa ícone e texto, nunca só cor. |
| Voz | "Navegar por voz" (comandos) e "Buscar por voz", via Web Speech API (pt-BR). Comandos: "buscar frango", "ler ingredientes", "ver pedido", "ajustes", "voltar", "aumentar texto", "alto contraste", "chamar atendimento", "limpar filtros", "adicionar bowl da horta". |
| Leitura | "Ouvir opções do cardápio" e "Ouvir descrição do prato" (síntese de fala do navegador). |
| Libras | O botão do VLibras fica sempre visível na lateral das páginas do cardápio. Veja `../docs/LIBRAS.md`. |
| Leitor de tela | O modo "Leitor de tela" adiciona descrições resumidas por prato e anúncios de resultado e de troca de página. A marcação semântica é a mesma com o modo desligado. Fotos têm texto alternativo obrigatório. |
| Teclado | Link "Pular para o conteúdo", foco sempre visível, foco movido ao título a cada troca de página, alvos de toque de pelo menos 44 px. |
| Área do restaurante | Perfil, pratos com ingredientes de um catálogo (alérgenos e dieta calculados automaticamente), foto, ajustes, pré-visualização, rascunho/publicação com declaração de responsabilidade, "esgotado hoje", importação de planilha CSV, exportação em JSON. |

## Privacidade e dados

- Ajustes de acessibilidade ficam em `localStorage` neste aparelho.
- Preferências alimentares do cliente e o pedido (dados de saúde potencialmente sensíveis) ficam só em memória e somem ao recarregar. O cliente não envia dados pessoais ao backend.
- O reconhecimento de voz do Chrome/Edge pode enviar áudio ao serviço do navegador; informe isso antes de uso real.
- Nas páginas do cardápio, o navegador carrega o VLibras (governo federal) e envia a ele o texto que o visitante seleciona para traduzir. Veja `../docs/LIBRAS.md`.
- A sessão do restaurante fica em um cookie que o JavaScript não consegue ler. Veja `../docs/CONTAS_E_SEGURANCA.md`.

## Estrutura

```
src/
  data/       modelo do cardápio (menu.ts), alérgenos e catálogo, validação e rotas, compartilhados com o backend;
              api.ts, store.ts e csv.ts são só do navegador
  state/      ajustes, conta, busca/filtros, pedido, rotas por endereço, avisos e voz
  lib/        fala (TTS/STT), Libras, foto, textos lidos em voz alta, filtragem
  components/ pages/   interface
  styles.css  temas, alto contraste e responsividade
```

O cardápio de exemplo vem de `src/data/seed.ts` e é criado pelo backend. Cada restaurante cadastra o seu pela área do restaurante.

## Pendências e limites conhecidos

- Os dados do cardápio de exemplo, da Casa do Ipê e da Mesa 08 são fictícios. Cada restaurante deve cadastrar e validar os seus.
- Gerar e instalar o QR code no restaurante, publicar o site em hospedagem com HTTPS e testar a abertura em diferentes celulares.
- Implementar um canal real para a solicitação de atendimento; atualmente a confirmação é local.
- Definir como pedidos serão enviados à equipe. A ação atual é somente uma demonstração.
- Os filtros de daltonismo são aproximações e não substituem teste com usuários reais.
- Não foram feitos testes com leitores de tela reais (NVDA, TalkBack, VoiceOver), com pessoas surdas nem com outros usuários. Isso deve ser feito antes de afirmar conformidade com WCAG 2.2 AA.

Consulte `../docs/CHECKLIST_ENTREGA.md` para o plano de conclusão.
