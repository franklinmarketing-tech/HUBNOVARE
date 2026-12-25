import type { Artigo } from "./news";

/**
 * A LEVA DE 25/12/2026 — temas pedidos pelo Jefferson a partir de posts da Nord.
 * ⚠️ TEXTO PRÓPRIO DA NOVARE, escrito do zero: nenhum trecho foi copiado.
 *
 * O quarto tema do pedido, o Relatório Focus, NÃO virou matéria nova: o acervo
 * já tem `relatorio-focus-o-que-o-mercado-espera` (news.ts), e duas páginas do
 * mesmo assunto competem no Google. Ela foi ATUALIZADA com o boletim de 21/12.
 */
const DATA = "2026-12-25";

export const ARTIGOS_LEVA_2512: Artigo[] = [
  {
    slug: "fii-com-dividend-yield-alto-o-que-olhar-antes",
    titulo: "FII com dividend yield alto: o que olhar antes de se empolgar",
    resumo:
      "Um fundo imobiliário pagando 14% ao ano parece presente. Às vezes é; muitas vezes o número alto é efeito de cota em queda, de um pagamento que não se repete ou de um risco que o mercado já enxergou. Cinco perguntas para fazer antes.",
    categoria: "investimentos",
    tags: ["imoveis", "rentabilidade", "diversificacao"],
    data: DATA,
    tempoLeituraMin: 6,
    capa: "/news/fii-com-dividend-yield-alto-o-que-olhar-antes.webp",
    corpo: [
      "O dividend yield (DY) de um fundo imobiliário é a soma dos rendimentos pagos em 12 meses dividida pelo preço atual da cota. Se o fundo pagou R$ 1,20 por cota no ano e a cota vale R$ 10, o DY é de 12%. É o número que mais aparece nos rankings — e o que mais engana quem olha só para ele.",
      { tipo: "titulo", texto: "Por que o DY alto pode ser um mau sinal" },
      "A conta tem dois lados, e o de baixo é o preço. Quando o mercado passa a desconfiar de um fundo, a cota cai; os rendimentos dos últimos 12 meses continuam lá, no passado, e o DY sobe sozinho. O número fica bonito justamente porque muita gente saiu.",
      "O outro caso comum é o pagamento extraordinário: o fundo vende um imóvel com lucro, recebe uma multa de inquilino ou amortiza parte do capital, e distribui de uma vez. Isso entra na conta dos 12 meses como se fosse renda recorrente — e não vai se repetir.",
      { tipo: "destaque", texto: "DY é retrovisor: mostra o que o fundo pagou, não o que vai pagar." },
      { tipo: "titulo", texto: "Cinco perguntas antes de comprar" },
      { tipo: "lista", ordenada: true, itens: [
        "O rendimento é recorrente? Compare os pagamentos mês a mês. Um salto isolado costuma ser evento, não tendência.",
        "Por que a cota caiu? Se o DY subiu porque o preço desabou, descubra o motivo: inquilino saindo, dívida do fundo, crédito com problema.",
        "Fundo de tijolo: qual a vacância e quem são os inquilinos? Imóvel vazio não paga aluguel. Um inquilino só, responsável por metade da receita, é concentração.",
        "Fundo de papel: o que há na carteira de recebíveis? CRIs com garantia fraca pagam mais justamente porque arriscam mais. Inadimplência aparece primeiro no rendimento.",
        "Quanto o mercado paga pelo patrimônio? O P/VP compara o preço da cota com o valor patrimonial. Muito abaixo de 1 pode ser oportunidade ou desconto por um problema — os dois parecem iguais no número.",
      ] },
      { tipo: "titulo", texto: "Papel e tijolo reagem diferente aos juros" },
      "Fundos de papel, que investem em CRIs, costumam ter rendimentos atrelados ao CDI ou ao IPCA. Com juros e inflação altos, pagam mais — e o DY deles tende a ser maior que o dos fundos de tijolo nessas fases. Isso não é necessariamente sinal de risco, mas também significa que o rendimento cai quando os juros caírem.",
      "Fundos de tijolo vivem de aluguel. O rendimento muda mais devagar, com reajustes de contrato e vacância. Em ciclos de juros altos, a cota costuma sofrer, porque a renda fixa passa a competir pelo mesmo investidor.",
      "Um cuidado final: os rendimentos de FII pagos a pessoa física têm regras próprias de imposto, que já estiveram em discussão no Congresso. Confira a regra vigente antes de comparar com outras aplicações.",
      "Na página de Fundos Imobiliários do Hub, você vê o DY de 12 meses de cada FII ao lado da variação da cota e do segmento — e os rankings deixam de fora fundos com DY acima de 30%, que quase sempre é evento extraordinário. É um ponto de partida para a análise, não uma recomendação.",
    ],
    ferramenta: { slug: "investimentos-fiis", nome: "Fundos imobiliários hoje", href: "/investimentos/fiis" },
  },
  {
    slug: "estagflacao-no-brasil-o-que-e",
    titulo: "Estagflação no Brasil: o que é e como ela mexe com o seu dinheiro",
    resumo:
      "Economia parada e preços subindo ao mesmo tempo: é a combinação que os economistas mais temem, porque tira do Banco Central a saída fácil. O que é, quando o Brasil já viveu isso e o que ela faz com salário, juros e investimentos.",
    categoria: "investimentos",
    tags: ["inflacao", "indicadores", "selic-e-juros"],
    data: DATA,
    tempoLeituraMin: 6,
    capa: "/news/estagflacao-no-brasil-o-que-e.webp",
    corpo: [
      "Estagflação é a junção de estagnação com inflação: a economia cresce pouco ou encolhe, o desemprego sobe, e mesmo assim os preços continuam subindo. Normalmente as duas coisas andam em direções opostas — economia fraca segura os preços —, e é por isso que a combinação assusta.",
      { tipo: "titulo", texto: "Por que é tão difícil de resolver" },
      "Contra a inflação, o remédio do Banco Central é subir os juros. Contra a economia parada, o remédio seria baixá-los. Na estagflação, os dois problemas pedem remédios contrários ao mesmo tempo, e qualquer escolha piora um dos lados. Na prática, o BC costuma priorizar a inflação — e a economia demora mais a reagir.",
      { tipo: "titulo", texto: "Quando o Brasil já passou por isso" },
      "O exemplo mais recente é o biênio 2015–2016. O PIB caiu cerca de 3,5% em 2015 e mais 3,3% em 2016, a pior recessão em décadas, enquanto o IPCA de 2015 passou de 10%. A Selic chegou a 14,25%, e o desemprego praticamente dobrou em poucos anos.",
      "Antes disso, os anos 1980 combinaram recessões fortes com inflação que fugia do controle. Fora do Brasil, o caso clássico são os Estados Unidos dos anos 1970, depois dos choques do petróleo — foi ali que o termo ficou famoso.",
      { tipo: "titulo", texto: "O que ela faz com o seu bolso" },
      { tipo: "lista", itens: [
        "Salário: perde poder de compra, porque os preços sobem e o reajuste vem depois — quando vem. Com desemprego alto, o poder de negociação diminui.",
        "Dívidas: ficam mais caras. Juro alto para segurar a inflação encarece cartão, cheque especial e financiamento.",
        "Renda fixa: pós-fixados e títulos atrelados à inflação tendem a proteger melhor; prefixados comprados antes da alta dos juros sofrem.",
        "Bolsa: empresas vendem menos e pagam mais para se financiar. Setores dependentes de consumo e crédito costumam sentir mais.",
      ] },
      { tipo: "destaque", texto: "Na estagflação, quem chega sem reserva e com dívida cara sente primeiro — e por mais tempo." },
      { tipo: "titulo", texto: "E agora?" },
      "Pelo Boletim Focus de 21 de dezembro de 2026, o mercado espera crescimento de apenas 0,6% para a economia brasileira em 2027, com inflação ao redor de 5,4% — acima da meta, de 3%. Isso não é estagflação declarada, mas é a combinação que faz os economistas usarem a palavra com mais frequência.",
      "Não dá para prever se ela vai acontecer, e não é preciso. O que protege em qualquer cenário é o básico bem feito: reserva de emergência em aplicação líquida, dívidas caras quitadas primeiro e uma carteira com parte protegida da inflação. É a conta que a ferramenta de Rentabilidade Real ajuda a fazer: quanto o seu dinheiro rende depois de descontada a inflação.",
    ],
    ferramenta: { slug: "rentabilidade-real", nome: "Rentabilidade Real", href: "/ferramentas/rentabilidade-real" },
    fonte: {
      nome: "Banco Central do Brasil",
      titulo: "Boletim Focus — Relatório de Mercado de 21/12/2026",
      href: "https://www.bcb.gov.br/publicacoes/focus",
      data: "2026-12-21",
    },
  },
  {
    slug: "erros-que-destroem-o-patrimonio",
    titulo: "Sete erros que destroem o patrimônio (e nenhum é escolher a ação errada)",
    resumo:
      "Patrimônio raramente some numa aposta ruim. Ele se desfaz aos poucos: falta de reserva, dívida cara, tudo num lugar só, imposto esquecido, herança sem plano. Os erros que mais vemos — e como evitar cada um.",
    categoria: "investimentos",
    tags: ["planejamento-financeiro", "comportamento", "diversificacao"],
    data: DATA,
    tempoLeituraMin: 7,
    capa: "/news/erros-que-destroem-o-patrimonio.webp",
    corpo: [
      "Quando alguém pensa em perder dinheiro, imagina a ação que despencou ou a criptomoeda que sumiu. Na prática, o que mais corrói patrimônio são decisões silenciosas, repetidas por anos — e quase nenhuma delas tem a ver com escolher o ativo certo.",
      { tipo: "titulo", texto: "1. Investir sem reserva de emergência" },
      "Sem reserva, qualquer imprevisto obriga a vender o investimento no pior momento ou a pegar empréstimo caro. A reserva não existe para render: existe para que o resto do patrimônio não precise ser mexido às pressas.",
      { tipo: "titulo", texto: "2. Conviver com dívida cara" },
      "Não há investimento que renda, com segurança, o que custa o rotativo do cartão ou o cheque especial. Manter dinheiro aplicado enquanto se paga esse juro é perder a diferença todo mês. Quitar a dívida cara é, na prática, o melhor rendimento disponível.",
      { tipo: "titulo", texto: "3. Colocar tudo num lugar só" },
      "Concentração em um ativo, um setor, um imóvel ou até um único país transforma um problema localizado em problema do patrimônio inteiro. Diversificar não é ter muitos produtos — é ter coisas que não caem todas pelo mesmo motivo.",
      { tipo: "titulo", texto: "4. Olhar só o rendimento nominal" },
      "Rendeu 10% com inflação de 5% e imposto sobre o ganho? O crescimento real foi bem menor do que parece. Quem não desconta inflação e imposto acha que está avançando quando está, no máximo, parado.",
      { tipo: "titulo", texto: "5. Pagar custo que não aparece" },
      "Taxa de administração alta, produto com comissão embutida, previdência com carregamento: meio ponto ou um ponto ao ano parece pouco, mas, ao longo de 20 ou 30 anos, pode levar uma fatia grande do resultado final. Custo é a única parte do retorno que se conhece com certeza de antemão.",
      { tipo: "titulo", texto: "6. Decidir pela emoção" },
      "Vender tudo na queda, comprar o que acabou de subir, mudar de estratégia a cada notícia. O investidor médio costuma ganhar menos que os próprios investimentos que escolhe, justamente porque entra e sai na hora errada. Um plano escrito antes da crise é o que segura a mão durante ela.",
      { tipo: "titulo", texto: "7. Não planejar a sucessão" },
      "Inventário pode levar anos e consumir uma parte relevante do patrimônio em imposto, custas e honorários — além de travar o dinheiro de que a família precisa. Seguro de vida, previdência com beneficiário e organização prévia dos bens reduzem esse custo e esse tempo.",
      { tipo: "destaque", texto: "Patrimônio se constrói com bons hábitos e se perde com descuidos repetidos." },
      { tipo: "titulo", texto: "Por onde começar" },
      { tipo: "lista", itens: [
        "Monte ou complete a reserva de emergência.",
        "Liste as dívidas pelo custo e quite primeiro a mais cara.",
        "Some tudo o que você tem e veja quanto está concentrado em um só lugar.",
        "Confira quanto você paga de taxa em cada aplicação.",
        "Deixe por escrito onde estão seus bens e contas.",
      ] },
      "A ferramenta de Patrimônio do Hub ajuda no terceiro passo: reúne o que você tem e mostra, num retrato só, onde o seu dinheiro está.",
    ],
    ferramenta: { slug: "patrimonio", nome: "Patrimônio", href: "/ferramentas/patrimonio" },
  },
];
