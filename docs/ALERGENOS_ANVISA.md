# Alérgenos: conferência com a ANVISA

Este documento compara a lista de alérgenos do Cardápio Acessível com a lista oficial da **RDC nº 26, de 2 de julho de 2015**, da ANVISA ("requisitos para rotulagem obrigatória dos principais alimentos que causam alergias alimentares").

Fonte consultada: texto da resolução, incluindo o Anexo, em [legisweb.com.br](https://www.legisweb.com.br/legislacao/?id=286510), em novembro de 2026. A lista de 17 alimentos mais o látex natural também foi confirmada em notícias da própria ANVISA e de veículos de imprensa. Antes de qualquer uso comercial, confirme o texto na fonte oficial e verifique se houve atualizações.

## Resultado

A lista antiga do projeto tinha **6 itens** e **não batia** com a ANVISA. Faltavam peixes, castanhas e nozes, látex natural e a separação entre leite e lactose. "Frutos do mar" misturava crustáceos (que estão na lista) com moluscos (que não estão).

Agora o modelo tem **11 alérgenos**: os **18 itens do Anexo** agrupados em 9, mais 2 extras nossos.

## Os 18 itens do Anexo e como o app os trata

| # | Item do Anexo da RDC 26/2015 | No app (`id`) | Observação |
|---|---|---|---|
| 1 | Trigo, centeio, cevada, aveia e suas estirpes hibridizadas | `gluten` ("glúten") | O app usa o nome popular "glúten". O catálogo marca trigo, aveia e derivados. |
| 2 | Crustáceos | `crustaceos` | O nome do ingrediente (camarão, siri...) aparece na explicação de alérgenos, como pede o art. 6º, § 1º. |
| 3 | Ovos | `ovo` | |
| 4 | Peixes | `peixe` | |
| 5 | Amendoim | `amendoim` | |
| 6 | Soja | `soja` | |
| 7 | Leites de todas as espécies de animais mamíferos | `leite` | |
| 8 | Amêndoa (*Prunus dulcis*) | `castanhas` ("castanhas e nozes") | Os itens 8 a 17 formam um só filtro. O ingrediente específico aparece na explicação ("Castanhas e nozes: castanha-de-caju"). |
| 9 | Avelãs (*Corylus* spp.) | `castanhas` | |
| 10 | Castanha-de-caju (*Anacardium occidentale*) | `castanhas` | |
| 11 | Castanha-do-brasil ou castanha-do-pará (*Bertholletia excelsa*) | `castanhas` | |
| 12 | Macadâmias (*Macadamia* spp.) | `castanhas` | |
| 13 | Nozes (*Juglans* spp.) | `castanhas` | |
| 14 | Pecãs (*Carya* spp.) | `castanhas` | |
| 15 | Pistaches (*Pistacia* spp.) | `castanhas` | |
| 16 | Pinoli (*Pinus* spp.) | `castanhas` | |
| 17 | Castanhas (*Castanea* spp.) | `castanhas` | |
| 18 | Látex natural | `latex` ("látex natural") | Raro em ingredientes. A norma o lista porque pode estar em luvas e embalagens. |

Escolha de projeto: os itens 8 a 17 viraram **um** filtro, para a tela não ter 10 botões de oleaginosas. Quem tem alergia a uma só delas evita todas, que é o lado seguro. Se for preciso filtrar por cada uma, basta separar `castanhas` em vários valores em `frontend/src/data/menu.ts`.

## Extras que não estão na lista da ANVISA

| `id` | Por que está no app |
|---|---|
| `lactose` | Lactose é intolerância, não alergia, e fica fora da lista de alergênicos. Muita gente precisa evitá-la, e é um público do projeto (restrições alimentares). Laticínios marcam `leite` **e** `lactose`. |
| `moluscos` | Lula, polvo, mexilhão e ostra causam alergia, mas moluscos não estão no Anexo. A norma permite declarar alimentos fora do Anexo (art. 4º, parágrafo único). Foram incluídos por segurança. |

Dados antigos que usem o id `frutos-do-mar` são convertidos para `crustaceos` + `moluscos` (a opção mais segura).

## O que a norma diz que afeta o projeto

- **Âmbito (art. 2º, § 2º):** a RDC 26/2015 vale para alimentos **embalados**. Ela não se aplica a alimentos preparados e vendidos no próprio serviço de alimentação, nem a alimentos sem embalagem. Um cardápio de restaurante, portanto, **não é obrigado** a seguir a lista. O projeto a adota como referência técnica, não como cumprimento legal.
- **Contaminação cruzada (art. 7º):** o rótulo deve avisar "Pode conter" quando não é possível garantir a ausência. O aviso de contato cruzado do cardápio cumpre esse papel de forma equivalente.
- **Alegações de ausência (art. 9º):** para produtos **embalados**, a norma proíbe alegar ausência de alérgenos. O app mostra linhas como "Receita sem glúten e sem lactose" para **pratos preparados**, que estão fora desse artigo. Mesmo assim, elas só aparecem quando o restaurante preencheu **todos** os ingredientes e declarou que as informações estão corretas, e sempre acompanham o aviso de contato cruzado. Vale validar esse texto com um nutricionista ou com a vigilância sanitária local antes de usar em produção.
- **Glúten:** a obrigação específica de informar "contém glúten" ou "não contém glúten" vem de outra lei (Lei nº 10.674/2003) e também é voltada a produtos embalados.

## Como o app evita informação errada

- Alérgenos e dieta (vegano, vegetariano) são **calculados dos ingredientes**, nunca digitados.
- Um ingrediente com nome do catálogo **nunca** é salvo com menos alérgenos que o catálogo (regra aplicada também no servidor).
- Ingrediente sem informação (por exemplo, vindo de planilha) deixa o prato como rascunho e impede qualquer afirmação de "sem alérgenos".
- Valor de alérgeno desconhecido nos dados vira "sem informação", em vez de ser descartado em silêncio.

## O que este documento não cobre

Não é parecer jurídico nem nutricional. Outras substâncias que causam reações (como sulfitos, gergelim ou mostarda) não estão no Anexo da RDC 26/2015 e **não** são tratadas pelo app. O restaurante pode descrevê-las no campo "Explicação dos alérgenos" e no aviso de contato cruzado.
