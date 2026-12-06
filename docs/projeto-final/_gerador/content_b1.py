# -*- coding: utf-8 -*-
"""Conteúdo do projeto final, parte B1 (seção 5: plano de testes e avaliação)."""
from content_a import REPO, SITE

B1 = []
add = B1.append

add(("h1", "PLANO DE TESTES E AVALIAÇÃO", "teste_sec"))
add(("p", "Esta seção segue o Guia do Plano de Testes da disciplina, que pede três métodos: avaliação heurística (inspeção), avaliação automatizada de acessibilidade e teste de usabilidade com usuários. A autora executou os dois primeiros, usando as dez heurísticas de Nielsen (1994) com a escala de severidade de 1 a 5 da disciplina, o axe-core e uma inspeção interativa (teclado, ampliação e estados de erro). **O teste de usabilidade com usuários não foi realizado**: não haverá piloto em restaurante nem sessões com participantes. O plano e o protocolo dessa etapa estão prontos e aparecem nas Partes 1 e 2, mas, como o guia diz, um plano sem evidências vale como intenção, não como teste."))
add(("p", "Por isso, a Parte 4 traz apenas resultados que foram de fato medidos: os da avaliação heurística, da avaliação automatizada e da inspeção interativa. Não há taxa de conclusão, tempo médio de pessoas nem nota SUS. A ausência do teste com usuários é a principal limitação deste projeto e aparece também nas seções de design ético e de considerações finais."))

# ---- Parte 1
add(("h2", "Parte 1: plano de testes", "plano"))
add(("h3", "Identificação"))
add(("table", "Quadro", "Identificação do plano de testes", ["Campo", "Preenchimento"], [
    ["Grupo (número e integrantes)", "Grupo 20. Autora do projeto escrito, do código e das avaliações: Maria Fernanda Campinho Amaro. Protótipo no Figma: Melissa Tami."],
    ["Nome do sistema", "Cardápio Acessível"],
    ["Versão avaliada", "Versão 1.1.0 do repositório (base: commit a0ca2b0, mais as alterações locais descritas neste documento), executada em 6 de dezembro de 2026"],
    ["Link do protótipo", "Projeto completo: " + REPO + "/tree/entrega-final (ramo entrega-final). Endereço público dos QR codes: " + SITE + " (versão só de frontend, ramo main)."],
    ["Público-alvo (perfis)", "Pessoas com alergia ou intolerância, cegas ou com baixa visão, daltônicas, idosas, surdas usuárias de Libras, e responsáveis por cardápios de restaurantes (Seção {sec:req_sec})"],
    ["Responsável pelo plano", "Maria Fernanda Campinho Amaro"],
], "Elaborado pela autora (2026), conforme o Guia do Plano de Testes.", [4.5, 10.5], "ident"))
add(("h3", "Objetivos do teste"))
add(("num", [
    "Verificar se uma pessoa com alergia ao amendoim encontra, sem ajuda e em até 2 minutos, os pratos compatíveis e confere os alérgenos e o aviso de contato cruzado de um prato (tarefas T1 e T2).",
    "Verificar se uma pessoa consegue ampliar o texto e ligar o alto contraste em até 2 minutos e continuar usando o cardápio (tarefa T3).",
    "Verificar se o responsável por um restaurante cadastra e publica um prato com os alérgenos corretos em até 6 minutos (tarefa T4).",
    "Verificar se a pessoa entende que o botão de chamar atendimento é apenas uma demonstração (tarefa T5) e reduzir a zero as violações automáticas de WCAG nas telas do projeto.",
]))
add(("p", "Os objetivos 1 a 3 e a parte de compreensão do objetivo 4 só podem ser respondidos com pessoas e ficam em aberto. A parte automática do objetivo 4 foi cumprida (Tabela 1)."))
add(("h3", "Métodos de avaliação"))
add(("table", "Quadro", "Métodos de avaliação, instrumentos e situação", ["Método", "Objetivo", "Quem aplica e quando", "Instrumento", "Situação e evidência"], [
    ["Avaliação heurística (inspeção)", "Encontrar problemas pelas 10 heurísticas de Nielsen", "A autora (avaliador único) em 06/12/2026", "Lista de verificação por heurística e escala de severidade de 1 a 5", "**Executada.** {ref:heur} e {ref:problemas}"],
    ["Avaliação automatizada de acessibilidade", "Encontrar violações da WCAG 2.2", "A autora, antes e depois das correções (06/12/2026)", "axe-core 4.14.1 em Chrome", "**Executada.** axe-antes.json, axe-depois.json e Tabela 1"],
    ["Inspeção interativa", "Verificar teclado, ampliação, alvos de toque, estados de erro e títulos", "A autora, 06/12/2026", "Roteiro automatizado em Chrome (evidencias/inspecao-interativa.json)", "**Executada.** {ref:inspecao}"],
    ["Teste de usabilidade com usuários", "Verificar se pessoas do público conseguem fazer as tarefas", "Mínimo de 5 participantes (Parte 2)", "Protocolo, TCLE, tarefas e SUS", "**Não realizado.** Sem participantes neste projeto"],
], "Elaborado pela autora (2026).", [2.8, 3, 3.4, 3, 2.8], "metodos"))
add(("h3", "Tarefas e casos de teste"))
add(("p", "As tarefas representam o que a pessoa precisa fazer e passam pelas telas onde a inspeção e a ferramenta automática apontaram problemas. O cenário usa o cardápio fictício da Casa do Ipê. Elas foram usadas na inspeção da Parte 4 e ficam prontas para um teste futuro com pessoas."))
add(("table", "Quadro", "Tarefas de teste", ["ID", "Tarefa (como será dita ao participante)", "Tela ou fluxo", "Critério de sucesso", "Tempo máx.", "Problema que verifica"], [
    ["T1", "Você tem alergia a amendoim. Descubra quais pratos do cardápio você pode pedir.", "Cardápio e filtros", "Aplica o filtro \"Sem amendoim\" e nomeia os pratos compatíveis", "2 min", "H8 (muitos blocos antes do primeiro prato); H5"],
    ["T2", "Abra o prato \"Frango com amendoim\" e diga o que ele contém e se há risco de contato cruzado.", "Página do prato", "Cita amendoim e soja e o risco de contato cruzado", "2 min", "H6, H2"],
    ["T3", "Deixe o texto o maior possível e ligue o alto contraste. Depois volte ao cardápio.", "Barra de acessibilidade e ajustes", "Texto a 200% e contraste ligado; chega ao cardápio", "2 min", "H7, H8 (barra ocupa a primeira tela a 200%)"],
    ["T4", "Você é dona de um restaurante. Crie uma conta, cadastre um prato com ingredientes e publique.", "Conta e área do restaurante", "Prato publicado com alérgenos calculados", "6 min", "H5, H9"],
    ["T5", "Você precisa de ajuda de um atendente. Use o cardápio para chamar a equipe. O que acontece?", "\"Chamar atendimento\"", "Diz que a equipe não foi avisada e procura um atendente", "1 min", "H1, H10 (problema 1)"],
], "Elaborado pela autora (2026).", [0.9, 4.6, 2.4, 3.4, 1.3, 2.6], "tarefas"))
add(("h3", "Métricas e metas"))
add(("table", "Quadro", "Métricas, metas e situação da medição", ["Métrica", "Como medir", "Meta", "Situação"], [
    ["Taxa de conclusão", "Tarefas concluídas ÷ tarefas tentadas", "80% ou mais", "Não medida (sem participantes)"],
    ["Tempo por tarefa", "Cronômetro, do início ao fim da tarefa", "Dentro do tempo máximo de cada tarefa", "Não medido; contadas as ações de uma pessoa experiente ({ref:tarefasres})"],
    ["Erros", "Caminhos errados ou ações desfeitas por tarefa", "Até 1 por tarefa", "Não medidos"],
    ["Pedidos de ajuda", "Vezes em que o participante pede ajuda ao moderador", "No máximo 1 por sessão", "Não medidos"],
    ["Satisfação (SUS)", "Média da nota SUS, de 0 a 100", "68 ou mais", "Não aplicada"],
    ["Acessibilidade automática", "Violações de WCAG apontadas pelo axe-core em código do projeto", "Zero violações de contraste, nome acessível e texto alternativo", "Atingida (Tabela 1)"],
], "Elaborado pela autora (2026).", [3.2, 4.8, 3.8, 3.2], "metas"))
add(("h3", "Cronograma e papéis"))
add(("table", "Quadro", "Cronograma do plano de testes", ["Etapa", "Data", "Responsável", "Situação"], [
    ["Inspeção heurística e inspeção interativa", "06/12/2026", "Autora", "Feita"],
    ["Rodar a avaliação automática de acessibilidade", "06/12/2026", "Autora", "Feita"],
    ["Corrigir problemas graves e catástrofes", "06/12/2026", "Autora", "Feita (problemas 1 e 5, no código local)"],
    ["Nova rodada da ferramenta automática", "06/12/2026", "Autora", "Feita"],
    ["Teste piloto e sessões com participantes", "—", "—", "Não será realizado"],
], "Elaborado pela autora (2026).", [6, 2.4, 3.4, 3.2], "crono"))
add(("p", "Em uma sessão futura, o moderador conduziria e daria as instruções, o observador anotaria e cronometraria, e um terceiro integrante cuidaria da gravação de tela."))

# ---- Parte 2
add(("h2", "Parte 2: protocolo do teste de usabilidade com usuários", "protocolo"))
add(("p", "O protocolo abaixo fica pronto para ser usado por quem quiser aplicar o teste depois. Ele não foi executado neste projeto."))
add(("table", "Quadro", "Participantes, ambiente e materiais propostos", ["Campo", "Proposta"], [
    ["Perfil buscado", "Pessoas dos perfis do público-alvo: com alergia ou intolerância, com baixa visão ou usuárias de leitor de tela, idosas, e ao menos uma responsável por restaurante para a tarefa T4"],
    ["Quantidade", "Mínimo de 5 participantes"],
    ["Inclusão e exclusão", "Inclusão: maiores de 18 anos que já consultaram um cardápio de restaurante. Exclusão: pessoas do grupo e colegas da disciplina, que já conhecem o projeto e os conceitos de IHC."],
    ["Diversidade e acessibilidade", "Ao menos uma pessoa idosa e uma que use leitor de tela ou ampliação"],
    ["Modalidade e dispositivo", "Presencial, no celular do próprio participante, com o cardápio fictício da Casa do Ipê"],
    ["Gravação", "Tela, sem gravar o rosto, salvo autorização expressa no TCLE"],
    ["Materiais", "TCLE (Apêndice C), roteiro, ficha de observação (Apêndice D), questionário SUS (Apêndice B) e cronômetro"],
    ["Dados fictícios", "Cardápio da Casa do Ipê e contas de teste com e-mails fictícios; nunca dados reais do participante"],
], "Elaborado pela autora (2026), conforme o Guia do Plano de Testes.", [4, 11], "particip"))
add(("p", "A técnica é a de tarefas com pensar em voz alta (think-aloud): o participante faz cada tarefa e fala o que pensa, procura e espera que aconteça. Depois das tarefas, responde ao SUS e a uma breve entrevista."))
add(("table", "Quadro", "Roteiro da sessão (cerca de 30 minutos)", ["Passo", "Tempo", "Atividade"], [
    ["1", "3 min", "Acolhida: agradecer, explicar o objetivo e reforçar que o sistema está sendo avaliado, não a pessoa."],
    ["2", "5 min", "TCLE: ler o termo com o participante, tirar dúvidas e colher a assinatura. Sem assinatura, a sessão não acontece."],
    ["3", "2 min", "Perfil: idade aproximada, familiaridade com tecnologia, se já usou sistemas parecidos."],
    ["4", "2 min", "Treino do pensar em voz alta, com um exemplo fora do sistema."],
    ["5", "15 min", "Tarefas T1 a T5: ler cada tarefa em voz alta e entregá-la por escrito; iniciar cronômetro e gravação; não ajudar."],
    ["6", "3 min", "Questionário SUS, logo após a última tarefa."],
    ["7", "3 min", "Entrevista final: o que foi mais fácil, mais difícil, o que mudaria, o que mais gostou."],
    ["8", "—", "Encerramento: agradecer e informar como os dados serão usados."],
], "Guia do Plano de Testes (2026).", [1.2, 1.8, 12], "roteiro"))
add(("bul", [
    "O moderador não explica a interface nem dá dicas. Se o participante perguntar, responde: \"O que você acha que deveria fazer?\".",
    "Se o participante ficar em silêncio, lembra com calma: \"O que você está pensando agora?\".",
    "Encerra a tarefa ao fim do tempo máximo, se o participante desistir ou após dois pedidos de ajuda, e registra como não concluída.",
    "Interrompe a sessão se o participante demonstrar desconforto.",
]))
add(("p", "A ficha de observação (uma por participante) está no Apêndice D. O observador registra falas entre aspas e o momento da gravação em que ocorreram."))

# ---- Parte 3
add(("h2", "Parte 3: evidências de execução", "evid"))
add(("h3", "Avaliação automatizada de acessibilidade (axe-core)"))
add(("p", "A ferramenta foi o axe-core 4.14.1, executado em Chrome sem interface gráfica, sobre a versão local do protótipo, em 6 de dezembro de 2026. As regras aplicadas foram as de nível A e AA da WCAG 2.0, 2.1 e 2.2 e as boas práticas do axe. A política de segurança de conteúdo (CSP) foi desligada apenas no navegador de teste para permitir a injeção da ferramenta. Cada página foi auditada em celular (390 x 844 px) e em computador (1280 x 800 px): página inicial, cardápio, cardápio com filtro \"Sem amendoim\", página do prato, ajustes, pedido, entrar, criar conta, código de recuperação, área do restaurante e novo prato."))
add(("table", "Tabela", "Resultado do axe-core antes e depois das correções", ["Regra do axe-core", "Critério", "Impacto", "Antes (16 estados de página)", "Depois (19 estados de página)"], [
    ["label-content-name-mismatch (botões A- e A+)", "WCAG 2.5.3 (A)", "Sério", "16 páginas", "0"],
    ["color-contrast (amostra \"Aa\" do modo monocromático)", "WCAG 1.4.3 (AA)", "Sério", "2 páginas (ajustes)", "0"],
    ["region (barra fixa de avisos e pedido)", "Boa prática", "Moderado", "6 páginas", "0"],
    ["region (botão do VLibras, de terceiro)", "Boa prática", "Moderado", "8 páginas", "10 páginas (páginas do cliente)"],
    ["Total de violações", "", "", "28", "10"],
], "Arquivos evidencias/axe-antes.json e evidencias/axe-depois.json (6 dez. 2026).", [5.4, 2.4, 1.6, 2.8, 2.8], "axe"))
add(("p", "Após as correções, restou apenas a boa prática \"region\" para o botão do VLibras, que é um script de terceiros fora do controle da autora. Em sete páginas de celular o axe marcou o contraste como \"a revisar\" porque não conseguiu determinar o fundo de um texto coberto pela barra fixa. A conferência manual dos dois textos marcados (\"Selecione o que você precisa evitar.\" e o aviso da página de login) deu razões de 8,37:1 e 7,45:1, acima do mínimo de 4,5:1. O axe-core não avalia leitura por leitor de tela, ordem de foco real nem compreensão, e por isso não substitui o teste com pessoas."))
add(("h3", "Antes e depois das correções"))
add(("table", "Quadro", "Correções feitas e verificação", ["Problema", "Antes", "Depois", "Nova verificação"], [
    ["Nome acessível não contém o texto visível (WCAG 2.5.3)", "aria-label=\"Diminuir texto\" em botão com o texto \"A-\"; idem \"Aumentar texto\" em \"A+\"", "aria-label=\"A menos: diminuir texto\" e \"A mais: aumentar texto\"", "axe: 0 ocorrências em 19 estados"],
    ["Contraste insuficiente (WCAG 1.4.3)", "Amostra do modo monocromático: fundo #777777 e texto branco, 4,48:1", "Fundo #6B6B6B, 5,3:1", "axe: 0 ocorrências"],
    ["Região fixa fora de landmark", "div.dock sem papel", "div.dock com role=\"region\" e nome \"Avisos e pedido\"", "axe: 0 ocorrências da barra"],
    ["Mensagem enganosa de \"Chamar atendimento\" (problema 1)", "\"Chamamos nossa equipe. Alguém virá até a Mesa 08.\"", "\"Demonstração: a equipe não foi avisada. Se precisar de ajuda agora, chame um atendente no salão (Mesa 08).\"", "Reexecutado: a mensagem nova aparece ({ref:inspecao})"],
    ["Confirmação do pedido que começava com \"Pedido enviado à equipe\" (problema 5)", "\"Pedido enviado à equipe. Esta é uma demonstração: nenhum dado foi enviado.\" e botão \"Enviar pedido à equipe\"", "Botão \"Enviar pedido (demonstração)\" e \"Demonstração: nenhum pedido foi enviado à equipe. Para pedir de verdade, fale com um atendente.\"", "Reexecutado: a mensagem nova aparece ({ref:inspecao})"],
], "Arquivos frontend/src/components/AccessibilityBar.tsx, Shell.tsx, pages/SettingsPage.tsx, pages/OrderPage.tsx, styles.css e state/voice.tsx do repositório.", [3.8, 4.2, 4.2, 2.8], "antesdepois"))

add(("h3", "Avaliação heurística (Nielsen)"))
add(("p", "**Método.** Um avaliador (a autora) percorreu todas as telas do protótipo (página inicial, cardápio, filtros, prato, ajustes, pedido, login, cadastro, código de recuperação, área do restaurante e novo prato), em celular e computador, com mouse, teclado e texto ampliado. Para cada uma das dez heurísticas, anotou o que funciona e o que atrapalha, com a evidência (captura, mensagem exata ou medida) e uma severidade de 1 (não é problema) a 5 (catástrofe). **Limite:** Nielsen e Molich (1990) recomendam de três a cinco avaliadores, porque um só encontra uma fração dos problemas; esta rodada tem um avaliador e tende a deixar problemas de fora. [[Revisar o quadro e acrescentar o que perceber.]]"))
add(("table", "Quadro", "Avaliação heurística do protótipo, por heurística", ["Heurística", "Como foi verificada e o que funciona", "Problemas encontrados (nº do quadro de problemas)", "Sev. máx."], [
    ["H1 Visibilidade do status do sistema", "Filtro ativo aparece como \"1 filtro selecionado: Sem amendoim\"; o cardápio informa \"2 pratos\" e \"1 prato foi ocultado pelos seus filtros\"; uma região viva (role=status) anuncia ações; \"Carregando…\" na troca de página.", "(1) \"Chamar atendimento\" dizia que a equipe foi chamada, sem notificação real. (5) A confirmação do pedido começava com \"Pedido enviado à equipe\". Ambos corrigidos.", "4"],
    ["H2 Correspondência com o mundo real", "Linguagem direta: \"Sem amendoim\", \"Contém leite, lactose e crustáceos\", \"Preço por porção\", \"Mesa 08\". \"O que significa cada filtro?\" explica cada filtro com o item da ANVISA.", "(12) \"Contato cruzado\" é termo técnico; já é explicado no aviso fixo \"Nossa cozinha compartilha utensílios e superfícies\".", "1"],
    ["H3 Controle e liberdade do usuário", "\"Limpar filtros\", \"Mostrar pratos ocultos\", \"Remover\" no pedido, \"Restaurar ajustes padrão\" e \"Voltar ao cardápio\" em todas as telas.", "Nenhum encontrado.", "—"],
    ["H4 Consistência e padrões", "A barra de acessibilidade é igual em todas as telas; alertas usam ícone e texto; as 8 rotas verificadas têm título próprio, um h1 e lang=pt-BR.", "(11) \"Limpar filtros\" aparece duas vezes na tela (barra superior e painel de preferências). O elemento header só existe no cardápio.", "1"],
    ["H5 Prevenção de erros", "Prato incompleto não é publicado; excluir cardápio exige digitar o nome; o cadastro valida e-mail e senha; aviso de contato cruzado no topo do cardápio e em cada prato.", "(9) O selo verde \"Receita sem glúten e sem lactose\" pode transmitir segurança; fica sempre junto do aviso de contato cruzado.", "2"],
    ["H6 Reconhecimento em vez de memorização", "Alérgenos aparecem no cartão sem abrir o prato; ingredientes e alertas na página do prato; filtros com nomes em texto.", "Nenhum encontrado.", "—"],
    ["H7 Flexibilidade e eficiência de uso", "Toque, teclado (link \"Pular para o conteúdo\") e voz; ajustes persistem no aparelho. Medido: 17 Tab até o filtro \"Sem amendoim\" e 29 até o primeiro prato.", "(3) A 200% no celular a barra de acessibilidade ocupa a primeira tela. (6) A 320 px com texto a 200% há rolagem horizontal. (10) 29 Tab até o primeiro prato.", "3"],
    ["H8 Estética e design minimalista", "Cartões objetivos, hierarquia visual clara, uma ação principal por cartão.", "(4) No celular há barra, busca, 13 filtros e aviso longo antes do primeiro prato.", "3"],
    ["H9 Ajudar a reconhecer, diagnosticar e recuperar-se de erros", "Busca sem resultado: \"Nenhum prato encontrado. Tente buscar por outro nome ou ingrediente.\"; login errado: \"E-mail ou senha incorretos.\"; cadastro: \"Informe um e-mail válido.\"; voz sem permissão: \"Sem permissão para usar o microfone. Libere o acesso nas configurações do navegador.\"; prato inexistente: painel \"Prato não encontrado\" com botão de voltar.", "Nenhum encontrado.", "—"],
    ["H10 Ajuda e documentação", "\"O que significa cada filtro?\"; a tela de ajustes explica os limites do Libras e manda confirmar alergias com a equipe; \"Falar sobre minha alergia\"; a mensagem de \"Chamar atendimento\" agora diz que é demonstração.", "(1) A mensagem original de \"Chamar atendimento\" era enganosa (corrigido).", "4"],
], "Elaborado pela autora (2026), com base em Nielsen (1994). Sev. = severidade de 1 a 5.", [3, 6.5, 4.6, 1], "heur"))

add(("h3", "Inspeção interativa"))
add(("p", "Um roteiro em Chrome percorreu o protótipo com teclado, texto ampliado e estados de erro. O resultado completo está em evidencias/inspecao-interativa.json. Os números são medidas de um computador e de um celular simulado, não de pessoas."))
add(("table", "Quadro", "Resultados da inspeção interativa", ["Verificação", "Resultado", "Critério"], [
    ["Primeira parada do Tab", "\"Pular para o conteúdo\", visível ao receber o foco", "WCAG 2.4.1"],
    ["Tab até o filtro \"Sem amendoim\" (1280 px)", "17 paradas; a barra de espaço aplica o filtro e deixa 2 pratos visíveis", "WCAG 2.1.1"],
    ["Tab até o primeiro \"Ver detalhes\" (1280 px)", "29 paradas; Enter abre /casa-do-ipe/prato/bowl-da-horta", "WCAG 2.1.1; H7"],
    ["Foco visível", "29 paradas, todas com contorno ou sombra de foco (0 sem foco)", "WCAG 2.4.7"],
    ["Foco coberto pela barra fixa", "44 paradas em 390 px a 100% e em 320 px a 200%: nenhum elemento do projeto coberto; única exceção, o contêiner do VLibras (terceiro, altura zero)", "WCAG 2.4.11"],
    ["Reflow em 320 px com texto a 100%", "Sem rolagem horizontal (largura 320 px)", "WCAG 1.4.10"],
    ["320 px com texto a 200%", "Rolagem horizontal: 354 px no cardápio, 506 px nos ajustes, 358 px no prato, 336 px no pedido e no login. Causas: botão A+, filtros, \"Área do restaurante\" e amostras de cor", "H7; WCAG 1.4.10 (relacionado)"],
    ["Tamanho dos alvos de toque (390 px)", "39 controles; menor lado de 34 px; 38 de 39 com 44 px ou mais", "WCAG 2.5.8"],
    ["Busca sem resultado", "\"Nenhum prato encontrado. Tente buscar por outro nome ou ingrediente.\"", "H9"],
    ["Pedido vazio", "\"Seu pedido está vazio. Escolha um prato no cardápio e use \"Adicionar ao pedido\".\"", "H9"],
    ["Mensagem de \"Chamar atendimento\"", "\"Demonstração: a equipe não foi avisada. Se precisar de ajuda agora, chame um atendente no salão (Mesa 08).\"", "H1; problema 1"],
    ["Mensagem de \"Enviar pedido\"", "\"Demonstração: nenhum pedido foi enviado à equipe. Para pedir de verdade, fale com um atendente.\"", "H1; problema 5"],
    ["Títulos e idioma (8 rotas)", "Cada rota tem título próprio, um h1 e lang=pt-BR; o elemento header só aparece no cardápio e não há nav", "WCAG 2.4.2; 1.3.1"],
], "Evidências em evidencias/inspecao-interativa.json (6 dez. 2026).", [4.2, 8.2, 2.6], "inspecao"))
add(("fig", "Com texto a 200% em tela de 320 px, o botão A+ passa da borda e o botão do VLibras se sobrepõe ao interruptor de contraste", ["figuras/fig-320-200.png"], "Captura da autora (6 dez. 2026).", 6.2, "fig7"))
add(("h3", "Testes automatizados de comportamento"))
add(("p", "Os testes de comportamento foram reescritos, versionados no repositório e executados em 6 de dezembro de 2026 sobre a versão final do código. Todos passaram. Eles verificam o comportamento do sistema e não substituem avaliação de acessibilidade nem de usabilidade."))
add(("table", "Quadro", "Testes de comportamento executados", ["Conjunto", "Arquivo e comando", "Resultado", "O que cobre"], [
    ["API (49 testes)", "backend/tests/api.test.ts; npm test, dentro de backend/", "49 aprovados, 0 falhas", "Cabeçalhos de segurança e política por página; cadastro, login, sair, recuperação e bloqueio por excesso de tentativas; proteção contra requisições forjadas; permissões entre contas e cardápio de exemplo somente leitura; cálculo de alérgenos pelo servidor; rascunho obrigatório com ingrediente sem informação; fotos (formato real, tamanho, descrição obrigatória, uso só pelo dono); exclusão de conta"],
    ["Navegador (32 verificações)", "backend/tests/e2e-navegador.mjs; precisa de Chrome e puppeteer-core", "32 aprovadas, 0 falhas", "Filtros, busca, página do prato, pedido e chamada de atendimento como demonstração, ajustes persistentes, link de pular, ausência do Libras em login e área do restaurante, cadastro e área do restaurante, e nenhuma requisição levando filtros ou ajustes"],
], "Elaborado pela autora (2026). Os arquivos de teste estão no ramo entrega-final do repositório.", [2.6, 4.4, 2.6, 5.4], "testes"))
add(("h3", "Quadro geral de evidências"))
add(("table", "Quadro", "Evidências exigidas pelo guia e situação", ["Evidência", "O que comprova", "Situação"], [
    ["Avaliação heurística", "A inspeção foi feita e os problemas foram reunidos", "Feita ({ref:heur} e {ref:problemas}); um avaliador"],
    ["Relatório da ferramenta automática, antes e depois", "A acessibilidade foi verificada e melhorou", "Feito, com arquivos e data"],
    ["Inspeção interativa", "Teclado, ampliação e estados de erro foram verificados", "Feita, com arquivo de resultado"],
    ["Testes de comportamento", "O sistema se comporta como especificado", "Feitos: 49 testes de API e 32 verificações de navegador ({ref:testes})"],
    ["Telas antes e depois", "As correções foram feitas", "Texto antes e depois ({ref:antesdepois}); capturas do estado final"],
    ["TCLE assinados", "Os participantes consentiram", "Não se aplica: sem participantes"],
    ["Fichas de observação, gravações e respostas do SUS", "As sessões seguiram o protocolo e a satisfação foi medida", "Não se aplica: teste com usuários não realizado"],
    ["Registro do teste piloto", "O protocolo foi validado", "Não realizado"],
], "Elaborado pela autora (2026), conforme o Guia do Plano de Testes.", [5.6, 4.4, 5], "evtab"))

# ---- Parte 4
add(("h2", "Parte 4: resultados e plano de correções", "result"))
add(("h3", "Resultados por tarefa"))
add(("p", "Sem participantes, não há taxa de conclusão, tempo médio, erros nem pedidos de ajuda. O {ref:tarefasres} mostra o que a inspeção mediu para cada tarefa: quantas ações uma pessoa experiente precisa e o que o sistema entrega no final."))
add(("table", "Quadro", "Resultado da inspeção por tarefa", ["Tarefa", "Ações medidas", "O que o sistema entrega", "Teste com usuários"], [
    ["T1 Pratos sem amendoim", "1 toque em \"Sem amendoim\" (ou 17 Tab e barra de espaço)", "2 pratos visíveis (Bowl da horta e Risotto de camarão) e aviso de 1 prato oculto, com botão para mostrá-lo", "Não realizado"],
    ["T2 Alérgenos de um prato", "1 toque em \"Ver detalhes do prato\" (ou 29 Tab e Enter)", "Página com ingredientes, \"Contém amendoim e soja\" e \"Risco de contato cruzado\" ({ref:fig2})", "Não realizado"],
    ["T3 Texto grande e contraste", "3 toques em A+ e 1 no interruptor de contraste", "Texto a 200% e alto contraste, guardados no aparelho. A 320 px há rolagem horizontal (problema 6)", "Não realizado"],
    ["T4 Cadastrar e publicar prato", "Não medida nesta inspeção", "O cadastro foi exercitado pelos testes de API e de navegador; a pré-visualização aparece na {ref:fig6}", "Não realizado"],
    ["T5 Chamar a equipe", "1 toque em \"Chamar atendimento\"", "Mensagem \"Demonstração: a equipe não foi avisada…\"", "Não realizado"],
], "Elaborado pela autora (2026).", [3.2, 4.2, 5.6, 2], "tarefasres"))
add(("p", "**Nota SUS:** não aplicada. O SUS é um questionário de dez perguntas respondido por pessoas que usaram o sistema (Apêndice B); sem participantes, não há nota e o documento não estima nenhuma."))
add(("h3", "Problemas encontrados e correções"))
add(("p", "O {ref:problemas} reúne os problemas das três fontes (avaliação heurística, ferramenta automática e inspeção interativa), do mais grave ao menos grave, na escala de 1 (não é problema) a 5 (catástrofe). Os problemas de severidade 4 e 5 estão corrigidos. Restam seis pendentes, nenhum de severidade 4 ou 5; dois foram aceitos por estarem fora do controle da autora, e um ponto marcado pela ferramenta foi conferido à mão e não é problema."))
add(("table", "Quadro", "Problemas consolidados, severidade e situação", ["Nº", "Problema", "Fonte", "Heurística ou critério", "Sev.", "Evidência", "Correção", "Situação"], [
    ["1", "\"Chamar atendimento\" anuncia que a equipe foi chamada e que alguém virá, mas não há notificação", "Heurística", "H1, H10", "4", "state/voice.tsx (antes e depois)", "Mensagem de demonstração e orientação para chamar um atendente. Canal real pendente (RF09)", "Corrigido (mensagem); canal real pendente"],
    ["2", "Botões A- e A+ com nome acessível sem o texto visível", "axe-core (16 páginas)", "WCAG 2.5.3 (A)", "3", "axe-antes.json", "Nome \"A menos: diminuir texto\" e \"A mais: aumentar texto\"", "Corrigido"],
    ["3", "A 200% no celular, a barra de acessibilidade ocupa a primeira tela antes do cardápio", "Heurística", "H7, H8", "3", "{ref:fig2} (centro); {ref:fig7}", "Proposta: recolher a barra em um botão \"Acessibilidade\"", "Pendente"],
    ["4", "Barra, busca, 13 filtros e aviso longo antes do primeiro prato no celular", "Heurística", "H8", "3", "{ref:fig1}; tarefa T1", "Proposta: filtros recolhíveis e aviso resumido com \"ler mais\"", "Pendente"],
    ["5", "Ao \"Enviar pedido à equipe\", a mensagem começava com \"Pedido enviado à equipe\" e só depois dizia que era demonstração", "Heurística", "H1", "3", "pages/OrderPage.tsx (antes e depois)", "Botão \"Enviar pedido (demonstração)\" e mensagem \"Demonstração: nenhum pedido foi enviado à equipe\"", "Corrigido"],
    ["6", "A 320 px com texto a 200% há rolagem horizontal: o botão A+ passa da borda e o botão do VLibras cobre o interruptor de contraste", "Inspeção interativa", "H7; WCAG 1.4.10 (relacionado)", "3", "{ref:inspecao}; {ref:fig7}", "Proposta: permitir quebra de linha na barra de acessibilidade e nos filtros", "Pendente"],
    ["7", "Amostra do modo monocromático com contraste de 4,48:1", "axe-core (2 páginas)", "WCAG 1.4.3 (AA)", "2", "axe-antes.json", "Fundo #6B6B6B", "Corrigido"],
    ["8", "Região fixa de avisos e pedido fora de landmark", "axe-core (6 páginas)", "Boa prática", "2", "axe-antes.json", "role=\"region\" com nome", "Corrigido"],
    ["9", "Selo \"Receita sem glúten\" pode transmitir falsa segurança", "Heurística", "H5", "2", "{ref:fig3}", "Mantido sempre junto ao aviso de contato cruzado; observar em teste futuro", "Pendente"],
    ["10", "São 29 paradas de Tab até o primeiro prato; o link \"Pular para o conteúdo\" não pula os filtros", "Inspeção interativa", "H7; WCAG 2.4.1", "2", "{ref:inspecao}", "Proposta: link \"Pular para os pratos\"", "Pendente"],
    ["11", "\"Limpar filtros\" aparece duas vezes na tela", "Heurística", "H4", "1", "{ref:fig1}", "Manter só o do painel de preferências", "Pendente"],
    ["12", "\"Contato cruzado\" é termo técnico", "Heurística", "H2", "1", "{ref:fig1} e {ref:fig2}", "Já explicado no aviso fixo", "Aceito"],
    ["13", "Botão do VLibras fora de landmark", "axe-core (8 páginas)", "Boa prática", "1", "axe-depois.json", "Script de terceiros, fora do controle da autora", "Aceito"],
    ["14", "Contraste \"a revisar\" em 7 páginas de celular (barra fixa sobreposta ao texto)", "axe-core", "WCAG 1.4.3", "—", "axe-depois.json; medição manual de 8,37:1 e 7,45:1", "Nenhuma necessária", "Verificado, sem problema"],
], "Elaborado pela autora (2026). Sev. = severidade de 1 a 5.", [0.8, 3.4, 1.7, 1.5, 0.8, 1.8, 3, 2], "problemas"))
add(("h3", "Aspectos positivos"))
add(("p", "Segundo a avaliação e as capturas, os pontos a preservar são:"))
add(("bul", [
    "alérgenos e aviso de contato cruzado visíveis no próprio cartão do prato, sem precisar abrir a página;",
    "alertas com ícone e texto, sem depender só de cor;",
    "filtros baseados na lista oficial da ANVISA, com explicação de cada um;",
    "ajustes de texto, contraste e daltonismo guardados no aparelho;",
    "cálculo automático dos alérgenos a partir dos ingredientes, que impede o restaurante de publicar um prato incompleto;",
    "foco visível em todas as paradas de Tab medidas, link para pular ao conteúdo e alvos de toque de 34 px ou mais;",
    "mensagens de erro e de estado vazio claras e em linguagem simples;",
    "nenhuma violação de WCAG nas regras automáticas, exceto o botão do VLibras de terceiro.",
]))
add(("h3", "Reflexão do grupo"))
add(("p", "A ferramenta automática encontrou três problemas de baixa e média gravidade (nome acessível, contraste e região), mas não detectou os mais graves: duas mensagens que afirmavam um envio ou atendimento que não existe. Esses problemas só apareceram na leitura do comportamento e do texto da interface. A inspeção interativa, por sua vez, revelou algo que nem a heurística nem o axe tinham mostrado: com texto a 200% em tela de 320 px, a barra de acessibilidade corta o botão A+, ou seja, o recurso criado para ajudar atrapalha justamente em quem mais precisa dele. Cada método cobre uma parte, e nenhum informa se uma pessoa consegue de fato achar os pratos seguros com o filtro ou se entende o aviso de contato cruzado."))
add(("h3", "Limite principal: ausência do teste com usuários"))
add(("p", "O guia define o teste com usuários como a parte obrigatória e mais importante do plano. Ele não foi feito, e por isso este documento não afirma que o sistema é fácil de usar, nem que atende pessoas cegas, surdas, idosas ou com alergia. Afirma apenas o que foi verificado: conformidade automática com as regras do axe-core, comportamento do teclado e da ampliação em um navegador, e os achados de um avaliador. O protocolo da Parte 2 e o TCLE do Apêndice C permitem aplicar o teste depois."))
