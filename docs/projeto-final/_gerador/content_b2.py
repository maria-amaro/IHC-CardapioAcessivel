# -*- coding: utf-8 -*-
"""Conteúdo do projeto final, parte B2 (seções 6 a 11, referências e apêndices) e dados da planilha de design ético."""
from content_a import REPO, SITE

B2 = []
add = B2.append

# ============================================================ DADOS DA PLANILHA DE DESIGN ÉTICO
ETH = {}
ETH["mapa"] = [
    # usuário, tipo, pode ficar de fora?, valores em jogo, como o grupo vai ouvir
    ("Pessoa com alergia ou intolerância alimentar", "Direto", False, "Saúde e segurança, autonomia, confiança na informação", "Teste com usuários planejado e não realizado; hoje, RDC 26/2015 e benchmarking. Próximo passo: associações de alérgicos"),
    ("Pessoa cega ou com baixa visão, usuária de leitor de tela ou ampliação", "Direto", False, "Autonomia, independência, privacidade (não depender de outra pessoa para ler o cardápio)", "Testes com leitor de tela e ampliação (pendente); WCAG 2.2"),
    ("Pessoa com daltonismo", "Direto", False, "Autonomia, legibilidade, não ser identificada só por cor", "Modos de cor e filtros; teste com pessoas daltônicas (pendente)"),
    ("Pessoa idosa ou com baixo letramento digital", "Direto", False, "Dignidade, simplicidade, autonomia", "Testes de usabilidade; tarefa T3 de ajuste de texto"),
    ("Pessoa surda usuária de Libras", "Direto", False, "Inclusão linguística, compreensão, não ser tratada como leitora de português", "Validação com a comunidade surda (não feita); a tradução do VLibras é automática"),
    ("Responsável pelo cardápio do restaurante", "Direto", False, "Responsabilidade pela informação, carga de trabalho, controle dos próprios dados", "Questionário previsto na versão 1.0, não realizado; tarefa T4 do plano de testes"),
    ("Garçons e equipe de atendimento", "Indireto", False, "Segurança no trabalho, responsabilização por erro do cardápio, carga de perguntas", "Observação prevista, não realizada; ouvir um profissional na validação futura"),
    ("Acompanhantes e familiares", "Indireto", True, "Cuidado e tranquilidade", "Pelo uso do próprio cliente; sem coleta específica"),
    ("Pessoa com alergia sem celular ou internet no restaurante", "Indireto", False, "Equidade: não ficar sem informação quando o cardápio em papel deixar de existir", "Manter o cardápio em papel ou o atendimento da equipe como alternativa. Condição para qualquer piloto: o QR code nunca substitui o cardápio impresso nem a conversa com a equipe; sem isso, quem não tem celular, internet ou bateria ficaria sem informação sobre alérgenos"),
]
ETH["diretrizes"] = [
    ("D1", False, "Ele fortalece a autonomia de quem consulta e deixa o restaurante dono dos seus dados. Não cria dependência de plataforma: o código é aberto e o cardápio pode ser exportado."),
    ("D2", True, "Prioritária. Hoje a voz dos afetados vem só de normas, literatura e benchmarking, porque o teste com usuários não foi realizado. Falta ouvir diretamente pessoas cegas, surdas e com alergia grave. O plano e o protocolo de testes deixam essa lacuna pronta para ser tratada."),
    ("D3", True, "Prioritária. O dano principal, mesmo com boa intenção, é a falsa segurança: o filtro pode ser lido como garantia. Por isso o aviso de contato cruzado é fixo, informação ausente nunca vira \"sem alérgenos\" e a mensagem de \"Chamar atendimento\" foi corrigida."),
    ("D4", False, "Há roteiro de próximos passos (pilotos, testes com leitor de tela e pessoas surdas, provedor de identidade) e o repositório registra o que foi decidido e por quê."),
    ("D5", False, "O grupo só facilita: a decisão sobre o conteúdo do cardápio é do restaurante. Quanto às decisões de design, falta devolver os resultados aos participantes."),
    ("D6", False, "O saber das pessoas entra por meio dos testes de usabilidade e do SUS, registrados com código P1, P2. Ainda não há entrevistas próprias."),
    ("D7", False, "Fica o código aberto no GitHub, a documentação (alérgenos, contas, Libras) e este documento, que podem ser reutilizados."),
    ("D8", True, "Prioritária. O restaurante controla o cardápio: só o dono edita, exporta em JSON e CSV e pode excluir a conta, o que apaga e-mail, pratos e fotos. A manutenção do servidor depende de hospedagem que ainda não foi resolvida."),
    ("D9", True, "Prioritária. O sistema não coleta dados do cliente, não tem anúncios nem rastreadores próprios e não usa a atenção das pessoas. O único dado pessoal próprio é o e-mail do restaurante. Há uma exposição a terceiros (VLibras) descrita na Parte 6."),
    ("D10", False, "O que já funciona hoje é perguntar à equipe e ler o cardápio impresso. O sistema mantém o contato com a equipe como etapa final de confirmação."),
]
ETH["acoes"] = [
    ("D2", "Incluir no plano de testes participantes do público-alvo, com TCLE e anonimização (P1, P2). Declarar os perfis de usuário como hipóteses até a validação.", "Testes com usuários", "Plano de testes (Seção 5) e TCLE (Apêndice C)"),
    ("D2", "Registrar que não houve entrevistas e não usar personas nem respostas simuladas como dado de pesquisa.", "Levantamento de requisitos", "Seção 3.1 e 3.3; aviso em PROJETO_ESCRITO.md"),
    ("D3", "Exibir aviso de contato cruzado em todo cartão e página de prato; o filtro informa que não garante ausência de contato cruzado; informação ausente nunca vira \"sem alérgenos\"; prato incompleto não é publicado.", "Protótipo", "RNF07, RNF10 e RF13; {ref:fig1} e {ref:fig2}"),
    ("D3", "Corrigir a mensagem de \"Chamar atendimento\", que prometia um atendimento inexistente.", "Testes com usuários", "Problema 1 do Quadro de problemas; código antes e depois"),
    ("D8", "Dar ao restaurante o controle dos dados: só o dono edita, exportação em JSON e CSV, exclusão de conta que apaga tudo e código aberto.", "Protótipo", "docs/CONTAS_E_SEGURANCA.md; Seção 9"),
    ("D9", "Não coletar dados do cliente, sem rastreadores nem anúncios; preferências alimentares ficam só na memória do navegador.", "Protótipo", "RNF06 e Seção 6.7"),
    ("D9", "Analisar padrões enganosos (dark patterns) e registrar o resultado, inclusive os pontos fracos.", "Apresentação final", "Seção 6.8"),
]
ETH["cenario"] = {
    51: "Garçom ou garçonete de um restaurante que adotou o cardápio (usuário indireto da Parte 1).",
    52: "Recebe menos perguntas repetitivas sobre ingredientes e dedica o tempo às dúvidas de quem tem alergia grave. O cardápio é revisado com a cozinha e a equipe confia nas informações.",
    53: "O restaurante troca um ingrediente e esquece de atualizar o cardápio. Um cliente com alergia confia no filtro, tem uma reação, e a pessoa que o atendeu é responsabilizada ou perde o emprego, embora não tenha editado o cardápio.",
    54: "Ajudam a declaração de responsabilidade na publicação, o cálculo automático por ingredientes, o aviso fixo de contato cruzado e o texto \"confirme com a equipe\". Falta uma data de última revisão visível no cardápio e um lembrete periódico para o restaurante revisar os pratos; sem isso, o cenário ruim ainda é possível.",
}
ETH["tensoes"] = {
    58: "(1) Autonomia e praticidade contra segurança: o filtro dá agilidade, mas pode passar a sensação de garantia. Decisão: nunca usar a palavra \"seguro\", manter o aviso de contato cruzado sempre visível e mandar confirmar com a equipe. (2) Inclusão contra privacidade: o botão do VLibras sempre visível expõe o IP e o texto selecionado a serviços do governo e a uma CDN. Decisão: manter visível, porque pessoas surdas não encontrariam um interruptor escondido, carregar só nas páginas do cliente e descrever a exposição. (3) Simplicidade contra confiabilidade no cadastro: o restaurante escolhe ingredientes de um catálogo e o sistema calcula os alérgenos, em vez de digitá-los. (4) Minimização de dados contra recuperação de conta: sem e-mail de recuperação, a conta usa um código mostrado uma vez; se for perdido, a conta não se recupera.",
    59: "Testar com pessoas cegas, surdas, idosas e com alergia grave, com protocolo ético completo. Hospedar o serviço com HTTPS e banco persistente. Usar provedor de identidade gerenciado com verificação de e-mail. Escrever política de privacidade e tela de consentimento para o VLibras. Validar a lista de alérgenos e os cardápios com nutricionista e com o restaurante. Implementar notificação real da equipe, envio de pedidos e geração de QR codes. Fazer piloto em restaurante real.",
}
ETH["dados"] = [
    # dado, para que serve, por que necessário, base legal (lista), sensível?, tempo
    ("E-mail do restaurante (conta)", "Identificar a conta e permitir o login", "Sem ele não há conta nem edição do cardápio", "Execução de contrato", False, "Até a exclusão da conta (feita pelo próprio usuário)"),
    ("Hash da senha (scrypt)", "Autenticar o dono da conta", "Sem ele o login não funciona", "Execução de contrato", False, "Até a exclusão da conta"),
    ("Token de sessão (guardado como hash)", "Manter o restaurante logado", "Sem ele seria preciso digitar a senha a cada ação", "Execução de contrato", False, "7 dias sem uso, no máximo 30 dias"),
    ("Endereço IP (limite de tentativas de login)", "Frear tentativas em massa de senha", "Sem ele não há proteção contra ataque de força bruta", "Legítimo interesse", False, "Só na memória do processo; some quando o servidor reinicia"),
    ("Fotos de pratos enviadas pelo restaurante", "Mostrar o prato ao cliente", "Sem elas o cardápio fica sem imagem (opcional)", "Execução de contrato", False, "Até o restaurante apagar a foto, o prato ou a conta; metadados (como GPS) são removidos no envio"),
    ("Preferências alimentares do cliente (por exemplo, \"sem amendoim\")", "Filtrar o cardápio", "Sem elas não há filtro", "Tutela da saúde", True, "Não chegam ao servidor: ficam na memória do navegador até fechar ou recarregar a página"),
    ("Ajustes de acessibilidade do cliente", "Lembrar texto, contraste e voz", "Sem eles a pessoa reajusta a cada visita", "Consentimento", True, "No navegador do cliente (localStorage), até a pessoa restaurar os ajustes ou limpar os dados"),
    ("IP, navegador e texto selecionado enviados ao VLibras e à CDN", "Traduzir o texto para Libras", "Sem isso o botão de Libras não funciona", "Outra (explicar)", False, "Controlado por terceiros (governo federal e CDN); o projeto não guarda. Falta aviso de consentimento"),
    ("Áudio da busca por voz", "Buscar e navegar falando", "Sem ele não há comando por voz (recurso opcional)", "Consentimento", False, "Processado pelo serviço de reconhecimento de voz do navegador; o projeto não grava"),
    ("Dados dos participantes dos testes (faixa etária, anotações, gravação de tela; códigos P1, P2)", "Avaliar a usabilidade", "Sem eles o teste não gera evidência", "Consentimento", False, "Até o fim da disciplina, depois apagados; TCLE assinado"),
]
ETH["checklist"] = [
    ("Em parte", "Há avisos pontuais (rodapé de Libras com \"Saiba mais\") e documentação em docs/CONTAS_E_SEGURANCA.md e LIBRAS.md. Falta uma tela de política de privacidade em linguagem simples."),
    ("Não", "Não há tela de consentimento. A conta se apoia em execução de contrato e o VLibras carrega sem pedir consentimento: lacuna a corrigir antes de uso real."),
    ("Em parte", "Excluir a conta (área do restaurante) apaga os dados. Para o VLibras não há como retirar."),
    ("Em parte", "A área do restaurante mostra o e-mail logado e permite exportar o cardápio em JSON. Não há tela com todos os dados da conta."),
    ("Em parte", "O restaurante edita perfil e pratos. A troca de e-mail não está implementada."),
    ("Sim", "Área do restaurante, \"Excluir conta\": apaga e-mail, cardápios, pratos e fotos."),
    ("Em parte", "docs/LIBRAS.md informa a exposição ao VLibras e à CDN; a interface só tem o link \"Saiba mais\"."),
    ("Não", "Não há texto sobre o que acontece se a pessoa não consentir."),
    ("Em parte", "Sessões expiram em 7 dias sem uso e 30 dias no máximo. Não há prazo para apagar contas inativas."),
    ("Em parte", "Senha com scrypt, cookie HttpOnly e SameSite=Strict, proteção contra CSRF, limite de tentativas e política de segurança de conteúdo. HTTPS depende da hospedagem, que ainda não existe."),
    ("Não", "Não há plano de resposta a incidente nem aviso à ANPD."),
    ("Não se aplica", "O sistema não coleta dados de crianças; o cliente não fornece dados."),
]

# ============================================================ 6 DESIGN ÉTICO
add(("h1", "DESIGN ÉTICO", "etico_sec"))
add(("h2", "Método e base"))
add(("p", "A análise usou obrigatoriamente a planilha \"Proposta de Desenho Ético do Projeto\", que se apoia nas dez diretrizes da Design Justice Network (D1 a D10), no Value Sensitive Design e na Lei Geral de Proteção de Dados (DESIGN JUSTICE NETWORK, 2018; FRIEDMAN; HENDRY, 2019; BRASIL, 2018). As seis partes da planilha estão respondidas nas seções 6.2 a 6.7 e na planilha preenchida, entregue junto com este documento (arquivo Proposta_de_Desenho_Etico_Cardapio_Acessivel.xlsx). As respostas partem de fatos do protótipo e do código."))
add(("h2", "Mapa de usuários (Parte 1)"))
add(("table", "Quadro", "Mapa de usuários diretos e indiretos", ["Usuário", "Tipo", "Pode ficar de fora?", "Valores em jogo", "Como o grupo vai ouvir"], [[u, t, "Sim" if f else "Não", v, o] for (u, t, f, v, o) in ETH["mapa"]], "Planilha de Desenho Ético, Parte 1 (2026).", [3.8, 1.5, 1.6, 4.2, 4.4], "mapa"))
add(("h2", "Diretrizes da Design Justice Network (Parte 2)"))
DJN = {
    "D1": ("Usar o design para fortalecer comunidades, não para explorá-las", "O sistema deixa a comunidade mais forte ou só mais dependente?"),
    "D2": ("Dar centralidade à voz de quem é diretamente impactado", "Quem é afetado e como essas pessoas serão ouvidas?"),
    "D3": ("Priorizar o impacto na comunidade acima da intenção de quem projeta", "Que dano o sistema pode causar mesmo com boa intenção?"),
    "D4": ("Tratar a mudança como processo contínuo, responsável, acessível e colaborativo", "Como o sistema continua sendo ajustado depois de entregue?"),
    "D5": ("Ver quem projeta como facilitador, não como especialista", "Em que momentos o grupo só facilita e a comunidade decide?"),
    "D6": ("Reconhecer que todos são especialistas na própria experiência", "Que saber das pessoas o grupo vai usar e como vai registrar?"),
    "D7": ("Compartilhar conhecimento e ferramentas de design com a comunidade", "O que fica para a comunidade quando o projeto acaba?"),
    "D8": ("Buscar resultados sustentáveis e controlados pela comunidade", "Quem mantém e controla o sistema e os dados depois?"),
    "D9": ("Buscar soluções não exploradoras, que reconectem as pessoas", "O sistema explora atenção, dados ou trabalho de alguém?"),
    "D10": ("Olhar primeiro para o que já funciona na comunidade", "O que já resolve parte do problema hoje e deve ser preservado?"),
}
add(("table", "Quadro", "Diretrizes D1 a D10, com as quatro prioritárias e a resposta do grupo", ["Diretriz", "Pergunta", "Prioritária", "Resposta do grupo"], [[i + ". " + DJN[i][0], DJN[i][1], "Sim" if p else "", r] for (i, p, r) in ETH["diretrizes"]], "Planilha de Desenho Ético, Parte 2 (2026).", [4, 3.2, 1.5, 6.3], "djn"))
add(("h2", "Ações éticas do projeto (Parte 3)"))
add(("table", "Quadro", "Ações éticas ligadas às diretrizes prioritárias", ["Diretriz", "O que vamos fazer", "Etapa", "Como vamos mostrar que fizemos"], [[a, b, c, d] for (a, b, c, d) in ETH["acoes"]], "Planilha de Desenho Ético, Parte 3 (2026).", [1.5, 6.6, 2.4, 4.5], "acoes"))
add(("h2", "E daqui a cinco anos? (Parte 4)"))
add(("table", "Quadro", "Cenário de cinco anos para um usuário indireto", ["Campo", "Resposta"], [
    ["Quem é essa pessoa?", ETH["cenario"][51]],
    ["Se tudo der certo, como está a vida dela?", ETH["cenario"][52]],
    ["Se algo der errado, o que aconteceu com ela?", ETH["cenario"][53]],
    ["Qual ação ética evita o cenário ruim?", ETH["cenario"][54]],
], "Planilha de Desenho Ético, Parte 4 (2026).", [4.5, 10.5], "cenario"))
add(("h2", "Tensões e limites (Parte 5)"))
add(("p", "**Onde valores se chocam e o que o grupo decidiu.** " + ETH["tensoes"][58]))
add(("p", "**O que não foi possível fazer na disciplina e seria feito em um projeto real.** " + ETH["tensoes"][59]))
add(("h2", "Dados pessoais e LGPD (Parte 6)", "lgpd"))
add(("p", "O sistema coleta pouco. Do cliente, nenhum dado vai ao servidor. Do restaurante, o servidor guarda o e-mail e o hash da senha. O {ref:dados} lista cada dado, a finalidade, a necessidade, a base legal do art. 7º da LGPD, se é sensível e por quanto tempo fica guardado."))
add(("table", "Quadro", "Dados pessoais tratados pelo sistema", ["Dado", "Para que serve", "Por que é necessário", "Base legal (art. 7º)", "Sensível?", "Por quanto tempo"], [[a, b, c, d, "Sim" if e else "Não", f] for (a, b, c, d, e, f) in ETH["dados"]], "Planilha de Desenho Ético, Parte 6 (2026).", [3, 2.4, 2.6, 2.1, 1.3, 3.6], "dados"))
add(("p", "As preferências alimentares (por exemplo, \"sem amendoim\") podem revelar condição de saúde. Por isso o projeto as mantém apenas na memória do navegador. Os ajustes de acessibilidade, que podem indicar deficiência, ficam apenas no aparelho. Os dados dos participantes dos testes seguem o TCLE e são anonimizados."))
add(("table", "Quadro", "Checklist da LGPD aplicado ao projeto", ["O que a LGPD pede", "Artigo", "Está no projeto?", "Onde aparece ou lacuna"], [
    ["Aviso de privacidade em linguagem simples", "Art. 9º", ETH["checklist"][0][0], ETH["checklist"][0][1]],
    ["Pedido de consentimento separado, por finalidade, sem caixa marcada", "Art. 8º, §§ 1º e 4º", ETH["checklist"][1][0], ETH["checklist"][1][1]],
    ["Caminho para retirar o consentimento", "Art. 8º, § 5º", ETH["checklist"][2][0], ETH["checklist"][2][1]],
    ["Tela onde o usuário vê os dados que o sistema guarda", "Art. 18, I e II", ETH["checklist"][3][0], ETH["checklist"][3][1]],
    ["Opção de corrigir os próprios dados", "Art. 18, III", ETH["checklist"][4][0], ETH["checklist"][4][1]],
    ["Opção de pedir a exclusão dos dados", "Art. 18, VI", ETH["checklist"][5][0], ETH["checklist"][5][1]],
    ["Aviso de com quem os dados são compartilhados", "Art. 18, VII", ETH["checklist"][6][0], ETH["checklist"][6][1]],
    ["Aviso do que acontece se a pessoa não consentir", "Art. 18, VIII", ETH["checklist"][7][0], ETH["checklist"][7][1]],
    ["Prazo para apagar os dados quando não forem mais necessários", "Arts. 15 e 16", ETH["checklist"][8][0], ETH["checklist"][8][1]],
    ["Medidas de segurança (login, perfis de acesso, criptografia)", "Art. 46", ETH["checklist"][9][0], ETH["checklist"][9][1]],
    ["Plano para avisar usuários e ANPD em caso de vazamento", "Art. 48", ETH["checklist"][10][0], ETH["checklist"][10][1]],
    ["Se houver crianças: consentimento de um responsável", "Art. 14, § 1º", ETH["checklist"][11][0], ETH["checklist"][11][1]],
], "Planilha de Desenho Ético, checklist LGPD (2026).", [4.8, 2, 1.8, 6.4], "lgpdcheck"))
add(("h2", "Padrões enganosos (dark patterns)", "dark"))
add(("p", "Padrões enganosos são recursos de interface que levam a pessoa a agir contra seu interesse (BRIGNULL, 2023; GRAY et al., 2018). O {ref:dark} confronta o protótipo com os principais tipos."))
add(("table", "Quadro", "Análise de padrões enganosos no protótipo", ["Padrão", "Existe no protótipo?", "Evidência e comentário"], [
    ["Falso retorno de status (a interface afirma algo que não ocorreu)", "Existia e foi corrigido (2 casos)", "\"Chamamos nossa equipe. Alguém virá\" sem notificação real. Corrigido para \"Demonstração: a equipe não foi avisada\". A confirmação do pedido começava com \"Pedido enviado à equipe\" e só depois avisava que era demonstração; também foi corrigida."],
    ["Falsa segurança", "Risco mitigado", "O selo \"Receita sem glúten\" e o filtro podem parecer garantia; o aviso de contato cruzado fica junto, e nenhum texto diz \"seguro\"."],
    ["Confirmshaming (culpar quem recusa)", "Não", "Não há recusas com texto culpabilizante."],
    ["Pegadinhas de privacidade (privacy zuckering)", "Parcial", "O botão do VLibras carrega sem consentimento e expõe IP a terceiros (Parte 6). Lacuna registrada."],
    ["Armadilha de cancelamento (roach motel)", "Não", "Exclusão de conta disponível na área do restaurante, com confirmação por senha."],
    ["Item escondido no carrinho, custo oculto", "Não", "Não há cobrança nem pagamento; o pedido é demonstrativo."],
    ["Urgência ou escassez falsa", "Não", "\"Esgotado\" é marcado pelo restaurante, sem contador ou temporizador."],
    ["Anúncios disfarçados, rastreadores", "Não", "Sem anúncios, sem análise de uso e sem rastreadores próprios."],
    ["Pré-seleção que favorece o serviço", "Não", "Filtros começam desmarcados; os ajustes iniciam no padrão do aparelho."],
    ["Insistência (nagging)", "Não", "Sem pop-ups ou lembretes; a única mensagem temporária é o aviso de ação do usuário."],
], "Elaborado pela autora (2026), a partir de Brignull (2023).", [4.8, 2.6, 7.6], "dark"))
add(("h2", "Transparência"))
add(("p", "O protótipo declara seus limites onde a pessoa os encontra: o pedido diz que é demonstração; o aviso de contato cruzado aparece no topo do cardápio e em cada prato; a tela de ajustes avisa que a tradução para Libras é automática e pode errar e manda confirmar alergias com a equipe; os filtros explicam o que fazem e o que não garantem. O repositório documenta a origem da lista de alérgenos (RDC 26/2015), as regras de conta e segurança e o que não foi testado."))

# ============================================================ 7 DESIGN UNIVERSAL
add(("h1", "DESIGN UNIVERSAL", "ud_sec"))
add(("h2", "Diretrizes adotadas"))
add(("p", "O projeto adota três conjuntos de diretrizes: os sete princípios do Design Universal (CONNELL et al., 1997); as Diretrizes de Acessibilidade para Conteúdo Web (WCAG) 2.2, nível AA, como meta (W3C, 2023); e as dez heurísticas de Nielsen (1994). A Lei Brasileira de Inclusão (BRASIL, 2015) e a Lei nº 10.436/2002 (BRASIL, 2002) fundamentam a obrigação de acessibilidade e o uso da Libras."))
add(("h2", "Princípios do Design Universal e como foram aplicados"))
add(("table", "Quadro", "Aplicação dos sete princípios do Design Universal", ["Princípio", "Como foi aplicado", "Evidência", "Limite"], [
    ["1. Uso equitativo", "Mesma página para todos, sem versão separada para pessoas com deficiência; ajustes disponíveis a todos; cliente não precisa de conta.", "{ref:fig1} a {ref:fig4}", "Libras depende de serviço de terceiros."],
    ["2. Flexibilidade no uso", "Toque, teclado e voz; texto de 100% a 200%; quatro modos de cor; três filtros de daltonismo; leitura em voz alta.", "{ref:fig2}; tela de ajustes", "Voz depende do navegador."],
    ["3. Uso simples e intuitivo", "Linguagem direta, cartões com a mesma estrutura, alertas com ícone e texto, passos curtos de cadastro.", "{ref:fig1}; Seção 5", "Ainda não validado com idosos."],
    ["4. Informação perceptível", "Alérgenos no cartão, hierarquia visual, informação nunca só por cor, texto alternativo obrigatório nas fotos, tradução em Libras.", "{ref:fig1} e {ref:fig2}; RNF03, RNF12", "Tradução automática pode errar."],
    ["5. Tolerância ao erro", "Filtros reversíveis, pratos ocultos podem ser exibidos, prato incompleto não publica, exclusão exige confirmação.", "RF04 e RF13", "Busca sem resultado e falha de voz não inspecionadas."],
    ["6. Baixo esforço físico", "Botões grandes, alvos de toque amplos, voz como alternativa, barra de pedido fixa no celular.", "{ref:fig1} e {ref:fig2}", "Barra de acessibilidade longa a 200% (problema 3)."],
    ["7. Tamanho e espaço para aproximação e uso", "Layout que se reorganiza a 390 px e a 1280 px, sem rolagem horizontal, com texto ampliado.", "{ref:fig1}, {ref:fig2} e {ref:fig3}", "Verificado em duas larguras."],
], "Elaborado pela autora (2026), a partir de Connell et al. (1997).", [3, 6, 2.8, 3.2], "ud7"))
add(("h2", "WCAG 2.2: situação dos critérios principais"))
add(("p", "A coluna de situação diferencia o que foi verificado de fato do que depende de teste com tecnologia assistiva. O documento não declara conformidade integral com a WCAG."))
add(("table", "Quadro", "Critérios da WCAG 2.2 e como foram verificados", ["Critério", "Como o protótipo atende", "Situação"], [
    ["1.1.1 Conteúdo não textual", "Descrição obrigatória nas fotos; ícones decorativos ocultos de leitores de tela", "axe-core sem violações; regra de cadastro"],
    ["1.3.1 Informação e relações", "Cabeçalhos, listas, regiões nomeadas, rótulos em campos", "axe-core sem violações do projeto; leitor de tela real pendente"],
    ["1.4.1 Uso de cor", "Alertas com ícone e texto", "Inspeção das capturas"],
    ["1.4.3 Contraste mínimo", "Quatro modos de cor, dois de alto contraste", "axe-core sem violações; \"a revisar\" conferido à mão (8,37:1 e 7,45:1)"],
    ["1.4.4 Redimensionar texto", "Texto de 100% a 200% sem perder conteúdo", "Inspeção ({ref:fig2}); problema 3 pendente"],
    ["1.4.10 Refluxo", "Layout de uma coluna em 390 px", "Inspeção das capturas"],
    ["2.1.1 Teclado e 2.4.7 Foco visível", "Elementos nativos, foco com estilo próprio e exemplo na tela de ajustes", "Inspeção interativa: 17 Tab até o filtro e foco visível em todas as paradas medidas"],
    ["2.5.3 Rótulo no nome", "Nome acessível contém o texto visível dos botões A- e A+", "Corrigido; axe-core sem violações"],
    ["2.5.8 Tamanho do alvo", "Botões grandes", "Inspeção das capturas"],
    ["3.3.1 e 3.3.2 Erros e rótulos", "Campos com rótulo, dica e mensagem de erro em texto", "axe-core sem violações; teste de uso pendente"],
    ["4.1.2 Nome, função e valor", "Controles nativos e nomes acessíveis", "axe-core sem violações"],
    ["4.1.3 Mensagens de status", "Região viva anuncia filtros, pedido e ajustes", "Por código; leitor de tela real pendente"],
], "Elaborado pela autora (2026), a partir de W3C (2023).", [3.6, 6, 5.4], "wcag"))
add(("h2", "Limites"))
add(("p", "Não houve teste com leitor de tela real (NVDA, VoiceOver ou TalkBack), nem com pessoas surdas, daltônicas ou idosas. A tradução para Libras é automática e não substitui intérprete. Os filtros de daltonismo são aproximações por matriz de cor. Esses testes devem ocorrer antes de qualquer afirmação de que o sistema atende a esses públicos."))

# ============================================================ 8 APRESENTAÇÃO FINAL
add(("h1", "APRESENTAÇÃO FINAL", "apres_sec"))
add(("p", "A apresentação final tem oito slides, nas versões Cardapio_Acessivel_Apresentacao-1.pptx e .pdf (cópia do PDF em anexos/). O {ref:slides} resume o conteúdo de cada slide."))
add(("table", "Quadro", "Slides da apresentação final", ["Slide", "Título", "Conteúdo"], [
    ["1", "Capa", "\"Escolher um prato com segurança e autonomia, para todas as pessoas\"; UFABC, Profa. Juliana Braga, 2026."],
    ["2", "O problema", "8% das crianças e 2% dos adultos com alergia alimentar (ASBAI, literatura internacional); mais de 6,5 milhões de brasileiros com deficiência visual severa (IBGE, Censo 2010); nenhum campo padronizado de alérgenos no iFood (benchmarking da equipe)."],
    ["3", "Nossa solução", "Informação clara, escolha sob medida (filtros) e acessibilidade; exemplo do cardápio da Casa do Ipê."],
    ["4", "Como funciona (1/2)", "Busque, marque, filtre e confira; exemplo da Ana, com alergia a amendoim e frutos do mar."],
    ["5", "Como funciona (2/2)", "Ingredientes, alérgenos, ajustes do prato e resumo da escolha; aviso de que remover um ingrediente não elimina o contato cruzado."],
    ["6", "Acessibilidade (1/2)", "Texto até 200%, alto contraste, modo monocromático e filtros de daltonismo; nenhuma informação depende só de cor."],
    ["7", "Acessibilidade (2/2)", "Leitor de tela, voz e teclado; meta WCAG 2.2 AA; próximo passo: validar com leitores de tela reais e pessoas usuárias."],
    ["8", "Experimente", "QR code e link " + SITE + "; três testes rápidos; próximos passos."],
], "Cardapio_Acessivel_Apresentacao-1.pdf (2026).", [1.2, 3.2, 10.6], "slides"))
add(("p", "A apresentação final está marcada para 07/12/2026. Não houve pedidos de ajuste nas apresentações do protótipo (22 e 29/10). Pontos de atenção para a defesa: o slide 8 aponta para o endereço que hospeda a versão anterior, sem contas de restaurante (hoje só o botão de Libras será acrescentado, Seção {sec:git_sec}); e o slide 7 já declara que a validação com leitores de tela e pessoas usuárias é o próximo passo, o que está de acordo com os limites deste documento."))

# ============================================================ 9 CÓDIGO
add(("h1", "CÓDIGO-FONTE E REPOSITÓRIO", "git_sec"))
add(("p", "O código está no GitHub, no repositório " + REPO + ". Ele tem dois ramos, para não mudar o site publicado, cujo endereço já está impresso nos QR codes. O ramo **entrega-final** (" + REPO + "/tree/entrega-final) guarda o projeto completo desta entrega: a pasta frontend/ com a aplicação React, a pasta backend/ com a API Express e SQLite e seus testes, a pasta docs/ com a documentação e a pasta docs/projeto-final/ com este documento. O ramo **main** guarda a versão publicada em " + SITE + " (cardápio só de frontend, que a Vercel publica sozinha), com o botão de Libras acrescentado. O README de cada ramo explica como instalar e rodar (npm run install:all e npm run dev, com Node 22.13 ou mais recente)."))
add(("table", "Quadro", "Documentos do repositório", ["Arquivo", "Conteúdo"], [
    ["README.md (raiz, frontend e backend)", "Instalação, execução, arquitetura e limites"],
    ["docs/PROJETO_ESCRITO.md", "Visão geral, escopo, RF01 a RF14 e RNF01 a RNF12, limites metodológicos"],
    ["docs/ALERGENOS_ANVISA.md", "Conferência da lista de alérgenos com a RDC 26/2015"],
    ["docs/CONTAS_E_SEGURANCA.md", "Login, sessões, permissões, privacidade e limites"],
    ["docs/LIBRAS.md", "Integração com o VLibras, riscos e limites"],
    ["docs/ANALISE_FIGMA_HEURISTICA.md", "Diferenças entre o Figma e a implementação, perguntas de inspeção"],
    ["docs/CHECKLIST_ENTREGA.md", "Lista de verificação da entrega"],
    ["docs/projeto-final/", "Este documento, a planilha de design ético e as evidências do axe-core"],
], "Repositório " + REPO + " (2026).", [6, 9], "docs"))
add(("p", "**Estado do versionamento.** As atualizações descritas neste documento (backend, contas, fotos, Libras, testes, documentação e as cinco correções da Seção {sec:teste_sec}) estão no ramo entrega-final. A base é o commit a0ca2b0, o último que existia antes desta entrega."))
add(("p", "**Hospedagem e Libras.** O endereço " + SITE + " está impresso nos QR codes dos slides e não pode mudar. Ele serve a versão só de frontend. Publicar o servidor com banco de dados (contas de restaurante, fotos e cardápios próprios) exigiria uma hospedagem com Node e banco persistente, o que alteraria a forma de publicação e o link; os detalhes do backend ficam como **ajustes futuros**. Por ora, apenas a parte de Libras foi atualizada na versão publicada: o ramo main recebeu um commit que acrescenta o botão do VLibras ao frontend, sem backend e sem mudar o endereço (a mesma mudança está em docs/projeto-final/libras-vercel.patch). A mudança foi testada em um navegador a partir de uma cópia limpa do ramo main."))

# ============================================================ 10 MATRIZ
add(("h1", "MATRIZ DE REQUISITOS", "matriz_sec"))
add(("p", "A matriz consolida os 14 requisitos funcionais, os 12 não funcionais e as três metas do canvas. Cada linha mostra a situação (total, parcial ou não entregue), a evidência e, para o que não é total, a justificativa ética e o caminho futuro. Resultado: 20 requisitos totais, 6 parciais e 3 metas do canvas não entregues. Todas as lacunas ligam-se à falta de validação com pessoas, à publicação do servidor ou a funções que só fariam sentido com um restaurante real."))
add(("h2", "Requisitos funcionais, não funcionais e metas do canvas"))
T, P, N = "Total", "Parcial", "Não entregue"
NA = "Não se aplica"
add(("table", "Quadro", "Matriz de requisitos: situação, evidência e justificativa ética", ["ID", "Requisito", "Entrega", "Evidência", "Justificativa ética e caminho futuro"], [
    ["RF01", "Consultar o cardápio em celular e computador", T, "MenuPage.tsx; {ref:fig1} a {ref:fig3}", NA],
    ["RF02", "Buscar por nome ou ingrediente", T, "MenuPage.tsx; teste de navegador de busca", NA],
    ["RF03", "Filtrar por alérgenos e preferências", T, "data/menu.ts (13 filtros); teste de navegador", NA],
    ["RF04", "Explicar conflito e mostrar pratos ocultos", T, "lib/visibleDishes.ts; teste de navegador", NA],
    ["RF05", "Ingredientes, alérgenos, preço e contato cruzado", T, "DishCard.tsx e DishPage.tsx; {ref:fig1} e {ref:fig2}", NA],
    ["RF06", "Detalhes e personalizações do prato", T, "DishPage.tsx", NA],
    ["RF07", "Pedido demonstrativo", P, "OrderPage.tsx; teste de navegador: o envio não gera requisição", "Enviar o pedido de verdade exigiria dados de pagamento e da mesa e um acordo com o restaurante; o projeto prefere coletar o mínimo (RNF06) e não prometer o que não existe. Caminho futuro: integrar ao sistema do restaurante depois de um piloto."],
    ["RF08", "Ajustes de texto, contraste, daltonismo e voz", T, "AccessibilityBar.tsx e SettingsPage.tsx; teste de navegador: 200% e contraste persistem", NA],
    ["RF09", "Chamar a equipe", P, "state/voice.tsx; teste de navegador", "Depende de um canal e de alguém que responda; um botão que parece funcionar enganaria quem tem alergia, e por isso a mensagem diz que é demonstração. Caminho futuro: notificação real combinada com o restaurante."],
    ["RF10", "Tradução para Libras", P, "LibrasController.tsx; teste de navegador: botão presente nas páginas do cliente e ausente no login", "A tradução é automática e pode errar, e não foi testada com pessoas surdas; afirmar o contrário seria enganoso. Caminho futuro: teste com a comunidade surda e consentimento para o serviço de terceiros."],
    ["RF11", "Conta de restaurante, sem conta para o cliente", T, "backend/src/app.ts; testes de API de conta e sessão. Entregue no código; não publicada online (ajuste futuro)", NA],
    ["RF12", "Cadastro de pratos, fotos e publicação", T, "AdminDishPage.tsx; testes de API de pratos e fotos. Não publicada online", NA],
    ["RF13", "Alérgenos calculados e bloqueio de prato incompleto", T, "data/validate.ts e data/menu.ts; testes de API", NA],
    ["RF14", "Marcar prato como esgotado", T, "Teste de API de soldOut", NA],
    ["RNF01", "Responsividade", T, "{ref:fig1} a {ref:fig3}; axe-core em 390 e 1280 px", NA],
    ["RNF02", "Semântica, rótulos, foco e teclado", P, "axe-core sem violações do projeto; {ref:inspecao} (teclado)", "Sem teste com leitor de tela real, não se pode afirmar que a leitura é boa. Caminho futuro: NVDA, VoiceOver e TalkBack com pessoas que os usam."],
    ["RNF03", "Informação não depende só de cor", T, "{ref:fig1} e {ref:fig2}: alertas com ícone e texto", NA],
    ["RNF04", "Linguagem simples", P, "Avaliação heurística (H2)", "Avaliada só por heurística de Nielsen, sem validação com idosos nem com outras pessoas. Caminho futuro: protocolo da Parte 2."],
    ["RNF05", "Ajustes não removem conteúdo", P, "Inspeção interativa: a 200% o conteúdo se mantém; a 320 px há rolagem horizontal (problema 6)", "O conteúdo não some, mas a ampliação atrapalha em tela estreita. Caminho futuro: corrigir o problema 6."],
    ["RNF06", "Minimizar dados e deixar claro o que é demonstração", T, "Quadro de dados pessoais; teste de navegador: nenhuma requisição leva filtros ou ajustes", NA],
    ["RNF07", "Filtros não garantem ausência de contato cruzado", T, "Aviso fixo no cardápio e na página do prato", NA],
    ["RNF08", "Só o dono edita", T, "Testes de API de permissões (cardápio alheio e de exemplo)", NA],
    ["RNF09", "Lista de alérgenos da RDC 26/2015", T, "docs/ALERGENOS_ANVISA.md", NA],
    ["RNF10", "Ausência de informação não é \"sem alérgenos\"", T, "Teste de API: ingrediente sem informação deixa o prato em rascunho", NA],
    ["RNF11", "Scripts de terceiros fora de áreas com sessão", T, "Teste de API da política por página; teste de navegador: sem Libras em login e área do restaurante", NA],
    ["RNF12", "Foto com texto alternativo obrigatório", T, "Teste de API de fotos", NA],
    ["CV-1", "Canal de feedback (requisito do canvas)", N, "Nenhum", "Receber mensagens exigiria guardar contatos (dados pessoais), uma política de privacidade e alguém para responder. Caminho futuro: link para um formulário externo ou e-mail do projeto, com aviso de privacidade."],
    ["CV-2", "Reduzir em 3 minutos o tempo de escolha (objetivo do canvas)", N, "Nenhuma medição", "Só pode ser medido com pessoas, e não houve teste com usuários. Afirmar um tempo sem medir enganaria. Caminho futuro: cronometrar as tarefas T1 a T3."],
    ["CV-3", "Zerar casos de alergia por falta de informação (objetivo do canvas)", N, "Não mensurável neste projeto", "Nenhum sistema pode prometer isso: os filtros reduzem o risco de leitura, mas não garantem ausência de contato cruzado. Por isso o aviso de confirmar com a equipe está em todas as telas."],
], "Elaborado pela autora (2026).", [1.2, 3.6, 1.5, 4.2, 4.5], "matriz"))
add(("h2", "Outras funcionalidades previstas e fora do escopo", "naoent"))
add(("p", "Além dos requisitos da matriz, algumas funcionalidades ficaram de fora. O {ref:naoentt} traz a justificativa ética de cada uma."))
add(("table", "Quadro", "Funcionalidades fora do escopo e justificativa ética", ["Funcionalidade", "Situação", "Justificativa ética"], [
    ["Piloto em restaurante real", "Não entregue", "Não haverá piloto neste projeto. Uma informação errada sobre alérgenos pode causar dano real; um piloto exige validação com o restaurante e a cozinha."],
    ["Geração de QR codes por mesa", "Não entregue", "Depende do endereço definitivo do serviço (o link atual não pode mudar) e de testes em celulares reais."],
    ["Hospedagem pública do servidor (contas, fotos e cardápios próprios)", "Ajuste futuro", "Orçamento zero e restrição do link fixo. Publicar sem HTTPS e sem política de privacidade colocaria dados de restaurantes em risco."],
    ["Verificação de e-mail e recuperação por e-mail", "Não entregue", "Evita enviar e-mails e guardar mais dados. Em troca, a recuperação usa um código mostrado uma vez. Um produto real deve usar provedor de identidade."],
    ["Aviso de consentimento para o VLibras e política de privacidade", "Não entregue", "Lacuna reconhecida na análise de LGPD (Seção {sec:lgpd}); deve ser corrigida antes de qualquer uso real."],
    ["Pedido de delivery", "Fora do escopo", "O projeto cuida da consulta presencial. Delivery exigiria endereço, pagamento e entrega, com mais dados pessoais."],
], "Elaborado pela autora (2026).", [4.8, 2, 8.2], "naoentt"))

# ============================================================ 11 CONSIDERAÇÕES FINAIS
add(("h1", "CONSIDERAÇÕES FINAIS", "final_sec"))
add(("p", "O Cardápio Acessível mostra que informações de alérgenos, ajustes de acessibilidade e tradução para Libras cabem em um cardápio simples, aberto por QR code e sem conta para o cliente. O protótipo calcula alérgenos a partir dos ingredientes, obriga o restaurante a completar os dados antes de publicar e mantém o aviso de contato cruzado em todas as telas."))
add(("p", "A rodada de avaliação deste documento encontrou e corrigiu cinco problemas, incluindo duas mensagens que afirmavam um envio ou atendimento que não existe. Restam pendentes seis itens, nenhum de severidade 4 ou 5. Os mais relevantes, de severidade 3, são a barra de acessibilidade que ocupa a primeira tela a 200% no celular, o excesso de blocos antes do primeiro prato e a rolagem horizontal a 320 px com texto a 200%."))
add(("p", "A principal limitação é a ausência do teste de usabilidade com usuários, que o guia da disciplina trata como a parte obrigatória e mais importante: não houve participantes, nem nota SUS, e não se pode afirmar que o sistema atende pessoas com deficiência ou com alergia. A avaliação se apoia em um avaliador, na ferramenta automática e em medidas de um navegador. Outra limitação é a publicação do servidor, que fica como ajuste futuro por causa do link fixo e do orçamento zero."))
add(("h2", "Lições aprendidas"))
add(("bul", [
    "A ética também está no texto da interface: duas mensagens que prometiam algo que não acontecia (atendimento e envio de pedido) eram um tipo de padrão enganoso, mesmo sem intenção, e só a leitura atenta as encontrou",
    "Cada método de avaliação cobre uma parte: a ferramenta automática achou nomes acessíveis e contraste, a heurística achou as mensagens enganosas, e a inspeção interativa achou o corte do botão A+ em tela estreita",
    "Recursos de terceiros, como o Libras, trazem custos de privacidade e de segurança que precisam ser descritos e controlados desde o início",
    "O escopo cresceu além do que a hospedagem gratuita com link fixo comporta; entregar o código e deixar a publicação como ajuste futuro foi melhor do que arriscar o link já impresso nos QR codes",
    "Testes de comportamento versionados no repositório permitem repetir a verificação a qualquer momento; antes eles ficavam em scripts soltos e se perderam",
]))
add(("h2", "Trabalhos futuros priorizados"))
add(("num", [
    "Aplicar o protocolo de testes da Seção {sec:teste_sec} com pelo menos cinco participantes de fora do grupo, incluindo uma pessoa que use leitor de tela, e calcular o SUS",
    "Corrigir os problemas pendentes de severidade 3: barra de acessibilidade recolhível, filtros recolhíveis e quebra de linha em tela estreita com texto ampliado",
    "Escrever a política de privacidade em linguagem simples e pedir consentimento para o serviço de Libras",
    "Publicar o servidor com HTTPS e banco persistente sem mudar o endereço dos QR codes",
    "Implementar a notificação real da equipe e um canal de feedback",
    "Validar a lista de alérgenos e os cardápios com um nutricionista e com o restaurante, e só então fazer um piloto com alternativa em papel",
    "Verificação de e-mail ou provedor de identidade, geração de QR codes por mesa e teste da tradução com a comunidade surda",
]))
add(("h2", "O que ainda precisa ser completado antes de entregar"))
add(("table", "Quadro", "Lista de pendências do documento", ["Pendência", "Onde", "Fonte do dado"], [
    ["Revisão da avaliação heurística e das respostas de design ético", "Seções {sec:teste_sec} e {sec:etico_sec}", "Autora"],
], "Elaborado pela autora (2026).", [6.6, 5.2, 3.2], "pend"))

# ============================================================ REFERÊNCIAS
add(("h1u", "REFERÊNCIAS"))
REFS = [
    "AMARO, Maria Fernanda Campinho. **Benchmarking: análise do iFood como referência para o projeto de cardápio acessível**. Santo André: UFABC, 2026. Trabalho da disciplina de Interação Humano-Computador.",
    "ASSOCIAÇÃO BRASILEIRA DE ALERGIA E IMUNOLOGIA (ASBAI). **Conheça o passo a passo para o diagnóstico da alergia alimentar**. Disponível em: https://asbai.org.br/conheca-o-passo-a-passo-para-o-diagnostico-da-alergia-alimentar/. Acesso em: 6 dez. 2026.",
    "ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 14724**: informação e documentação: trabalhos acadêmicos: apresentação. Rio de Janeiro: ABNT, 2011.",
    "ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 6023**: informação e documentação: referências: elaboração. Rio de Janeiro: ABNT, 2018.",
    "ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 10520**: informação e documentação: citações em documentos: apresentação. Rio de Janeiro: ABNT, 2023.",
    "BRASIL. Agência Nacional de Vigilância Sanitária. **Resolução da Diretoria Colegiada nº 26, de 2 de julho de 2015**. Dispõe sobre os requisitos para rotulagem obrigatória dos principais alimentos que causam alergias alimentares. Brasília, DF: ANVISA, 2015.",
    "BRASIL. **Lei nº 10.436, de 24 de abril de 2002**. Dispõe sobre a Língua Brasileira de Sinais, Libras. Brasília, DF: Presidência da República, 2002.",
    "BRASIL. **Lei nº 13.146, de 6 de julho de 2015**. Institui a Lei Brasileira de Inclusão da Pessoa com Deficiência (Estatuto da Pessoa com Deficiência). Brasília, DF: Presidência da República, 2015.",
    "BRASIL. **Lei nº 13.709, de 14 de agosto de 2018**. Lei Geral de Proteção de Dados Pessoais (LGPD). Brasília, DF: Presidência da República, 2018.",
    "BRIGNULL, Harry. **Deceptive patterns**. 2023. Disponível em: https://www.deceptive.design. Acesso em: 6 dez. 2026.",
    "BROOKE, John. SUS: a \"quick and dirty\" usability scale. In: JORDAN, Patrick W. et al. (ed.). **Usability evaluation in industry**. London: Taylor & Francis, 1996. p. 189-194.",
    "CONNELL, Bettye Rose et al. **The principles of universal design**: version 2.0. Raleigh: North Carolina State University, The Center for Universal Design, 1997.",
    "DEQUE SYSTEMS. **axe-core**: accessibility engine for automated web UI testing. Versão 4.14.1. Disponível em: https://github.com/dequelabs/axe-core. Acesso em: 6 dez. 2026.",
    "DESIGN JUSTICE NETWORK. **Design justice network principles**. 2018. Disponível em: https://designjustice.org/read-the-principles. Acesso em: 6 dez. 2026.",
    "FRIEDMAN, Batya; HENDRY, David G. **Value sensitive design**: shaping technology with moral imagination. Cambridge, MA: MIT Press, 2019.",
    "GRAY, Colin M. et al. The dark (patterns) side of UX design. In: CONFERENCE ON HUMAN FACTORS IN COMPUTING SYSTEMS (CHI), 2018, Montreal. **Proceedings** [...]. New York: ACM, 2018.",
    "INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA (IBGE). **Censo Demográfico 2010**: características gerais da população, religião e pessoas com deficiência. Rio de Janeiro: IBGE, 2012.",
    "NIELSEN, Jakob. **10 usability heuristics for user interface design**. Nielsen Norman Group, 1994. Disponível em: https://www.nngroup.com/articles/ten-usability-heuristics/. Acesso em: 6 dez. 2026.",
    "SOMMERVILLE, Ian. **Engenharia de software**. 9. ed. São Paulo: Pearson, 2011.",
    "UNIVERSIDADE FEDERAL DO ABC. **Guia do plano de testes**: plano de testes, protocolo com usuários e evidências de execução. Interação Humano-Computador, projeto final. Santo André: UFABC, 2026. Material didático.",
    "VLIBRAS. **Tradutor de Português para Libras**. Governo Federal. Disponível em: https://vlibras.gov.br. Acesso em: 6 dez. 2026.",
    "WORLD WIDE WEB CONSORTIUM (W3C). **Web content accessibility guidelines (WCAG) 2.2**. 2023. Disponível em: https://www.w3.org/TR/WCAG22/. Acesso em: 6 dez. 2026.",
]
add(("refs", REFS))

# ============================================================ APÊNDICES
add(("h1u", "APÊNDICE A: RESULTADO DO AXE-CORE POR PÁGINA"))
add(("p", "O {ref:axepag} lista, para cada estado de página auditado, o número de violações antes e depois das correções. A página do prato e as páginas da área do restaurante só foram auditadas na rodada \"depois\". Os arquivos completos estão em evidencias/axe-antes.json e evidencias/axe-depois.json."))
add(("axepage",))  # tabela gerada a partir dos JSON pelo build

add(("h1u", "APÊNDICE B: QUESTIONÁRIO SUS"))
add(("p", "O SUS (System Usability Scale) é um questionário padronizado de dez afirmações que mede a satisfação e a facilidade de uso percebidas por quem usou o sistema (BROOKE, 1996). Cada pessoa responde logo depois de fazer as tarefas, e as respostas viram uma nota de 0 a 100. Notas acima de 68 costumam ser consideradas acima da média. Como não haverá teste com usuários, o questionário não foi aplicado e este apêndice fica como instrumento pronto para uma rodada futura."))
add(("p", "O participante marca de 1 (discordo totalmente) a 5 (concordo totalmente) em cada afirmação, logo após a última tarefa."))
add(("table", "Quadro", "Questionário SUS (System Usability Scale)", ["Nº", "Afirmação", "1", "2", "3", "4", "5"], [[str(i + 1), t, "", "", "", "", ""] for i, t in enumerate([
    "Eu acho que gostaria de usar esse sistema com frequência.",
    "Eu acho o sistema desnecessariamente complexo.",
    "Eu achei o sistema fácil de usar.",
    "Eu acho que precisaria de ajuda de uma pessoa com conhecimentos técnicos para usar o sistema.",
    "Eu acho que as várias funções do sistema estão muito bem integradas.",
    "Eu acho que o sistema apresenta muita inconsistência.",
    "Eu imagino que as pessoas aprenderão como usar esse sistema rapidamente.",
    "Eu achei o sistema atrapalhado de usar.",
    "Eu me senti confiante ao usar o sistema.",
    "Eu precisei aprender várias coisas novas antes de conseguir usar o sistema.",
])], "Brooke (1996), com a redação do Guia do Plano de Testes.", [0.9, 9.6, 0.9, 0.9, 0.9, 0.9, 0.9], "sus"))
add(("p", "**Cálculo da nota de cada participante:** nos itens ímpares (1, 3, 5, 7, 9), subtrair 1 da resposta; nos itens pares (2, 4, 6, 8, 10), subtrair a resposta de 5; somar os dez valores e multiplicar por 2,5. O resultado vai de 0 a 100. A nota final é a média das notas individuais."))

add(("h1u", "APÊNDICE C: TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO"))
add(("p", "TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO"))
add(("p", "Você está sendo convidado(a) a participar do teste de usabilidade do sistema **Cardápio Acessível**, desenvolvido por estudantes da disciplina Interação Humano-Computador da Universidade Federal do ABC (UFABC), sob orientação da Profa. Dra. Juliana Cristina Braga."))
add(("p", "**Objetivo.** Avaliar se o sistema é fácil de usar e acessível. Quem está sendo avaliado é o sistema, e não você. Não existem respostas certas ou erradas."))
add(("p", "**O que você fará.** Realizar algumas tarefas no sistema, falando em voz alta o que pensa, e responder a um questionário curto. A sessão dura cerca de 30 minutos."))
add(("p", "**Dados coletados.** Anotações dos observadores, suas respostas ao questionário e gravação da tela (e do áudio, se você autorizar). Seu nome não aparecerá em nenhum material: você será identificado(a) por um código. Os dados serão usados apenas para fins didáticos nesta disciplina, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), e descartados ao final do quadrimestre."))
add(("p", "**Participação voluntária.** Você não receberá pagamento e não terá custos. Pode desistir a qualquer momento, sem precisar se justificar e sem nenhum prejuízo. Os riscos são mínimos, como cansaço ou desconforto ao usar o sistema; se isso acontecer, a sessão pode ser interrompida."))
add(("p", "**Contato.** Maria Fernanda Campinho Amaro, maria.amaro@aluno.ufabc.edu.br."))
add(("p", "Declaro que li e entendi este termo, tive minhas dúvidas esclarecidas e concordo em participar."))
add(("bul", ["( ) Autorizo a gravação da tela durante a sessão.", "( ) Autorizo a gravação do áudio durante a sessão."]))
add(("p", "Nome do(a) participante: ________________________________   Assinatura: ____________________   Data: ___/___/_____"))
add(("p", "Nome do(a) estudante responsável: ____________________________   Assinatura: ____________________"))
add(("p", "Para participantes com deficiência, oferecer o termo em leitura em voz alta, arquivo compatível com leitor de tela ou fonte ampliada. Para menores de 18 anos, é necessário também o consentimento do responsável legal."))

add(("h1u", "APÊNDICE D: FICHA DE OBSERVAÇÃO"))
add(("p", "Uma ficha por participante (código P__). Concluiu? sim, com ajuda ou não. O observador registra falas entre aspas e o momento da gravação."))
add(("table", "Quadro", "Ficha de observação por participante", ["Tarefa", "Concluiu?", "Tempo", "Erros", "Pedidos de ajuda", "Falas e comportamentos observados", "Heurística relacionada"], [[t, "", "", "", "", "", ""] for t in ["T1", "T2", "T3", "T4", "T5"]], "Guia do Plano de Testes (2026).", [1.4, 1.8, 1.6, 1.4, 2, 4.8, 2], "ficha"))
