# -*- coding: utf-8 -*-
"""Conteúdo do projeto final, parte A (seções 1 a 4).

Marcação inline: **negrito**, ~~itálico~~, [[texto]] = campo PENDENTE (destacado no documento).
Blocos: ("h1"|"h2"|"h3"|"h1u", texto), ("p", texto), ("bul", [itens]), ("num", [itens]),
        ("table", tipo, legenda, cabecalho, linhas, fonte, larguras), ("fig", legenda, [imagens], fonte, largura_cm), ("pb",)
"""

REPO = "https://github.com/maria-amaro/IHC-CardapioAcessivel"
SITE = "https://ihc-cardapio-acessivel.vercel.app"
TRELLO = "https://trello.com/invite/b/6ac41b10cbebef22de58fe1d/ATTI633fa7b5d2d5c3fd691d92dd96ccc4643B8E2721/projeto-ihc"
FIGMA = "https://www.figma.com/design/ZIVOfNYTfKekosmA44cS64/Prot%C3%B3tipo?t=a0esSpED2SJHKLsy-1"

A = []
add = A.append

# ---------------------------------------------------------------- 1 INTRODUÇÃO
add(("h1", "INTRODUÇÃO", "intro"))
add(("h2", "Contexto e problema"))
add(("p", "Muitos cardápios digitais e aplicativos de pedido de comida não informam, de modo claro, os ingredientes dos pratos. Para quem tem alergia ou intolerância alimentar, essa falta de informação transforma a escolha de um prato em risco. Segundo a Associação Brasileira de Alergia e Imunologia (ASBAI), cerca de 8% das crianças e 2% dos adultos no Brasil têm algum tipo de alergia alimentar. O Instituto Brasileiro de Geografia e Estatística (IBGE) aponta mais de 6,5 milhões de brasileiros com algum tipo de deficiência visual (ASBAI, s.d.; IBGE, 2021)."))
add(("p", "O benchmarking realizado pela equipe com o iFood, maior plataforma de pedidos do país, não encontrou campos padronizados de alérgenos, filtros por restrição alimentar, alto contraste, filtros para daltonismo ou ajuste de fonte (AMARO, 2026). Em um restaurante, durante a refeição, os mesmos obstáculos aparecem: texto pequeno, nomes ambíguos, filtros inacessíveis e a necessidade de chamar um atendente a cada dúvida."))
add(("p", "O **Cardápio Acessível** é uma aplicação web responsiva, aberta no navegador do celular a partir de um QR code na mesa. Sem instalar aplicativo e sem criar conta, a pessoa consulta ingredientes, alérgenos, contato cruzado e preço de cada prato, filtra o cardápio por restrições alimentares e ajusta a interface às suas necessidades (tamanho do texto, contraste, filtros para daltonismo, voz, leitor de tela e tradução para Libras). O restaurante cria uma conta, cadastra os pratos a partir de um catálogo de ingredientes e publica o cardápio em um endereço próprio."))
add(("h2", "Objetivo"))
add(("p", "Projetar, construir e avaliar um cardápio web acessível, consultado por QR code em restaurante presencial, que permita escolher pratos com autonomia e segurança, informando também os limites dos dados e sem prometer ausência de contato cruzado. O objetivo mensurável do canvas é reduzir em 3 minutos o tempo de escolha de um item para pessoas com dificuldades e zerar casos de alergia causados por falta de informação ({ref:canvas})."))
add(("h2", "Escopo e decisões de projeto"))
add(("bul", [
    "**Dentro do escopo:** consulta presencial do cardápio por QR code; filtros por alérgenos (lista da ANVISA) e dieta; recursos de acessibilidade; área do restaurante com conta, cadastro de pratos, fotos e publicação.",
    "**Fora do escopo:** pedido delivery, envio real de pedidos à cozinha, notificação real da equipe, geração de QR codes e hospedagem pública do servidor com banco de dados (detalhes na Seção {sec:matriz_sec}).",
    "**Link público:** o endereço " + SITE + " já está impresso nos QR codes dos slides e não pode mudar; por isso a hospedagem do servidor segue em aberto (Seção {sec:git_sec}).",
]))
add(("h2", "Como ler este documento e o que é evidência"))
add(("p", "O documento reúne, em um único texto, os nove itens exigidos para a entrega final. As seções seguem a ordem do enunciado. Cada afirmação sobre testes está ligada a uma evidência concreta. Onde a informação depende de material que não está neste repositório (quadro do Trello, número do grupo, eventuais ajustes pedidos nas apresentações), o texto traz um campo destacado, como [[este exemplo]], para ser completado. A autora não fará teste de usabilidade com usuários nem piloto em restaurante, e nenhum resultado desse tipo foi inventado: o guia da disciplina avisa que um plano sem evidências vale como intenção, não como teste."))
add(("table", "Quadro", "Situação de cada item da entrega", ["Item", "Seção", "Situação"], [
    ["1. Canvas e Trello", "{sec:canvas_sec}", "Canvas descrito e quadro do Trello com captura ({ref:figtrello})"],
    ["2. Levantamento de requisitos revisado", "{sec:req_sec}", "Completo, com tabela de alterações"],
    ["3. Protótipo final e mudanças", "{sec:proto_sec}", "Completo; não houve pedidos de ajuste nas apresentações do protótipo"],
    ["4. Plano de testes e resultados", "{sec:teste_sec}", "Plano e protocolo prontos; avaliação heurística, axe-core e inspeção interativa executados; teste com usuários e SUS não realizados"],
    ["5. Design ético", "{sec:etico_sec}", "Completo e transcrito na planilha oficial (arquivo .xlsx anexo)"],
    ["6. Design universal", "{sec:ud_sec}", "Completo"],
    ["7. Apresentação final", "{sec:apres_sec}", "Resumo dos slides; apresentação marcada para 07/12/2026"],
    ["8. Código no Git", "{sec:git_sec}", "Link e README; ramos entrega-final (projeto completo) e main (site publicado)"],
    ["9. Matriz de requisitos", "{sec:matriz_sec}", "Completa, com justificativa ética e caminho futuro"],
], "Elaborado pela autora (2026).", [5, 1.2, 9], "situacao"))

# ---------------------------------------------------------------- 2 CANVAS E TRELLO
add(("h1", "CANVAS DO PROJETO E ORGANIZAÇÃO NO TRELLO", "canvas_sec"))
add(("h2", "Canvas do projeto atualizado"))
add(("p", "O {ref:canvas} reproduz o canvas de gestão do projeto (\"O canvas em uma página\", entregue na Etapa 1) e acrescenta, na terceira coluna, o que mudou até a entrega final. A atualização foi escrita a partir dos documentos e do código do projeto; [[conferir se concorda com cada linha]]."))
add(("table", "Quadro", "Canvas do projeto e atualização na entrega final", ["Bloco", "Canvas da Etapa 1", "Situação na entrega final"], [
    ["Pitch", "Um cardápio que mostra informações relevantes sobre a comida de maneira acessível para pessoas com deficiência ou dificuldades tecnológicas.", "Mantido. O foco passou a ser a consulta presencial por QR code, e não o delivery."],
    ["Justificativas", "Muitos sites e aplicativos de comida não trazem ingredientes, o que dificulta saber se o prato tem alérgeno.", "Mantida e reforçada pelo benchmarking com o iFood (Seção {sec:bench_sec})."],
    ["Objetivo SMART", "Diminuir em 3 minutos o tempo de escolha de um item para pessoas com dificuldades. Zerar casos de alergia por falta de informação.", "Mantido como meta. Ainda não medido com usuários: o teste de usabilidade (Seção {sec:teste_sec}) mede o tempo por tarefa."],
    ["Benefícios", "Mais facilidade para decidir o que comer; acessível para quem precisa.", "Mantidos."],
    ["Produto", "Cardápio responsivo, fácil, intuitivo, compatível com leitor de tela, usável por idosos sem ajuda.", "Protótipo funcional com filtros ANVISA, ajustes de acessibilidade, Libras e área do restaurante (Seção {sec:proto_sec})."],
    ["Requisitos", "Responsivo; intuitivo; compatível com tecnologias assistivas; não coletar informação desnecessária; canal de feedback.", "RF01 a RF14 e RNF01 a RNF12 (Seção {sec:req_final}). Canal de feedback: não implementado; fica como trabalho futuro (Seção {sec:matriz_sec})."],
    ["Stakeholders externos", "Clientes com deficiência visual, daltonismo, baixa visão ou idosos; gerentes e proprietários; garçons e equipe.", "Mantidos. Acrescentadas pessoas surdas usuárias de Libras e pessoas com alergia ou intolerância."],
    ["Equipe", "Melissa Tami (programação); Alexis Buava (especificação e projeto); Pedro Lui; Marcelo Augusto (programação); Maria Fernanda.", "Mantida como no canvas original. Na entrega final, o trabalho foi feito por Maria Fernanda Campinho Amaro (documento, código, testes e avaliações). O protótipo no Figma foi feito por Melissa Tami."],
    ["Premissas", "Usuários têm smartphone com internet ou Wi-Fi do restaurante e navegador atualizado. Restaurantes fornecem descrições detalhadas e fotos de qualidade.", "Segunda premissa não validada com restaurantes (sem entrevistas, ver Seção {sec:req_mudou}). O cadastro foi desenhado para exigir só ingredientes de um catálogo."],
    ["Grupo de entregas", "Canvas e Trello; levantamento de requisitos; protótipo de alta fidelidade (Figma); plano de testes; apresentação final e repositório no GitHub.", "Todas entregues ou em entrega neste documento. Protótipo funcional (código) além do Figma."],
    ["Restrições", "Prazo até 04/dez. Orçamento zero (só ferramentas gratuitas ou de código aberto). Acesso limitado a grupo de teste com deficiência visual real.", "Mantidas. O prazo da entrega final passou para 06/12/2026 e a apresentação final para 07/12/2026. A restrição de orçamento e a exigência de manter o link impedem, por ora, hospedar o servidor com banco de dados (ajuste futuro)."],
    ["Riscos", "R1: difícil recrutar usuários com deficiência visual no prazo. R2: complexidade dos filtros visuais de daltonismo em tempo real.", "R1 ocorreu: não houve recrutamento; o levantamento passou a ser documental (Seção {sec:req_mudou}). R2 tratado com filtros de cor aproximados (matrizes SVG), sem validação com pessoas daltônicas."],
    ["Linha do tempo", "17/set canvas e Trello; 01/out requisitos; 22 e 29/out protótipo; 05/nov plano de teste; 19/nov design ético; 23/nov design universal; 26 e 30/nov apresentação final; 04/dez código e projeto escrito.", "A entrega final (projeto escrito e código) passou de 04/12 para 06/12/2026, e a apresentação final para 07/12/2026. Este documento consolida o conjunto."],
    ["Custos", "Ferramentas gratuitas: Figma, Trello, GitHub, VS Code, WCAG Color Contrast Checker, leitores de tela (NVDA, VoiceOver, TalkBack).", "Acrescentados, também gratuitos: React, Vite, Node, SQLite, axe-core, VLibras. Custo financeiro: zero."],
], "Canvas_Etapa_1 (2026), com atualização dos autores.", [2.2, 6.4, 6.4], "canvas"))
add(("h2", "Organização no Trello"))
add(("p", "O planejamento das tarefas foi feito em um quadro do Trello compartilhado: " + TRELLO + ". O convite exige login no Trello; a professora precisa estar no quadro para vê-lo."))
add(("p", "A {ref:figtrello} mostra o quadro \"Projeto IHC\", em captura de 15/10/2026, com cinco participantes. Ele tem quatro listas: Backlog, Em andamento, Em teste e Pronto. Cada cartão tem data de entrega, alinhada à linha do tempo do canvas: \"canva do projeto\" está em Pronto; \"Elicitação dos requisitos\" (17/10) está em Em andamento; e o Backlog guarda \"Fazer o design do projeto\" (20/10), \"Análise de casos de uso\" (24/10), \"Especificação dos requisitos\" (31/10), \"Validação da especificação\" (03/11), \"Montar Plano de Testes de Usabilidade\" (05/11) e \"Preparar Apresentação Final\" (13/11). A captura mostra o quadro no início da etapa de requisitos."))
add(("fig", "Quadro \"Projeto IHC\" no Trello, em 15/10/2026", ["figuras/fig-trello.png"], "Captura da autora (Trello, 15 out. 2026).", 15.5, "figtrello"))

# ---------------------------------------------------------------- 3 REQUISITOS
add(("h1", "LEVANTAMENTO DE REQUISITOS REVISADO", "req_sec"))
add(("h2", "O que mudou desde a primeira versão", "req_mudou"))
add(("p", "A primeira versão do planejamento (versão 1.0, de 12/10/2026) previa entrevistas semiestruturadas, observação direta e questionário com restaurantes, com 10 a 15 participantes. Diante do prazo do quadrimestre e da dificuldade de recrutar pessoas com deficiência visual (risco R1 do canvas), a versão revisada trocou a coleta de campo por pesquisa documental, benchmarking e inspeção técnica de acessibilidade. Não houve devolutiva da professora sobre esta versão do documento; as alterações decorrem dessa decisão, tomada por causa do prazo e do risco R1, e do refinamento durante a implementação. O {ref:alt} resume as alterações."))
add(("table", "Quadro", "Alterações entre a versão 1.0 e a versão revisada do levantamento de requisitos", ["Tema", "Versão 1.0 (12/10/2026)", "Versão revisada", "Motivo"], [
    ["Método de coleta", "Entrevistas, observação direta, questionário com restaurantes e oficina de cocriação.", "Pesquisa documental, benchmarking e inspeção técnica com checklist WCAG 2.2.", "Prazo e risco R1 (recrutamento)."],
    ["Participantes", "10 a 15 pessoas: alergia, deficiência visual, idosos.", "Nenhum recrutamento externo. Perfis de usuário baseados em literatura e normas, declarados como hipóteses.", "Evitar apresentar personas como validadas por pesquisa de campo."],
    ["Stakeholders", "Envolvimento por entrevista, grupo focal e questionário.", "Análise documental e técnica; participação direta tratada como validação futura.", "Mesmo motivo."],
    ["Ética e LGPD", "TCLE, dados de faixa etária e restrição alimentar, retenção até dez/2026.", "Nenhum dado pessoal coletado nesta etapa. TCLE mantido para os testes de usabilidade (Seção {sec:teste_sec}).", "Minimização de dados."],
    ["Escopo do produto", "Referência a aplicativos de delivery (iFood, Rappi, Uber Eats).", "Consulta presencial por QR code na mesa; delivery fora do escopo.", "Foco no problema central: escolher o prato com segurança."],
    ["Requisitos", "Cinco RF e cinco RNF preliminares (exemplos de rastreabilidade).", "14 RF e 12 RNF, com prioridade MoSCoW, fonte e forma de verificação ({ref:req}).", "Alinhamento ao protótipo implementado."],
    ["Cronograma", "Coleta de 21/10 a 01/11 e devolutiva aos participantes.", "Revisão do escopo, pesquisa documental, benchmarking e matriz de requisitos de 22/10 a 02/11.", "Sem coleta de campo."],
], "Planejamento e Especificação de Requisitos, versões 1.0 e revisada (2026).", [2.4, 4.8, 5, 3.2], "alt"))
add(("h2", "Objetivos e perguntas do levantamento"))
add(("p", "O levantamento identifica funcionalidades, restrições e características de acessibilidade de um cardápio digital que permita consultar ingredientes e alérgenos com autonomia. As perguntas que o orientaram foram:"))
add(("num", [
    "Que informações sobre ingredientes, alérgenos e restrições alimentares devem constar na descrição de cada prato?",
    "Que diretrizes de acessibilidade devem ser consideradas em um cardápio digital?",
    "Que barreiras de navegação e de apresentação de informação existem nas plataformas atuais?",
    "Que funcionalidades facilitam a consulta por pessoas com deficiência visual, baixa visão, daltonismo e outras necessidades?",
    "Como organizar as informações dos pratos de forma simples, padronizada e compreensível?",
    "Que funcionalidades são essenciais para a primeira versão, dados o prazo e os recursos?",
]))
add(("h2", "Stakeholders e perfis de usuário"))
add(("table", "Quadro", "Stakeholders e perfis considerados no levantamento", ["Perfil", "Tipo", "Necessidade principal", "Fonte da necessidade"], [
    ["Pessoa com alergia ou intolerância alimentar", "Direto", "Identificar ingredientes e possíveis alérgenos", "RDC nº 26/2015 (ANVISA), literatura e análise de cardápios"],
    ["Pessoa cega, usuária de leitor de tela", "Direto", "Navegar pelos pratos sem depender da visão", "WCAG 2.2 e documentação de tecnologias assistivas"],
    ["Pessoa com baixa visão", "Direto", "Ampliar texto e ter contraste adequado", "WCAG 2.2 (critérios 1.4.3 e 1.4.4)"],
    ["Pessoa com daltonismo", "Direto", "Entender informações sem depender só de cor", "WCAG 2.2 (critério 1.4.1)"],
    ["Pessoa idosa ou com baixo letramento digital", "Direto", "Interface simples e legível", "Heurísticas de Nielsen e literatura de usabilidade"],
    ["Pessoa surda usuária de Libras", "Direto", "Ler o cardápio em língua de sinais, pois o português escrito pode não ser a primeira língua", "Lei nº 10.436/2002 e Lei nº 13.146/2015"],
    ["Responsável pelo cardápio do restaurante", "Direto", "Cadastrar e atualizar pratos com poucos passos", "Análise dos dados necessários e de interfaces de gestão"],
    ["Garçons e equipe de atendimento", "Indireto", "Receber menos dúvidas repetidas sobre ingredientes", "Canvas (stakeholders externos)"],
    ["Acompanhantes e familiares", "Indireto", "Ajudar quem tem dificuldade de consulta", "Planejamento v1.0"],
], "Planejamento e Especificação de Requisitos (2026).", [4.6, 1.6, 4.6, 4.6], "stake"))
add(("p", "Esses perfis são hipóteses fundamentadas em fontes. Não são personas validadas por pesquisa de campo, e o documento não afirma o contrário."))
add(("h2", "Técnicas, fontes e rastreabilidade"))
add(("p", "O levantamento combinou quatro técnicas: pesquisa documental (legislação, normas e literatura), benchmarking, inspeção de acessibilidade com checklist baseado na WCAG 2.2 e análise de requisitos com matriz de rastreabilidade. Cada requisito está ligado a ao menos uma fonte, identificada por código: DOC para documento, BEN para benchmarking e WCAG para critério de acessibilidade."))
add(("table", "Quadro", "Fontes documentais usadas para derivar requisitos", ["Código", "Fonte", "Contribuição"], [
    ["DOC-01", "ANVISA, RDC nº 26/2015", "Lista de alérgenos de declaração obrigatória (17 alimentos mais látex natural); base dos 13 filtros e do cálculo automático de alérgenos."],
    ["DOC-02", "Lei nº 13.709/2018 (LGPD)", "Minimização de dados, segurança, direitos do titular (RNF06, RNF08, RNF11)."],
    ["DOC-03", "Lei nº 13.146/2015 (LBI) e Lei nº 10.436/2002", "Acessibilidade como dever; Libras como meio legal de comunicação."],
    ["DOC-04", "Nielsen (1994): 10 heurísticas de usabilidade", "Critérios de inspeção e requisitos de status, prevenção de erros e ajuda."],
    ["WCAG-01", "W3C, WCAG 2.2, nível AA", "Contraste, redimensionamento, teclado, nomes acessíveis, uso de cor (RNF01 a RNF05, RNF12)."],
    ["BEN-01", "Benchmarking do iFood (Amaro, 2026)", "Cards com foto e categorias; ausência de campos de alérgenos e de filtros por restrição."],
], "Elaborado pela autora (2026).", [1.8, 5.6, 7.6], "fontes"))
add(("h2", "Benchmarking: iFood", "bench_sec"))
add(("p", "O benchmarking comparou o iFood ao projeto em dez critérios (AMARO, 2026). O {ref:bench} reúne os principais. A análise registrou como pontos fortes do iFood as fotos de qualidade, a organização por categorias, os cartões visuais e a busca por texto, todos incorporados ao projeto. Como lacunas, apontou a ausência de informações padronizadas de alérgenos, de recursos de acessibilidade dedicados e de filtro por restrição alimentar, além do excesso de informação na tela."))
add(("table", "Quadro", "Comparação entre o iFood e o Cardápio Acessível", ["Critério", "iFood", "Cardápio Acessível"], [
    ["Informações de ingredientes", "Descrições genéricas, sem padrão", "Lista detalhada, escolhida de um catálogo"],
    ["Destaque de alérgenos", "Sem campo específico", "Aviso com ícone e texto no cartão e na página do prato"],
    ["Filtro por restrição alimentar", "Não disponível", "13 filtros (11 alérgenos ANVISA mais lactose e moluscos, vegano, vegetariano)"],
    ["Leitor de tela", "Básico, padrão do sistema", "Rótulos, estrutura semântica e anúncios por região viva"],
    ["Daltonismo e alto contraste", "Não possui", "Quatro modos de cor e três filtros de daltonismo"],
    ["Ajuste de fonte", "Não possui", "100%, 125%, 150% e 200%"],
    ["Simplicidade para idosos", "Moderada (muitas informações)", "Interface direta; não validada com idosos (só heurísticas de Nielsen)"],
], "Adaptado de Amaro (2026).", [4.4, 4.6, 6], "bench"))
add(("h2", "Requisitos finais, prioridade e verificação", "req_final"))
add(("p", "A priorização usou o método MoSCoW (essencial, importante, desejável, fora do escopo inicial). O {ref:req} lista os 14 requisitos funcionais e os 12 não funcionais da versão final, com a fonte e a forma de verificação. A situação de entrega de cada um está na matriz da Seção {sec:matriz_sec}."))
RF = [
    ["RF01", "Consultar o cardápio no navegador, em celular e computador", "Must", "BEN-01", "Inspeção em 390 e 1280 px"],
    ["RF02", "Buscar pratos por nome ou ingrediente", "Should", "BEN-01", "Tarefa de teste"],
    ["RF03", "Filtrar por alérgenos a evitar e preferências alimentares", "Must", "DOC-01, BEN-01", "Tarefa T1"],
    ["RF04", "Explicar o conflito com filtros e permitir ver pratos ocultos com aviso", "Must", "DOC-04 (H5, H9)", "Tarefa T1"],
    ["RF05", "Mostrar ingredientes, alérgenos, preço e contato cruzado", "Must", "DOC-01", "Tarefa T2"],
    ["RF06", "Mostrar detalhes e personalizações do prato", "Should", "BEN-01", "Inspeção"],
    ["RF07", "Montar e revisar um pedido demonstrativo", "Could", "Escopo do protótipo", "Inspeção"],
    ["RF08", "Ajustar texto, contraste, filtros de daltonismo e recursos de voz", "Must", "WCAG-01", "Tarefa T3; axe"],
    ["RF09", "Oferecer forma de chamar a equipe", "Should", "DOC-04 (H10), canvas", "Tarefa T5"],
    ["RF10", "Traduzir o texto do cardápio para Libras sem exigir ativação", "Should", "DOC-03", "Inspeção; teste com pessoas surdas pendente"],
    ["RF11", "Permitir que o restaurante crie conta e gerencie os cardápios, sem conta para o cliente", "Must", "DOC-02", "Inspeção; teste de API"],
    ["RF12", "Cadastrar pratos com ingredientes, fotos e ajustes, e escolher o que publicar", "Must", "Canvas (premissa)", "Tarefa T4"],
    ["RF13", "Calcular alérgenos e dieta pelos ingredientes e impedir a publicação de prato incompleto", "Must", "DOC-01", "Teste de API"],
    ["RF14", "Marcar pratos como esgotados", "Could", "Operação do restaurante", "Inspeção"],
    ["RNF01", "Interface responsiva", "Must", "WCAG-01 (1.4.10)", "Capturas em 390 e 1280 px"],
    ["RNF02", "Estrutura semântica, rótulos, foco visível e teclado", "Must", "WCAG-01 (1.3.1, 2.1.1, 2.4.7, 4.1.2)", "axe-core; inspeção"],
    ["RNF03", "Informação importante não depende só de cor", "Must", "WCAG-01 (1.4.1)", "Inspeção das capturas"],
    ["RNF04", "Linguagem simples e consistente", "Should", "DOC-04 (H2)", "Heurística; teste de usuários"],
    ["RNF05", "Ajustes de acessibilidade não removem conteúdo", "Must", "WCAG-01 (1.4.4)", "Inspeção a 200%"],
    ["RNF06", "Minimizar dados pessoais e deixar claro o que é demonstração", "Must", "DOC-02", "Análise de dados (Seção {sec:etico_sec})"],
    ["RNF07", "Informar que o filtro não garante ausência de contato cruzado", "Must", "DOC-01, DOC-04 (H5)", "Inspeção"],
    ["RNF08", "Só o dono edita o cardápio; exemplos são somente leitura", "Must", "DOC-02", "Teste de API"],
    ["RNF09", "Lista de alérgenos conforme a RDC 26/2015", "Must", "DOC-01", "Conferência documentada"],
    ["RNF10", "Informação ausente nunca aparece como \"sem alérgenos\"", "Must", "DOC-01", "Teste de API"],
    ["RNF11", "Scripts de terceiros fora de áreas com senha ou sessão", "Must", "DOC-02", "Teste de navegador"],
    ["RNF12", "Foto com texto alternativo obrigatório", "Must", "WCAG-01 (1.1.1)", "axe-core; regra do cadastro"],
]
add(("table", "Quadro", "Requisitos funcionais e não funcionais, com prioridade MoSCoW, fonte e verificação", ["ID", "Requisito", "MoSCoW", "Fonte", "Verificação"], RF, "Adaptado de docs/PROJETO_ESCRITO.md (2026).", [1.3, 6.2, 1.5, 3.2, 3.2], "req"))
add(("h2", "Limitações do levantamento"))
add(("p", "A principal limitação é a ausência de validação direta com o público-alvo. Os requisitos derivam de normas, literatura, benchmarking e inspeção técnica, e portanto devem ser lidos como versão inicial, sujeita a revisão com usuários. As ferramentas automáticas e o checklist de acessibilidade não comprovam conformidade integral com a WCAG nem substituem testes com pessoas com deficiência. As entrevistas de exemplo existentes no repositório (FORMULARIO_ENTREVISTA_RESPOSTAS_EXEMPLO.md) são material simulado e não foram usadas como dado de pesquisa."))

# ---------------------------------------------------------------- 4 PROTÓTIPO FINAL
add(("h1", "PROTÓTIPO FINAL", "proto_sec"))
add(("h2", "Descrição geral"))
add(("p", "O protótipo final é uma aplicação web funcional, e não apenas telas estáticas. O protótipo de alta fidelidade no Figma (" + FIGMA + "), feito por Melissa Tami, define quatro telas: cardápio no celular, detalhes do prato, ajustes de acessibilidade e cardápio no computador. A implementação reproduz essas telas e acrescenta a área do restaurante. Um vídeo de demonstração acompanha a entrega (Projeto_CardápioAcessível.mp4)."))
add(("p", "O **frontend** usa React, TypeScript e Vite. O **backend** usa Node 22, Express 5 e SQLite (módulo node:sqlite). Cada restaurante tem um endereço próprio (por exemplo, /casa-do-ipe para o cliente e /casa-do-ipe/editar para o restaurante). O cardápio de exemplo, Casa do Ipê, usa dados fictícios."))
add(("h2", "Telas do protótipo"))
add(("fig", "Cardápio em celular (390 px): lista de pratos, filtro \"Sem amendoim\" aplicado e página do prato", ["figuras/fig-celular-1.png"], "Captura da autora (6 dez. 2026).", 15.5, "fig1"))
add(("p", "A {ref:fig1} mostra o fluxo principal. À esquerda, a lista de pratos traz, em cada cartão, os alérgenos e o aviso de contato cruzado. No centro, o filtro \"Sem amendoim\" oculta os pratos incompatíveis e informa a quantidade de pratos ocultos, com a opção de mostrá-los. À direita, a página do prato apresenta ingredientes e, em seguida, as informações de alérgenos."))
add(("fig", "Alérgenos do prato, texto a 200% e modo de alto contraste escuro", ["figuras/fig-celular-2.png"], "Captura da autora (6 dez. 2026).", 15.5, "fig2"))
add(("fig", "Cardápio da Casa do Ipê em computador (1280 px)", ["figuras/fig-desktop-cardapio.png"], "Captura da autora (6 dez. 2026).", 15, "fig3"))
add(("fig", "Tela de ajustes de acessibilidade em celular", ["figuras/fig-ajustes.png"], "Captura da autora (6 dez. 2026).", 6.5, "fig4"))
add(("fig", "Área do restaurante: perfil, link do cardápio, lista de pratos e dados", ["figuras/fig-area-restaurante.png"], "Captura da autora (6 dez. 2026), com conta de teste.", 13, "fig5"))
add(("fig", "Cadastro de um novo prato, com pré-visualização do cartão como o cliente verá", ["figuras/fig-novo-prato.png"], "Captura da autora (6 dez. 2026).", 15, "fig6"))
add(("h2", "Mudanças desde o protótipo apresentado", "mud_sec"))
add(("p", "O {ref:mud} compara o protótipo do Figma, apresentado em 22 e 29 de outubro, com a versão final. As mudanças da primeira parte vêm da análise do Figma registrada no repositório (docs/ANALISE_FIGMA_HEURISTICA.md). As mudanças da segunda parte resultam da rodada de avaliação descrita na Seção {sec:teste_sec}."))
add(("table", "Quadro", "Mudanças do protótipo apresentado até a versão final", ["Mudança", "Antes (Figma)", "Depois (versão final)", "Origem"], [
    ["Filtros de alérgenos", "8 filtros; \"frutos do mar\" agrupava crustáceos e moluscos", "13 filtros pela RDC 26/2015: 11 alérgenos, vegano e vegetariano; crustáceos e moluscos separados", "Conferência com a ANVISA"],
    ["Área do restaurante", "Não prevista", "Conta, cadastro de pratos com catálogo, pré-visualização, rascunho, publicação, importação de planilha", "Premissa do canvas (restaurantes fornecem os dados)"],
    ["Cálculo de alérgenos", "Texto digitado", "Calculado pelos ingredientes; prato incompleto não é publicado", "RNF10 e RF13"],
    ["Fotos", "Imagens de exemplo", "Foto enviada pelo restaurante, com descrição obrigatória", "RNF12"],
    ["Libras", "Não prevista", "Botão do VLibras sempre visível nas páginas do cliente", "Inclusão de pessoas surdas"],
    ["Categorias e esgotado", "Lista única", "Pratos agrupados por categoria; indicação de prato esgotado", "RF14"],
    ["Pedido", "Acesso ao pedido", "Tela completa de pedido demonstrativo", "RF07"],
    ["Rótulo dos botões A- e A+", "Nome acessível \"Diminuir texto\" e \"Aumentar texto\"", "\"A menos: diminuir texto\" e \"A mais: aumentar texto\" (nome contém o texto visível)", "axe-core, WCAG 2.5.3 (Seção {sec:teste_sec})"],
    ["Amostra do modo monocromático", "Fundo #777777, contraste 4,48:1", "Fundo #6B6B6B, contraste acima de 4,5:1", "axe-core, WCAG 1.4.3"],
    ["Região de avisos e pedido", "Barra fixa sem landmark", "Região nomeada \"Avisos e pedido\"", "axe-core, boa prática \"region\""],
    ["Botão \"Chamar atendimento\"", "Mensagem \"Chamamos nossa equipe. Alguém virá até a Mesa 08.\"", "\"Demonstração: a equipe não foi avisada. Se precisar de ajuda agora, chame um atendente no salão (Mesa 08).\"", "Inspeção heurística H1/H10 (Seção {sec:teste_sec})"],
    ["Confirmação do pedido", "\"Pedido enviado à equipe. Esta é uma demonstração: nenhum dado foi enviado.\"", "\"Demonstração: nenhum pedido foi enviado à equipe. Para pedir de verdade, fale com um atendente.\" Botão \"Enviar pedido (demonstração)\"", "Inspeção heurística H1 (Seção {sec:teste_sec})"],
    ["Ajustes pedidos nas apresentações", "—", "Não houve pedidos de ajuste nas apresentações do protótipo (22 e 29/10)", "—"],
], "Elaborado pela autora (2026).", [3.2, 3.8, 5.6, 2.8], "mud"))
add(("h2", "Limites do protótipo"))
add(("p", "O pedido é demonstrativo e não chega à cozinha. O botão \"Chamar atendimento\" apenas anuncia uma mensagem local. A tradução para Libras é automática e pode errar. O protótipo não gera QR codes e o servidor não está publicado. O endereço " + SITE + " serve a versão só de frontend (sem contas de restaurante), à qual foi acrescentado o botão de Libras. Os limites estão repetidos na interface e nos documentos do repositório."))
