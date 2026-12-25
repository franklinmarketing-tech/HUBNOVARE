/**
 * Novare News: o conteúdo educativo da casa.
 *
 * Fonte única, no mesmo espírito de `apps.ts` — artigo novo é uma entrada
 * aqui, nenhuma tela muda. Cada um termina apontando para a ferramenta que
 * resolve o que acabou de ser explicado: é assim que o canal de notícias
 * se conecta ao ecossistema, em vez de viver isolado.
 *
 * Nada aqui é "notícia" no sentido factual (não há fato-do-dia, cotação
 * ao vivo nem previsão de mercado) — é conteúdo educativo evergreen,
 * datado como publicado, para não prometer atualidade que não existe.
 */

import type { Familia } from "@/lib/apps";
import { AUTOR_PADRAO, autorPorChave, type Autor, type ChaveAutor } from "@/lib/autores";
import { ARTIGOS_LEVA_1205 } from "@/lib/news-leva-1205";
import { ARTIGOS_LEVA_2512 } from "@/lib/news-leva-2512";

/**
 * OS TEMAS DO NEWS (05/11/2026): o que liga um artigo a outro além da área.
 *
 * A categoria é larga demais para "leia também": "Investimentos" junta a
 * eleição, o PIB americano e a tabela do IR. A tag é o assunto de verdade, e
 * é ela que decide os relacionados (ver `artigosRelacionados`) e ganha uma
 * página própria em /novare-news/tag/<chave>.
 *
 * ⚠️ VOCABULÁRIO FECHADO, de propósito. Tag escrita à mão em cada artigo
 * vira "Selic", "selic" e "Taxa Selic" em três meses — três páginas finas
 * para o mesmo assunto. Aqui a chave é tipada: erro de digitação não compila.
 * Tag nova entra nesta lista primeiro, e só faz sentido com dois artigos ou
 * mais (com um só, a página da tag é uma lista de um item).
 */
export const TAGS = {
  "eleicoes-2026": "Eleições 2026",
  "selic-e-juros": "Selic e juros",
  inflacao: "Inflação",
  "renda-fixa": "Renda fixa",
  "tesouro-direto": "Tesouro Direto",
  bolsa: "Bolsa",
  dolar: "Dólar",
  "economia-americana": "Economia americana",
  indicadores: "Indicadores econômicos",
  "imposto-de-renda": "Imposto de Renda",
  "salario-e-clt": "Salário e CLT",
  financiamento: "Financiamento",
  imoveis: "Imóveis e aluguel",
  "reserva-de-emergencia": "Reserva de emergência",
  orcamento: "Orçamento",
  "planejamento-financeiro": "Planejamento financeiro",
  comportamento: "Comportamento e decisão",
  "consultoria-independente": "Consultoria independente",
  "inteligencia-artificial": "Inteligência artificial",
  diversificacao: "Diversificação",
  rentabilidade: "Rentabilidade real",
  "novidades-da-novare": "Novidades da Novare",
} as const;

export type TagArtigo = keyof typeof TAGS;

/**
 * O link de "fonte preferida" do Google para a Novare — o botão que faz as
 * matérias da casa subirem nas Principais Notícias de quem marcou.
 *
 * ⚠️ VAZIO DE PROPÓSITO (05/11/2026). O link só vale para site que o Google
 * já trata como fonte de notícias, e a Novare ainda não tem um confirmado.
 * Link que leva a uma tela de "fonte não encontrada" é pior que nenhum.
 * Quando existir, é só colocar aqui: o bloco "Acompanhe a Novare no Google"
 * aparece sozinho no fim de cada artigo.
 */
export const GOOGLE_FONTE_PREFERIDA: string | null = null;

/**
 * Os blocos que um artigo pode ter além do parágrafo.
 *
 * Deliberadamente POUCOS. Cada tipo aqui é uma decisão de layout que o autor
 * não precisa tomar de novo a cada texto — e cada tipo a mais é uma forma a
 * mais de dois artigos da mesma casa não se parecerem.
 *
 * ⚠️ NÃO EXISTE BLOCO DE HTML LIVRE, de propósito. Ele resolveria qualquer
 * caso futuro e destruiria a consistência: em três meses metade do acervo
 * teria estilo próprio, e o dia de mudar a tipografia viraria uma caçada.
 */
export type BlocoArtigo =
  /** Subtítulo de seção. Vira <h2> e entra no sumário do artigo. */
  | { tipo: "titulo"; texto: string }
  /** Lista de itens. `ordenada` troca os marcadores por números. */
  | { tipo: "lista"; itens: string[]; ordenada?: boolean }
  /** A frase que o artigo quer que fique. Uma por texto, no máximo duas. */
  | { tipo: "destaque"; texto: string }
  /**
   * Um gráfico ou tabela desenhado em SVG, no corpo do texto.
   *
   * ⚠️ É SVG INLINE, NÃO IMAGEM. Gráfico exportado como PNG fica borrado no
   * retina, pesa dez vezes mais, não acompanha o tema e some do print quando
   * a imagem não carrega. E, principalmente: número em PNG não pode ser
   * conferido nem corrigido — vira captura de uma conta que ninguém mais
   * consegue refazer.
   */
  | { tipo: "grafico"; nome: string; legenda?: string }
  /** Tabela simples. Rola na horizontal no celular em vez de encolher. */
  | {
      tipo: "tabela";
      cabecalho: string[];
      linhas: string[][];
      legenda?: string;
    }
  /**
   * Um vídeo do YouTube no meio do texto (05/11/2026).
   *
   * Usa o `PreviaYoutube` da casa: até o toque é só a capa, e o player
   * (youtube-nocookie) não carrega — nada de cookie do Google nem de 1 MB de
   * script para quem não vai assistir.
   *
   * ⚠️ SÓ COM ID DE VÍDEO REAL, publicado no canal. Id inventado vira uma
   * capa cinza com botão de play que não toca nada.
   */
  | { tipo: "video"; youtubeId: string; titulo: string }
  /**
   * Uma chamada no meio do texto (05/11/2026): para a ferramenta, o eBook ou
   * o produto que resolve o trecho que a pessoa acabou de ler.
   *
   * ⚠️ UMA POR ARTIGO, NO MÁXIMO, e nunca antes do segundo subtítulo. O
   * artigo já termina na ferramenta (`ferramenta`); a chamada do meio existe
   * para quem não vai chegar ao fim — não para transformar o texto em vitrine.
   * E continua valendo a regra da CVM do topo deste arquivo: aponta para
   * ferramenta ou serviço da casa, nunca para um ativo.
   */
  | { tipo: "cta"; titulo: string; texto: string; href: string; rotulo: string };

export type Artigo = {
  slug: string;
  titulo: string;
  resumo: string;
  /** Reaproveita as áreas do catálogo: mesma categoria, mesmo lugar. */
  categoria: Familia;
  data: string; // ISO
  /**
   * Quando o texto foi revisto DEPOIS de publicado (ISO). Só se preenche
   * quando o conteúdo mudou de verdade — número corrigido, trecho novo —, e
   * vai para o `dateModified` dos dados estruturados. Data mexida sem
   * mudança é o que o Google chama de falsa atualização.
   */
  atualizado?: string;
  /**
   * Quem assina: uma chave de `AUTORES` (lib/autores.ts). Sem o campo, é a
   * Equipe Novare. ⚠️ Só se põe nome de pessoa em texto que ela escreveu.
   */
  autor?: ChaveAutor;
  /** Os assuntos do texto, do vocabulário fechado de `TAGS`. Dois ou três. */
  tags?: TagArtigo[];
  tempoLeituraMin: number;
  /**
   * A capa do artigo, em /public/news, uma por slug.
   *
   * Antes eram as MESMAS imagens dos cards de aplicativo: 24 matérias
   * dividindo 13 artes, algumas repetidas três vezes — e a mesma foto
   * aparecendo ora como capa de reportagem, ora como card de ferramenta.
   * Publicação que reusa a arte do produto não parece publicação.
   */
  capa: string;
  destaque?: boolean;
  /**
   * O corpo do artigo.
   *
   * ⚠️ STRING CONTINUA SENDO PARÁGRAFO, e isso não é detalhe: os 24 artigos
   * escritos antes de 23/09/2026 usam `string[]` puro, e nenhum deles
   * precisou ser tocado quando os blocos entraram. Formato novo que obriga a
   * reescrever o acervo é formato que não se adota.
   *
   * Os blocos existem porque o corpo só tinha parágrafo: um texto de nove
   * minutos virava vinte e dois parágrafos seguidos, sem subtítulo para
   * respirar, sem lista para enumerar e sem gráfico para mostrar a conta. Na
   * prática isso limitava o que a casa conseguia publicar — matéria curta
   * passava, análise longa não.
   */
  corpo: (string | BlocoArtigo)[];
  /** A ferramenta que resolve o que o artigo acabou de explicar. */
  ferramenta: { slug: string; nome: string; href: string; externo?: boolean };
  /**
   * De onde vieram os NÚMEROS do texto, quando não são da casa.
   *
   * ⚠️ É UM CAMPO, E NÃO UM LINK NO MEIO DO CORPO, pelo mesmo motivo de não
   * existir bloco de HTML livre: a fonte aparece sempre no mesmo lugar e do
   * mesmo jeito, no fim da matéria. Nasceu (19/10/2026) com os quatro
   * explicadores escritos a partir de dados publicados pela Nord, parceira
   * técnica da Novare.
   *
   * ⚠️ O TEXTO É DA NOVARE; a fonte é de onde saíram os dados. Matéria de
   * terceiro não se cola aqui — se escreve uma explicação própria, na
   * linguagem da casa, e se credita de onde vieram os números. Copiar o
   * texto alheio seria problema de direito autoral, e conteúdo duplicado o
   * Google enterra.
   */
  fonte?: { nome: string; titulo: string; href: string; data: string };
};

export const ARTIGOS: Artigo[] = [
  /* ── A LEVA DE 21/11/2026: três da Nord + cinco do site da Novare ────────
     O Jefferson pediu para "subir no Hub" quatro matérias da Nord e cinco
     textos do site novareinvestimentos.com.

     ⚠️ NORD: a regra de sempre — texto da Novare, números creditados em
     `fonte`. A Nord dá nota às ações ("Neutra" para a Nvidia; "preferência"
     por um dos bancos) e isso NÃO entra: recomendar ação é atividade de
     analista credenciado na CVM. As duas viraram explicador (P/L de hoje ×
     P/L projetado; armadilha de valor). A renúncia de Jensen Huang entra
     como fato, sem os detalhes pessoais do caso. O Focus não virou matéria
     nova: a de 19/10 foi ATUALIZADA (ver `atualizado` nela).

     ⚠️ SITE DA NOVARE: RESUMO + LINK, NUNCA O TEXTO INTEIRO. O mesmo texto
     nos dois sites faria o Hub competir no Google com o próprio site —
     justamente nas páginas de Sumaré e Hortolândia, feitas para a busca
     local. O guia completo fica lá (bloco `cta` + `fonte`).

     ⚠️ O site descreve a relação com a CVM de jeitos diferentes (Sumaré:
     "autorizada pela CVM"; outras: "parceira contratual da Nord Wealth").
     Aqui não se afirma registro da Novare: fala-se da regra (consultoria é
     regulada pela CVM, confira o cadastro) e da parceria com a Nord, como no
     resto do Hub. Números sem fonte do site (o custo médio de "1,30% ao ano",
     o crescimento de 22% da categoria) ficaram de fora. */
  {
    slug: "nvidia-sem-o-fundador-o-que-o-preco-ja-embute",
    titulo: "Nvidia sem o fundador: o que o preço da ação já embute",
    resumo:
      "Jensen Huang deixou o comando da Nvidia em 11 de novembro. Para entender o que muda para a ação, vale olhar duas contas que dizem coisas bem diferentes: o lucro de hoje e o lucro que o mercado espera.",
    categoria: "investimentos",
    tags: ["bolsa", "inteligencia-artificial", "economia-americana"],
    data: "2026-11-21",
    tempoLeituraMin: 5,
    capa: "/news/nvidia-sem-o-fundador-o-que-o-preco-ja-embute.webp",
    corpo: [
      "Em 11 de novembro, Jensen Huang renunciou ao cargo de CEO e à cadeira no conselho da Nvidia, a empresa que cofundou em 1993 e que virou a principal fornecedora de chips para inteligência artificial. A saída do fundador de uma empresa desse tamanho levanta a pergunta que todo investidor faz nessas horas: a ação ficou barata ou cara?",
      "A resposta depende de qual lucro você coloca na conta.",
      { tipo: "titulo", texto: "Da placa de vídeo ao centro da IA" },
      "Em poucos anos, a empresa que fazia placas de vídeo para games passou a vender o equipamento que treina e roda os modelos de inteligência artificial. Os números mostram o tamanho da virada:",
      {
        tipo: "tabela",
        cabecalho: ["", "2022", "2026"],
        linhas: [
          ["Receita", "US$ 26,9 bi", "US$ 215,9 bi"],
          ["Lucro operacional", "US$ 10,0 bi", "US$ 130,4 bi"],
          ["Margem operacional", "37,3%", "60,4%"],
        ],
        legenda: "Anos fiscais da Nvidia. Dados compilados pela Nord Investimentos.",
      },
      { tipo: "titulo", texto: "Duas contas, duas respostas" },
      "O indicador mais usado para dizer se uma ação está cara é o P/L: o preço da ação dividido pelo lucro por ação. Um P/L de 30 quer dizer, grosso modo, que o preço equivale a 30 anos do lucro atual.",
      "Pelo lucro do ano fiscal de 2026, já realizado, a Nvidia negocia a cerca de 34,8 vezes. Pelo lucro que os analistas esperam para o ano seguinte, a cerca de 17,8 vezes — e o múltiplo cai ainda mais nos anos depois, porque a projeção é de lucro crescendo muito rápido.",
      {
        tipo: "tabela",
        cabecalho: ["Ano fiscal", "Lucro líquido ajustado", "P/L aproximado"],
        linhas: [
          ["2026 (realizado)", "US$ 117 bi", "34,8x"],
          ["2027 (projeção)", "US$ 227 bi", "17,8x"],
          ["2028 (projeção)", "US$ 382 bi", "10,5x"],
          ["2029 (projeção)", "US$ 509 bi", "7,8x"],
        ],
        legenda: "Projeções do consenso de mercado (Bloomberg), com cálculos da Nord. Projeção não é garantia.",
      },
      { tipo: "destaque", texto: "Uma ação que parece barata pelo lucro de amanhã só é barata se o amanhã acontecer. O P/L projetado já embute o crescimento — e cobra caro se ele não vier." },
      { tipo: "titulo", texto: "O que pode fazer a projeção não se confirmar" },
      {
        tipo: "lista",
        itens: [
          "Clientes virando concorrentes: Google, Amazon e Microsoft, que estão entre os maiores compradores, desenvolvem chips próprios.",
          "A vantagem do software: parte da força da Nvidia está no CUDA, o conjunto de ferramentas que prende os programadores aos chips dela. Num teste citado pela Nord, a Anthropic adaptou o seu modelo de IA, o Claude, a chips da AMD em cerca de três dias — trabalho que levaria de 6 a 12 meses pelo caminho tradicional. Se essa barreira cair, a concorrência fica mais fácil.",
          "A troca de comando: a saída do fundador traz risco de execução, mesmo numa empresa com estrutura grande.",
          "O retorno dos data centers: as empresas estão investindo fortunas em infraestrutura de IA. Se esse dinheiro demorar a dar retorno, as encomendas podem desacelerar.",
        ],
      },
      { tipo: "titulo", texto: "O que levar disso para qualquer ação" },
      "A Nvidia é um bom exemplo de uma regra que vale para qualquer empresa: o preço de hoje já carrega uma aposta sobre o futuro. A pergunta útil não é “a empresa é boa?” — quase sempre é — e sim “quanto do futuro já está no preço, e o que acontece se ele vier menor?”.",
      "Este texto não é recomendação de compra ou venda. Ação de uma única empresa, ainda mais em outra moeda, pede que se pense também no tamanho da posição dentro da carteira.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Nvidia (NVDA) sem Jensen Huang: vale comprar as ações?",
      href: "https://www.nordinvestimentos.com.br/blog/nvidia-nvda-sem-jensen-huang-vale-comprar-as-acoes/",
      data: "2026-11-15",
    },
  },
  {
    slug: "acao-barata-pode-ser-armadilha-itau-e-banco-do-brasil",
    titulo: "Ação barata pode ser armadilha: o que os balanços do Itaú e do Banco do Brasil ensinam",
    resumo:
      "O Banco do Brasil negocia a cerca de 8 vezes o lucro, abaixo do Itaú. Parece pechincha — até você olhar o que aconteceu com o lucro no trimestre.",
    categoria: "investimentos",
    tags: ["bolsa", "comportamento"],
    data: "2026-11-21",
    tempoLeituraMin: 5,
    capa: "/news/acao-barata-pode-ser-armadilha-itau-e-banco-do-brasil.webp",
    corpo: [
      "Itaú Unibanco (ITUB4) e Banco do Brasil (BBAS3) estão entre as ações mais comuns na carteira do investidor brasileiro, e os dois acabam de divulgar os resultados do 3º trimestre de 2026. Pelo preço, o Banco do Brasil parece o mais barato dos dois. Pelo balanço, a história é outra.",
      { tipo: "titulo", texto: "O trimestre lado a lado" },
      {
        tipo: "tabela",
        cabecalho: ["3º trimestre de 2026", "Itaú", "Banco do Brasil"],
        linhas: [
          ["Lucro líquido", "R$ 12,6 bi (+6%)", "R$ 1,27 bi (−66,5%)"],
          ["Retorno sobre o patrimônio (ROE)", "23,6%", "2,8%"],
          ["Inadimplência", "2,0%", "6,08%"],
          ["Carteira de crédito", "R$ 1,54 tri (+10%)", "R$ 1,31 tri (+2%)"],
          ["Projeção de lucro para 2026", "Mantida", "Cortada: de R$ 18–22 bi para R$ 9–11 bi"],
        ],
        legenda: "Variações contra o mesmo trimestre de 2025; inadimplência pelo critério que cada banco divulga. Dados dos bancos, compilados pela Nord Investimentos.",
      },
      "No Banco do Brasil, o problema veio do crédito: a inadimplência chegou a 6,92% no agronegócio e a 9,14% na pessoa física, e o banco precisou reservar muito mais dinheiro para cobrir perdas. Com isso, também reduziu a parte do lucro que distribui aos acionistas (de 30% para 25% em 2026 e 2027) e cancelou os proventos previstos para novembro.",
      { tipo: "titulo", texto: "Por que o P/L baixo engana" },
      "O P/L compara o preço da ação com o lucro. O Banco do Brasil negocia a cerca de 8 vezes o lucro e à metade do valor patrimonial (P/VP de 0,5); o Itaú, a cerca de 9 vezes. Pela régua, um parece mais barato que o outro.",
      "Só que o P/L usa um lucro que pode estar mudando. Se o lucro cai pela metade, o mesmo preço passa a equivaler ao dobro de anos de lucro — e o “barato” some. É o que o mercado chama de armadilha de valor (value trap): a ação parece barata porque o negócio está piorando, e não porque o mercado se esqueceu dela.",
      { tipo: "destaque", texto: "Barato e caro não estão no preço. Estão na relação entre o preço e o que a empresa vai conseguir lucrar daqui para a frente." },
      { tipo: "titulo", texto: "O que olhar antes do múltiplo" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "O lucro está subindo, estável ou caindo? Múltiplo baixo com lucro em queda é sinal de alerta, não de oportunidade.",
          "O ROE: quanto a empresa gera de lucro sobre o próprio patrimônio. 23,6% e 2,8% são negócios em momentos muito diferentes.",
          "A qualidade do crédito, no caso de bancos: inadimplência subindo costuma vir antes de lucro caindo.",
          "O que a própria empresa projeta: corte de projeção é a empresa dizendo que o ano vai ser pior do que ela imaginava.",
          "Os dividendos: rendimento alto calculado sobre dividendos que podem ser cortados é promessa, não fato.",
        ],
      },
      "Nada disso diz qual ação comprar ou vender, e este texto não faz essa recomendação. O ponto é outro: preço baixo é o começo da análise, não a conclusão.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Itaú (ITUB4) ou Banco do Brasil (BBAS3): qual banco é melhor para investir?",
      href: "https://www.nordinvestimentos.com.br/blog/itub4-ou-bbas3-qual-banco-e-melhor-para-investir/",
      data: "2026-11-14",
    },
  },
  {
    slug: "vendas-no-varejo-o-que-o-consumo-diz-sobre-os-juros",
    titulo: "Varejo sobe 0,2% em setembro: o que o consumo diz sobre os juros",
    resumo:
      "As vendas no varejo surpreenderam: o mercado esperava queda e veio alta. Por dentro, porém, o número mostra um consumo andando de lado — e não muda a expectativa para a Selic.",
    categoria: "investimentos",
    tags: ["indicadores", "selic-e-juros"],
    data: "2026-11-21",
    tempoLeituraMin: 4,
    capa: "/news/vendas-no-varejo-o-que-o-consumo-diz-sobre-os-juros.webp",
    corpo: [
      "Todo mês o IBGE publica a Pesquisa Mensal de Comércio, a PMC, que mede quanto o varejo vendeu, já descontada a inflação. É um dos termômetros mais diretos do consumo das famílias — e consumo é o que o Banco Central observa para saber se a economia está aquecida demais para os juros caírem.",
      { tipo: "titulo", texto: "O que veio em setembro" },
      "As vendas subiram 0,2% em relação a agosto, quando o mercado esperava queda de 0,4%. Contra setembro do ano passado, a alta foi de 1,7%. Cinco das oito atividades pesquisadas cresceram.",
      {
        tipo: "tabela",
        cabecalho: ["Atividade", "Setembro (contra agosto)"],
        linhas: [
          ["Informática e comunicação", "+7,6%"],
          ["Combustíveis", "+2,8%"],
          ["Vestuário e calçados", "+2,5%"],
          ["Supermercados", "−0,5%"],
          ["Móveis e eletrodomésticos", "−2,6%"],
        ],
        legenda: "Pesquisa Mensal de Comércio (IBGE), setembro de 2026: as principais altas e quedas.",
      },
      "Móveis e eletrodomésticos caíram pela terceira vez seguida — o IBGE atribui parte disso ao fechamento de lojas físicas — e, em 12 meses, recuam 12,3%, a maior queda desde 2022. Supermercados também caíram pelo terceiro mês.",
      { tipo: "titulo", texto: "Surpresa boa, consumo de lado" },
      "A alta veio acima do esperado, mas é pequena. O varejo acumula 1,7% de crescimento em 2026 e segue 1% abaixo do recorde de março: as altas de agosto e setembro recuperaram menos da metade do que se perdeu em julho. No varejo ampliado, que inclui veículos e material de construção, a alta do mês também foi de 0,2%, com veículos caindo 1,5% e material de construção, 4,6%.",
      { tipo: "destaque", texto: "Os setores que dependem de crédito — móveis, eletrodomésticos, veículos, construção — são os que mais caem. É o juro alto aparecendo onde se compra a prazo." },
      { tipo: "titulo", texto: "E os juros?" },
      "Na reunião de 4 de novembro, o Copom interrompeu os cortes e manteve a Selic em 13,75%, com a inflação projetada para 2026 ainda acima do teto da meta. O mercado não espera novos cortes neste ano, e um varejo andando de lado não muda essa leitura. A próxima decisão é em 9 de dezembro.",
      "Para quem investe, juro parado em patamar alto mantém o pós-fixado rendendo bem por mais tempo. Para quem pensa em financiar uma compra grande, o recado é o oposto: o crédito segue caro.",
    ],
    ferramenta: {
      slug: "calendario-economico",
      nome: "Ver as datas do Copom e dos próximos indicadores",
      href: "/calendario-economico",
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Vendas no varejo sobem 0,2% em setembro e contrariam expectativa de queda, mostra IBGE",
      href: "https://www.nordinvestimentos.com.br/blog/vendas-no-varejo-hoje/",
      data: "2026-11-13",
    },
  },
  {
    slug: "consultoria-de-investimentos-em-sumare",
    titulo: "Consultoria de investimentos em Sumaré: como escolher e o que perguntar antes de contratar",
    resumo:
      "Muita gente que já juntou patrimônio em Sumaré ainda decide tudo com o gerente do banco. Um guia curto do que separa consultoria de venda de produto — e das perguntas que mostram de que lado o profissional está.",
    categoria: "investimentos",
    tags: ["consultoria-independente", "planejamento-financeiro"],
    data: "2026-11-21",
    tempoLeituraMin: 4,
    capa: "/news/consultoria-de-investimentos-em-sumare.webp",
    corpo: [
      "Sumaré é uma das maiores cidades da Região Metropolitana de Campinas, com uma economia movida por indústria, comércio e muitos pequenos e médios empresários. Mesmo assim, boa parte de quem já juntou patrimônio na cidade tem um único conselheiro financeiro: o gerente do banco.",
      "Nada contra o gerente. O ponto é o arranjo: quem é remunerado pela instituição que fabrica o produto tem um incentivo embutido na recomendação.",
      { tipo: "titulo", texto: "Consultor, assessor e gerente não são a mesma coisa" },
      {
        tipo: "lista",
        itens: [
          "Gerente de banco: funcionário da instituição, oferece os produtos da casa e costuma ter metas de venda.",
          "Assessor de investimentos: representa uma corretora e pode ser remunerado pelos produtos que distribui.",
          "Consultor de investimentos: analisa o seu caso e recomenda o que faz sentido para o seu objetivo. No modelo sem comissão (fee-only), é pago só por você.",
        ],
      },
      { tipo: "titulo", texto: "Como contratar, em seis passos" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Confira o registro: consultoria de valores mobiliários é atividade regulada pela CVM, e o cadastro de quem pode exercê-la é público, no site da CVM.",
          "Pergunte como o profissional é remunerado — e se recebe algo de banco, corretora ou emissor.",
          "Peça a análise de perfil (suitability): recomendação feita sem conhecer o seu perfil de risco e o seu prazo não é recomendação.",
          "Entenda o que está incluído: só a carteira, ou também imposto, sucessão e planejamento?",
          "Compare duas ou três opções. O diagnóstico inicial costuma ser gratuito.",
          "Leia o contrato com atenção: escopo, custo e como encerrar.",
        ],
      },
      {
        tipo: "cta",
        titulo: "O guia completo está no site da Novare",
        texto: "Com o que perguntar antes de fechar, a diferença entre atendimento presencial e por vídeo e um capítulo para o empresário de Sumaré.",
        href: "https://novareinvestimentos.com/consultoria-de-investimentos-em-sumare/",
        rotulo: "Ler o guia completo",
      },
      { tipo: "titulo", texto: "Para o empresário, o cuidado é dobrado" },
      "Quem tem empresa costuma misturar o caixa do negócio com o dinheiro da família. Antes de escolher investimento, vale separar as duas coisas, montar uma reserva pessoal proporcional à oscilação do faturamento e acertar com o contador como o dinheiro sai da empresa: pró-labore ou distribuição de lucros.",
      { tipo: "destaque", texto: "A primeira pergunta para qualquer consultor não é quanto ele rende. É quem paga o salário dele." },
      "Presencial ou por vídeo, a qualidade da consultoria está no método e na independência, não na distância. A Novare atende Sumaré e região nos dois formatos, sem comissão de banco ou corretora.",
    ],
    ferramenta: {
      slug: "consultoria-diagnostico",
      nome: "Agendar o diagnóstico gratuito",
      href: "https://diagnostico.novareapp.com.br/gratuito",
      externo: true,
    },
    fonte: {
      nome: "Novare Investimentos",
      titulo: "Consultoria de Investimentos em Sumaré: Como Contratar?",
      href: "https://novareinvestimentos.com/consultoria-de-investimentos-em-sumare/",
      data: "2026-10-13",
    },
  },
  {
    slug: "consultoria-de-investimentos-em-hortolandia",
    titulo: "Consultoria de investimentos em Hortolândia: o que verificar antes de contratar",
    resumo:
      "A cidade cresceu e o patrimônio das famílias também, mas a oferta de consultoria independente na região ainda é pequena. O que olhar para não trocar um vendedor por outro.",
    categoria: "investimentos",
    tags: ["consultoria-independente", "planejamento-financeiro"],
    data: "2026-11-21",
    tempoLeituraMin: 4,
    capa: "/news/consultoria-de-investimentos-em-hortolandia.webp",
    corpo: [
      "Hortolândia, emancipada de Sumaré em 1991, tem cerca de 250 mil habitantes e um PIB por pessoa acima da média do estado de São Paulo, segundo o IBGE. É uma cidade de renda formal, indústria e serviços — e de muita gente que já acumulou algum patrimônio sem nunca ter tido um plano para ele.",
      { tipo: "titulo", texto: "O custo que não aparece no extrato" },
      "Quem investe pelo banco ou por assessor comissionado costuma pagar mais do que imagina: taxa de administração de fundos, taxa de performance e a remuneração que a instituição recebe por distribuir o produto. Nada disso chega como boleto — sai do rendimento.",
      "Desde novembro de 2024, a Resolução CVM 179 obriga as instituições a informar quanto ganham com os valores mobiliários que você compra por elas. Vale ler esse extrato com atenção, porque ele mostra o tamanho do custo embutido. Só que nem tudo entra: CDB, LCI e LCA ficam fora dessa regra.",
      { tipo: "titulo", texto: "Três formas de pagar uma consultoria" },
      {
        tipo: "lista",
        itens: [
          "Percentual sobre o patrimônio, em geral entre 0,5% e 1,5% ao ano.",
          "Valor fixo mensal, mais comum para quem ainda está construindo patrimônio.",
          "Por hora ou por projeto, para uma decisão pontual, como revisar a carteira ou planejar uma venda.",
        ],
      },
      "Qualquer que seja o formato, o que importa é que o valor seja claro, combinado por escrito, e que seja o único — sem comissão escondida do outro lado.",
      {
        tipo: "cta",
        titulo: "O guia completo está no site da Novare",
        texto: "Com a comparação entre gerente, assessor e consultor, as etapas do atendimento e para quem a consultoria faz mais sentido em Hortolândia.",
        href: "https://novareinvestimentos.com/consultoria-de-investimentos-em-hortolandia/",
        rotulo: "Ler o guia completo",
      },
      { tipo: "titulo", texto: "O que verificar antes de assinar" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "O registro na CVM de quem presta a consultoria — a consulta é pública, no site da CVM.",
          "Como o profissional é remunerado, por escrito, e se recebe algo de terceiros.",
          "Se a recomendação vem depois de um diagnóstico do seu perfil, dos seus objetivos e do seu fluxo de caixa — e não antes.",
          "Se as ordens dependem da sua aprovação. O consultor recomenda; quem decide e executa é você, na corretora que escolher.",
        ],
      },
      { tipo: "destaque", texto: "Trocar o gerente por um consultor comissionado é trocar um vendedor por outro. O que muda o jogo é quem paga a conta da recomendação." },
      "A Novare atende Hortolândia presencialmente, na Rua Carlos Roberto de Mello, 475, sala 503, ou por vídeo, sem comissão de banco ou corretora.",
    ],
    ferramenta: {
      slug: "consultoria-diagnostico",
      nome: "Agendar o diagnóstico gratuito",
      href: "https://diagnostico.novareapp.com.br/gratuito",
      externo: true,
    },
    fonte: {
      nome: "Novare Investimentos",
      titulo: "Consultoria de Investimentos em Hortolândia: Guia para Investir com Estratégia na RMC",
      href: "https://novareinvestimentos.com/consultoria-de-investimentos-em-hortolandia/",
      data: "2026-11-06",
    },
  },
  {
    slug: "o-que-faz-um-consultor-de-investimentos-independente",
    titulo: "O que faz um consultor de investimentos independente — e como reconhecer um de verdade",
    resumo:
      "Não vende produto, não executa ordem e não ganha comissão. Então o que ele entrega? Seis coisas — e três perguntas que separam o independente de verdade de quem só usa a palavra.",
    categoria: "investimentos",
    tags: ["consultoria-independente", "planejamento-financeiro"],
    data: "2026-11-21",
    tempoLeituraMin: 4,
    capa: "/news/o-que-faz-um-consultor-de-investimentos-independente.webp",
    corpo: [
      "“Independente” virou palavra de propaganda no mercado financeiro. Na prática, quer dizer uma coisa bem específica: o consultor não tem vínculo com banco, corretora ou distribuidora, e é pago só pelo cliente. A consultoria de valores mobiliários é uma atividade regulada pela CVM, pela Resolução CVM 19.",
      "Isso também define o que ele não faz: não vende produto e não executa ordens. Quem compra e vende é você, na corretora que escolher, a partir da recomendação.",
      { tipo: "titulo", texto: "O que ele entrega" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Diagnóstico do patrimônio inteiro: onde está cada real, quanto custa e quanto rende de verdade.",
          "Plano com objetivos concretos — aposentadoria, imóvel, estudo dos filhos —, cada um com prazo e valor.",
          "Escolha de produtos sem conflito: o critério é o seu objetivo, não a comissão que o produto paga.",
          "Revisão periódica: a carteira muda porque a vida muda, e porque o mercado muda.",
          "Olhar tributário integrado à carteira, junto com o contador.",
          "Planejamento sucessório, para quem precisa, junto com o advogado.",
        ],
      },
      { tipo: "titulo", texto: "Consultor ou assessor?" },
      {
        tipo: "tabela",
        cabecalho: ["", "Assessor de investimentos", "Consultor independente"],
        linhas: [
          ["Representa", "A corretora", "O cliente"],
          ["Quem paga", "Comissões dos produtos e da corretora", "Só o cliente"],
          ["Vende produto", "Sim", "Não"],
          ["Ordens", "Pode transmiti-las à corretora", "Não executa: o cliente executa"],
        ],
        legenda: "As duas são atividades regulamentadas pela CVM. A diferença está em quem remunera — e, portanto, em para quem o profissional trabalha.",
      },
      {
        tipo: "cta",
        titulo: "O texto completo está no site da Novare",
        texto: "Com para quem o consultor independente faz mais sentido — empresário, profissional liberal, quem recebeu uma herança — e o que o crescimento da categoria diz sobre o mercado.",
        href: "https://novareinvestimentos.com/o-que-um-consultor-de-investimento-independente-faz/",
        rotulo: "Ler o texto completo",
      },
      { tipo: "titulo", texto: "Três perguntas para reconhecer um de verdade" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Qual é o seu registro na CVM? A consulta é pública e leva um minuto no site da CVM.",
          "Como você é remunerado, e recebe algo de quem emite ou distribui os produtos que recomenda?",
          "Posso ver o contrato antes de qualquer recomendação?",
        ],
      },
      { tipo: "destaque", texto: "Independente de verdade é quem responde às três perguntas sem rodeio — e põe as respostas no contrato." },
      "A Novare trabalha nesse modelo: sem comissão de banco, corretora ou seguradora, e com a parceria de research da Nord Investimentos.",
    ],
    ferramenta: {
      slug: "consultoria-diagnostico",
      nome: "Agendar o diagnóstico gratuito",
      href: "https://diagnostico.novareapp.com.br/gratuito",
      externo: true,
    },
    fonte: {
      nome: "Novare Investimentos",
      titulo: "O que um Consultor de Investimento Independente Faz?",
      href: "https://novareinvestimentos.com/o-que-um-consultor-de-investimento-independente-faz/",
      data: "2026-10-21",
    },
  },
  {
    slug: "gestao-patrimonial-o-que-e-quem-precisa",
    titulo: "Gestão patrimonial: o que é, quem precisa e como contratar sem errar",
    resumo:
      "Não é só para quem tem R$ 10 milhões, e não é o mesmo que escolher investimentos. É olhar tudo junto — bens, dívidas, impostos e sucessão — antes que os pedaços comecem a brigar entre si.",
    categoria: "investimentos",
    tags: ["planejamento-financeiro", "consultoria-independente"],
    data: "2026-11-21",
    tempoLeituraMin: 5,
    capa: "/news/gestao-patrimonial-o-que-e-quem-precisa.webp",
    corpo: [
      "Gestão patrimonial é cuidar do patrimônio como um todo: investimentos, imóveis, empresa, dívidas, impostos e o que acontece com tudo isso numa sucessão. A gestão de investimentos é uma parte dela — a mais visível, mas não a única.",
      { tipo: "titulo", texto: "As quatro frentes" },
      {
        tipo: "lista",
        itens: [
          "Proteção: reserva, seguros e liquidez para não precisar vender no pior momento.",
          "Crescimento: a carteira de investimentos, alinhada a objetivos e prazos.",
          "Eficiência fiscal: pagar o imposto certo, na hora certa, pela estrutura certa.",
          "Sucessão: decidir antes como o patrimônio passa adiante, em vez de deixar a decisão para um inventário.",
        ],
      },
      { tipo: "titulo", texto: "Erros que aparecem quando ninguém olha o conjunto" },
      {
        tipo: "lista",
        itens: [
          "Patrimônio espalhado em vários bancos, sem ninguém enxergando o total.",
          "Renda que cresce sem estrutura fiscal: paga-se mais imposto do que o necessário.",
          "Renda que oscila sem planejamento de liquidez.",
          "Imóvel tratado como investimento sem a conta real: um imóvel de R$ 500 mil alugado por R$ 2.000 rende 0,4% ao mês — antes do imposto, da manutenção e dos meses vazio.",
          "Sucessão deixada para depois.",
          "Produto financeiro vendido com o nome de gestão patrimonial.",
        ],
      },
      {
        tipo: "cta",
        titulo: "O guia completo está no site da Novare",
        texto: "Com cada modelo de gestão patrimonial em detalhe, os cinco passos para contratar e as perguntas mais frequentes sobre o serviço.",
        href: "https://novareinvestimentos.com/gestao-patrimonial/",
        rotulo: "Ler o guia completo",
      },
      { tipo: "titulo", texto: "Os modelos e para quem servem" },
      {
        tipo: "tabela",
        cabecalho: ["Modelo", "Patrimônio mínimo usual", "Como é pago"],
        linhas: [
          ["Banco private", "De R$ 3 a 10 milhões", "Taxas e spreads embutidos nos produtos"],
          ["Family office", "De R$ 20 a 30 milhões", "Taxa da estrutura"],
          ["Assessor de investimentos", "Nenhum", "Comissão dos produtos"],
          ["Consultoria independente", "Em geral, nenhum", "Só pelo cliente: percentual ou valor fixo"],
        ],
        legenda: "Faixas aproximadas, que variam de instituição para instituição.",
      },
      { tipo: "titulo", texto: "Como contratar sem errar" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Entenda como o profissional é remunerado, antes de tudo.",
          "Exija um diagnóstico antes de qualquer recomendação de produto.",
          "Confira se o trabalho vai além dos investimentos: imposto, imóveis, sucessão.",
          "Confirme se ele pode recomendar produtos de qualquer instituição.",
          "Peça clareza total sobre custo e entregas, por escrito.",
        ],
      },
      { tipo: "destaque", texto: "Quem cuida de um pedaço do patrimônio otimiza o pedaço. A gestão patrimonial existe para que alguém otimize o todo." },
      "Na Novare, a frente de investimentos é feita pela casa, sem comissão, e as frentes tributária, jurídica e imobiliária são coordenadas com especialistas de cada área.",
    ],
    ferramenta: {
      slug: "consultoria-diagnostico",
      nome: "Agendar o diagnóstico gratuito",
      href: "https://diagnostico.novareapp.com.br/gratuito",
      externo: true,
    },
    fonte: {
      nome: "Novare Investimentos",
      titulo: "Gestão Patrimonial para Investidores: o Que É, Quem Precisa e Como Contratar Sem Errar",
      href: "https://novareinvestimentos.com/gestao-patrimonial/",
      data: "2026-11-06",
    },
  },
  {
    slug: "investir-pelo-btg-o-que-olhar-antes",
    titulo: "Investir pelo BTG: o que a plataforma oferece e o que olhar antes",
    resumo:
      "Banco grande, prateleira enorme, renda fixa forte. Antes de abrir a conta, vale entender três pontos que quase ninguém explica — e por que a plataforma não responde a pergunta mais importante.",
    categoria: "investimentos",
    tags: ["renda-fixa", "consultoria-independente"],
    data: "2026-11-21",
    tempoLeituraMin: 4,
    capa: "/news/investir-pelo-btg-o-que-olhar-antes.webp",
    corpo: [
      "O BTG Pactual é um dos maiores bancos de investimento da América Latina e uma das plataformas mais completas do país para quem investe. A pergunta “vale a pena investir pelo BTG?” é comum, e a resposta honesta é que ela depende menos do banco e mais do que você vai fazer lá dentro.",
      { tipo: "titulo", texto: "O que a plataforma oferece" },
      {
        tipo: "lista",
        itens: [
          "Renda fixa: CDBs do próprio banco — pós-fixados, prefixados e atrelados à inflação — e acesso a CRIs, CRAs e debêntures.",
          "Fundos: centenas de fundos da gestora do banco e de outras casas.",
          "Fundos imobiliários e ações na B3.",
          "Conta em dólar para investir no exterior.",
        ],
      },
      { tipo: "titulo", texto: "Três pontos de atenção" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "O modelo de assessoria: o assessor ligado à plataforma pode ser remunerado pelos produtos que distribui, como fundos, previdência e seguros. Não é ilegal nem desonesto — mas é um incentivo que vale conhecer.",
          "Banco grande paga menos: o CDB de um banco do porte do BTG costuma render menos que o de bancos menores. A diferença existe porque o risco é diferente.",
          "Prateleira grande confunde: quanto mais opções, mais fácil escolher pelo rótulo, e não pelo objetivo.",
        ],
      },
      "Sobre o risco, vale saber o que o FGC cobre: CDBs, LCIs e LCAs, até R$ 250 mil por CPF em cada instituição, com limite total de R$ 1 milhão a cada quatro anos. Fundos, ações e debêntures ficam de fora — nesses, o risco é do próprio investimento.",
      {
        tipo: "cta",
        titulo: "A análise completa está no site da Novare",
        texto: "Com os detalhes da renda fixa, dos fundos e da conta global, e as perguntas mais frequentes sobre investir pelo BTG.",
        href: "https://novareinvestimentos.com/vale-a-pena-investir-no-banco-btg/",
        rotulo: "Ler a análise completa",
      },
      { tipo: "titulo", texto: "Plataforma e consultoria fazem coisas diferentes" },
      "A plataforma é onde o dinheiro fica e por onde as ordens passam. Ela não responde a pergunta que decide o resultado: o que comprar, quanto e por quanto tempo, no seu caso. Uma corretora boa com uma carteira mal montada continua sendo uma carteira mal montada.",
      { tipo: "destaque", texto: "Escolher o banco é escolher a loja. A decisão que mais pesa é o que vai para o carrinho." },
      "Este texto não é avaliação de crédito nem recomendação de produto. A ideia é que você abra qualquer conta — no BTG ou em outro lugar — sabendo o que perguntar.",
    ],
    ferramenta: {
      slug: "consultoria-diagnostico",
      nome: "Agendar o diagnóstico gratuito",
      href: "https://diagnostico.novareapp.com.br/gratuito",
      externo: true,
    },
    fonte: {
      nome: "Novare Investimentos",
      titulo: "Vale a Pena Investir no Banco BTG?",
      href: "https://novareinvestimentos.com/vale-a-pena-investir-no-banco-btg/",
      data: "2026-10-23",
    },
  },

  /* ── A QUARTA LEVA (03/11/2026), depois do 2º turno ──────────────────────
     Os TEMAS são os de quatro posts da Nord, mas aqui nada vem da Nord: nem
     texto nem número. O dono pediu os mesmos assuntos, e os textos de lá nem
     foram abertos — cada número saiu da fonte primária (IBGE/SIDRA, BEA, Fed,
     Tesouro Transparente, Focus do BC, B3 via imprensa econômica). Por isso o
     campo `fonte` credita a fonte oficial, e não a Nord.

     ⚠️ NÃO REPETEM AS MATÉRIAS DE 19/10. A do PIB americano explicou o que é
     "anualizado" com o 2º trimestre; a de depois do 1º turno falou do rali.
     Estas trazem o número novo e citam as anteriores pelo título.

     ⚠️ CONTINUAM SEM LADO POLÍTICO: o resultado entra como fato, e o que se
     discute é o que o mercado observa — contas públicas, inflação, juros. */
  {
    slug: "bolsa-depois-da-eleicao-o-que-2014-ensina",
    titulo: "Bolsa depois da eleição: o que 2014 ensina (e o que não ensina) sobre a queda de 2026",
    resumo:
      "O Ibovespa caiu quase 14% no dia seguinte ao 2º turno e já perdeu perto de 20%. Em 2014, o tombo do primeiro dia foi pequeno: o estrago de verdade veio devagar, ao longo de um ano. Entender a diferença ajuda a não decidir no susto.",
    categoria: "investimentos",
    tags: ["eleicoes-2026", "bolsa", "comportamento"],
    data: "2026-11-03",
    tempoLeituraMin: 6,
    capa: "/news/bolsa-depois-da-eleicao-o-que-2014-ensina.webp",
    corpo: [
      "Lula foi reeleito no 2º turno de 25 de outubro, com cerca de 51,8% dos votos válidos. No dia seguinte, o Ibovespa caiu 13,88% e fechou em 176.608 pontos. O circuit breaker, a pausa automática que a B3 aciona em quedas fortes, disparou pela primeira vez desde a pandemia. O dólar subiu mais de 8% num só dia e passou de R$ 5,40.",
      "E não parou aí. Na terça-feira, 3 de novembro, a bolsa fechou a sexta queda seguida, perto de 165,5 mil pontos: cerca de 19% abaixo do último pregão antes do 2º turno. O dólar foi a R$ 5,49, o nível mais alto desde o fim de 2025.",
      "Quem tem ações quer saber se isso é o começo de algo longo ou um exagero que passa. A eleição mais lembrada para essa comparação é a de 2014. Ela ensina bastante — mas não tudo.",
      { tipo: "titulo", texto: "O que aconteceu em 2014" },
      "Em 26 de outubro de 2014, Dilma Rousseff foi reeleita com pouco mais de 51% dos votos válidos. No dia seguinte, o Ibovespa chegou a cair 6,2% pela manhã e fechou em queda de 2,77%, aos 50.503 pontos. As ações da Petrobras perderam mais de 11%.",
      "Só que, na mesma semana, o índice virou e terminou com alta de 5,18%. Três dias depois da eleição, o Banco Central surpreendeu e subiu a Selic de 11% para 11,25%. Quem olhasse só para aquela semana diria que o susto tinha passado.",
      "Não tinha. O estrago de verdade veio devagar, ao longo do ano seguinte.",
      {
        tipo: "tabela",
        cabecalho: ["Quando", "Ibovespa", "O que estava acontecendo"],
        linhas: [
          ["27/10/2014, dia seguinte à eleição", "50.503 pontos (−2,77%)", "Reação ao resultado"],
          ["Primeira semana", "+5,18%", "Alívio rápido; Selic sobe para 11,25%"],
          ["Fim de 2014", "50.007 pontos", "O ano fecha com −2,91%"],
          ["Fim de 2015", "43.349 pontos (−13,31% no ano)", "Inflação de 10,67%, PIB −3,5%, Selic a 14,25%, perda do grau de investimento, dólar +48,5%"],
          ["Fim de 2016", "60.227 pontos (+38,93% no ano)", "Commodities sobem; a Selic começa a cair em outubro"],
        ],
        legenda: "Fontes: B3, IBGE, Banco Central e imprensa econômica da época.",
      },
      { tipo: "titulo", texto: "A lição que 2014 deixa" },
      "Em 2014, a bolsa não despencou por causa de um domingo. Ela caiu ao longo de 2015, à medida que as contas do governo não fecharam, a inflação passou de 10%, os juros subiram até 14,25% e a economia entrou em recessão. Do dia seguinte à eleição até o fim de 2015, o Ibovespa perdeu cerca de 14% — e quase nada disso aconteceu na primeira semana.",
      "A recuperação também não veio de um dia para o outro. Só em 2016, quando a expectativa para a inflação e os juros mudou, o índice subiu quase 39%.",
      { tipo: "destaque", texto: "O resultado da eleição dispara a reação. Quem decide se a queda fica é o que vem depois: as contas públicas, a inflação e os juros." },
      { tipo: "titulo", texto: "O que 2014 não ensina" },
      {
        tipo: "lista",
        itens: [
          "O tamanho: em 2014, o primeiro dia caiu 2,77%. Em 2026, caiu 13,88% — cinco vezes mais. Não é a mesma reação em escala maior: é outro tipo de movimento.",
          "O ponto de partida: entre os dois turnos de 2026, o Ibovespa tinha subido 6,75%, porque boa parte do mercado apostava no resultado oposto. Parte da queda é essa aposta sendo desfeita — o que, sozinho, não diz se o preço de hoje está caro ou barato.",
          "A economia de fundo: em 2014, o país já caminhava para a recessão. Em 2026, o desemprego está em 5,2%, perto da mínima da série, e a Selic, em 13,75%. Os riscos são outros, e a história não se repete no mesmo roteiro.",
          "A média do passado: de 1989 a 2022, a bolsa fechou a primeira semana depois da eleição em alta em oito de nove vezes. Em 2026, não fechou. Estatística de eleição tem poucos casos, e cada um tem a sua história.",
        ],
      },
      { tipo: "titulo", texto: "O que observar daqui para a frente" },
      "Em vez do placar de cada pregão, os sinais que pesaram em 2014 e voltam a pesar agora:",
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "As contas públicas: que metas o governo vai perseguir no novo mandato e quem vai conduzir a política econômica.",
          "Os juros: a decisão do Copom desta quarta-feira, 4 de novembro, e o que o comunicado disser sobre as próximas reuniões.",
          "A inflação: se a alta do dólar começar a aparecer nos preços, o espaço para cortar juros diminui.",
          "Os juros longos: quando as taxas dos títulos públicos de prazo longo param de subir, é sinal de que o mercado parou de exigir mais prêmio para financiar o país.",
        ],
      },
      "Para quem investe, a pergunta útil no meio da tempestade não é \"vendo ou fico?\". É se o dinheiro que está em ações pode ficar lá por anos, e se a parte da carteira em bolsa é a que você aguenta ver cair 20% sem mudar de planos. Se a resposta for não, o ajuste é na divisão da carteira — e essa decisão, tomada no susto, costuma sair cara.",
      "Por que algumas ações caem (e antes sobem) muito mais que o índice está explicado em \"Eleição e bolsa: por que algumas ações sobem (ou caem) muito mais que outras\", aqui no Novare News. E se a vontade de mexer vem mais da torcida que dos números, vale ler \"Você investe ou torce?\".",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Exame",
      titulo: "Investidor rejeita resultado das urnas e bolsa tem pior semana pós-eleição em 37 anos",
      href: "https://exame.com/invest/mercados/investidor-rejeita-resultado-das-urnas-e-bolsa-tem-pior-semana-pos-eleicao-em-37-anos/",
      data: "2026-10-30",
    },
  },
  {
    slug: "renda-fixa-depois-da-eleicao-juros-futuros-tesouro-e-cdi",
    titulo: "Renda fixa depois da eleição: o que aconteceu com os juros futuros, o Tesouro e o CDI",
    resumo:
      "Em uma semana, um prefixado de 2032 foi de 12,9% para 15,4% ao ano e perdeu cerca de 10% de preço. O pós-fixado mal sentiu. O que mudou, o que não mudou e o que observar antes de mexer.",
    categoria: "investimentos",
    tags: ["eleicoes-2026", "renda-fixa", "tesouro-direto", "selic-e-juros"],
    data: "2026-11-03",
    tempoLeituraMin: 6,
    capa: "/news/renda-fixa-depois-da-eleicao-juros-futuros-tesouro-e-cdi.webp",
    corpo: [
      "No último pregão antes do 2º turno, em 23 de outubro, o Tesouro Direto oferecia um prefixado com vencimento em 2032 a 12,90% ao ano. Na segunda-feira depois da eleição, a taxa foi a 15,78%. No fim da semana, estava em 15,38% — acima até dos 14,15% de antes do 1º turno.",
      "Em outras palavras: a queda de juros que veio depois do 1º turno, e que contamos em \"Prefixado ou IPCA+? O que muda na renda fixa em ano de eleição\", foi devolvida inteira em um dia.",
      { tipo: "titulo", texto: "O que aconteceu nos juros futuros" },
      "Os juros futuros, os contratos de DI negociados na B3, são a aposta do mercado para o CDI dos próximos anos. É deles que o Tesouro, os bancos e as empresas tiram a referência para remunerar os títulos novos.",
      "No dia 26, o DI para janeiro de 2031 saiu de 12,64% para 15,185% no fechamento: mais de 2,5 pontos num só dia. Pela manhã, chegou a encostar em 15,94%. Vários contratos bateram no limite de oscilação da B3, e a negociação precisou ser interrompida.",
      "O Tesouro Nacional cancelou os leilões de títulos prefixados e atrelados à inflação daquela semana e recomprou cerca de R$ 14,8 bilhões desses papéis no mesmo dia. É uma operação comum em dia de estresse: garante que exista comprador quando muita gente quer vender ao mesmo tempo.",
      { tipo: "titulo", texto: "As taxas do Tesouro Direto, antes e depois" },
      {
        tipo: "tabela",
        cabecalho: ["Título", "2/10 (antes do 1º turno)", "23/10 (antes do 2º turno)", "26/10", "30/10"],
        linhas: [
          ["Prefixado 2029", "13,83%", "12,77%", "15,40%", "14,89%"],
          ["Prefixado 2032", "14,15%", "12,90%", "15,78%", "15,38%"],
          ["IPCA+ 2035", "IPCA + 7,55%", "IPCA + 6,76%", "IPCA + 8,02%", "IPCA + 7,88%"],
          ["IPCA+ 2050", "IPCA + 7,06%", "IPCA + 6,48%", "IPCA + 7,64%", "IPCA + 7,27%"],
          ["Tesouro Selic 2029", "Selic + 0,05%", "Selic + 0,05%", "Selic + 0,05%", "Selic + 0,06%"],
        ],
        legenda: "Taxa de compra na abertura de cada dia, no Tesouro Direto. Fonte: Tesouro Transparente.",
      },
      { tipo: "titulo", texto: "Quanto isso mexeu no preço" },
      "Quando a taxa sobe, o título que você já tem passa a valer menos, porque os novos pagam mais. É a marcação a mercado. Veja o que aconteceu com o preço de venda antecipada de cada título entre 23 e 30 de outubro:",
      {
        tipo: "tabela",
        cabecalho: ["Título", "Variação do preço em uma semana"],
        linhas: [
          ["Prefixado 2032", "−10,3%"],
          ["IPCA+ 2035", "−8,3%"],
          ["IPCA+ 2050", "−15,9%"],
          ["Tesouro Selic 2029", "+0,2%"],
        ],
        legenda: "Preço unitário de recompra no Tesouro Direto, 23/10 contra 30/10/2026.",
      },
      "A tabela mostra a regra que vale para qualquer título: quanto mais longo o vencimento, maior o tombo quando as taxas sobem. O IPCA+ 2050 perdeu mais que o prefixado 2032 mesmo com uma alta de taxa menor, porque o prazo é muito maior. E o pós-fixado, que acompanha a Selic, seguiu rendendo como se nada tivesse acontecido.",
      { tipo: "destaque", texto: "A eleição não mudou quanto o título paga a quem leva até o vencimento. Mudou quanto ele vale hoje — e isso só vira perda de verdade para quem vende antes." },
      { tipo: "titulo", texto: "E o CDI?" },
      "O CDI anda colado na Selic, que está em 13,75%. Antes da eleição, o mercado dava como quase certo um corte de 0,25 ponto na reunião do Copom desta quarta-feira, 4 de novembro. No fim do dia 26, a curva de juros já embutia manutenção agora e altas nas reuniões seguintes.",
      "O Focus, a pesquisa semanal do Banco Central com o mercado, registrou a virada:",
      {
        tipo: "tabela",
        cabecalho: ["Projeção para a Selic", "Antes do 2º turno (23/10)", "Depois (30/10)"],
        linhas: [
          ["Fim de 2026", "13,25%", "13,50%"],
          ["Fim de 2027", "11,75%", "12,50%"],
          ["Fim de 2028", "10,00%", "11,00%"],
        ],
        legenda: "Mediana do Boletim Focus. Entre quem respondeu nos últimos cinco dias úteis, a projeção para o fim de 2026 já é de 13,75% — ou seja, sem corte.",
      },
      "A inflação esperada para 2027 também subiu, de 4,34% para 4,76%. Na prática, quem está no pós-fixado deve continuar recebendo CDI alto por mais tempo do que se imaginava há duas semanas.",
      { tipo: "titulo", texto: "O que observar antes de mexer" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "O comunicado do Copom de 4 de novembro: mais importante que a decisão é o que ele disser sobre as próximas reuniões.",
          "Os sinais sobre as contas públicas no novo mandato: é deles que depende o prêmio que o mercado cobra nos títulos longos.",
          "O dólar: perto de R$ 5,49, ele pressiona a inflação dos próximos meses — e inflação mais alta segura os juros.",
          "O seu prazo: dinheiro que pode ser necessário antes do vencimento não combina com um título que oscila 10% numa semana.",
        ],
      },
      "Taxa alta é ao mesmo tempo oportunidade e aviso: ela paga mais porque o mercado está enxergando mais risco. Antes de trocar um título por outro, vale responder três perguntas — para que serve esse dinheiro, quando você vai precisar dele e quanto do patrimônio já depende do mesmo cenário. Fazer a conta com o vencimento e o imposto certos evita trocar um susto por outro.",
    ],
    ferramenta: {
      slug: "tesouro-direto",
      nome: "Simulador Tesouro Direto",
      href: "/ferramentas/tesouro-direto",
    },
    fonte: {
      nome: "Tesouro Nacional (Tesouro Transparente)",
      titulo: "Taxas dos títulos ofertados pelo Tesouro Direto",
      href: "https://www.tesourotransparente.gov.br/ckan/dataset/taxas-dos-titulos-ofertados-pelo-tesouro-direto",
      data: "2026-10-30",
    },
  },
  {
    slug: "pnad-continua-desemprego-renda-e-juros",
    titulo: "PNAD Contínua: desemprego de 5,2%, renda em alta — e por que isso mexe com os juros",
    resumo:
      "O IBGE mostrou o menor desemprego para um 3º trimestre desde 2012 e a renda do trabalho crescendo acima da inflação. Notícia boa para quem trabalha — e um dos motivos para o Banco Central não ter pressa de baixar os juros.",
    categoria: "investimentos",
    tags: ["indicadores", "selic-e-juros"],
    data: "2026-11-03",
    tempoLeituraMin: 5,
    capa: "/news/pnad-continua-desemprego-renda-e-juros.webp",
    corpo: [
      "Todo mês, o IBGE divulga a PNAD Contínua, a pesquisa que mede o emprego no Brasil. Ela é feita visitando domicílios no país inteiro e, por isso, enxerga também quem trabalha sem carteira: o autônomo, o informal, o motorista de aplicativo.",
      { tipo: "titulo", texto: "Como ler a PNAD sem se confundir" },
      {
        tipo: "lista",
        itens: [
          "Trimestre móvel: cada divulgação mostra a média de três meses. O número de 30 de outubro cobre julho, agosto e setembro; o próximo cobrirá agosto, setembro e outubro.",
          "Desocupado não é quem está sem trabalho: é quem está sem trabalho E procurou emprego. Quem desistiu de procurar fica fora da taxa — e aparece em outro indicador, o de subutilização.",
          "Rendimento real: é o que as pessoas ganham, já descontada a inflação. Se ele sobe, o poder de compra subiu de verdade.",
          "Não é o Caged: o Caged, do Ministério do Trabalho, conta só as vagas com carteira assinada, a partir do que as empresas informam. A PNAD pergunta às pessoas e pega o mercado inteiro.",
        ],
      },
      { tipo: "titulo", texto: "O que saiu em 30 de outubro" },
      {
        tipo: "tabela",
        cabecalho: ["Indicador", "Jul–set 2026", "Abr–jun 2026", "Jul–set 2025"],
        linhas: [
          ["Taxa de desemprego", "5,2%", "5,4%", "5,6%"],
          ["Pessoas desocupadas", "5,6 milhões", "5,9 milhões", "6,0 milhões"],
          ["Pessoas ocupadas", "103,6 milhões", "103,1 milhões", "102,4 milhões"],
          ["Informalidade", "37,5%", "37,4%", "37,8%"],
          ["Subutilização", "13,0%", "12,9%", "13,9%"],
          ["Rendimento médio real", "R$ 3.790", "R$ 3.753", "R$ 3.660"],
          ["Massa de rendimentos, por mês", "R$ 387,5 bilhões", "R$ 381,9 bilhões", "R$ 370,0 bilhões"],
        ],
        legenda: "PNAD Contínua, IBGE. Rendimento habitual de todos os trabalhos, já descontada a inflação.",
      },
      "O desemprego de 5,2% é o menor para um terceiro trimestre desde 2012, quando a série começou, e fica perto da mínima histórica, de 5,1%, registrada no fim de 2025. Em um ano, 1,2 milhão de pessoas a mais passaram a trabalhar. E a renda média subiu 3,6% acima da inflação.",
      "Somando o que todos os trabalhadores recebem — a chamada massa de rendimentos —, são R$ 387,5 bilhões por mês, 4,7% a mais que um ano antes, já descontada a inflação. É esse dinheiro que vira consumo.",
      { tipo: "titulo", texto: "Por que emprego bom pode segurar os juros" },
      "Parece contraditório: uma notícia boa para quem trabalha é lida com cautela pelo Banco Central. A lógica é esta:",
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Mais gente trabalhando e ganhando mais significa mais dinheiro sendo gasto.",
          "Com as empresas disputando trabalhador, os salários sobem — e quem mais sente são os serviços, em que o salário é o principal custo: restaurante, salão, escola, conserto.",
          "Preço de serviço costuma subir e ficar. É a inflação mais difícil de derrubar.",
          "Para esfriar essa pressão, o Banco Central mantém os juros altos por mais tempo.",
        ],
      },
      "Foi justamente a inflação de serviços que acendeu o alerta no IPCA de setembro, como mostramos em \"A Selic pode parar de cair\", aqui no Novare News. Um mercado de trabalho apertado é o combustível desse tipo de inflação. Somado à alta do dólar depois da eleição, ajuda a explicar por que a maioria dos analistas passou a esperar uma pausa nos cortes da Selic na reunião do Copom de 4 de novembro.",
      { tipo: "destaque", texto: "Para o Banco Central, desemprego baixo e renda subindo são sinais de economia aquecida. E economia aquecida demais é o que mantém os juros altos." },
      { tipo: "titulo", texto: "E no seu bolso?" },
      {
        tipo: "lista",
        itens: [
          "Quem trabalha: emprego mais fácil de achar e salário subindo acima da inflação. É o lado bom, e ele é real.",
          "Quem tem dívida ou planeja financiar: juros altos por mais tempo deixam o crédito caro. Vale simular o custo total antes de assumir parcela longa.",
          "Quem investe: o pós-fixado continua rendendo bem enquanto a Selic fica alta. Do outro lado, bolsa e títulos longos perdem um dos motores de alta, que é a expectativa de juros caindo.",
          "Quem ainda não tem reserva de emergência: período de emprego firme é a melhor hora para montá-la, não a pior. Quando o mercado de trabalho vira, a reserva já precisa estar pronta.",
        ],
      },
      "A próxima PNAD, com o trimestre de agosto a outubro, sai em 27 de novembro. O que vale observar não é um décimo a mais ou a menos na taxa, e sim a renda: se ela continuar subindo bem acima da inflação, a pressão sobre os serviços — e sobre os juros — continua.",
    ],
    ferramenta: {
      slug: "reserva-emergencia",
      nome: "Reserva de Emergência",
      href: "/ferramentas/reserva",
    },
    fonte: {
      nome: "IBGE",
      titulo: "Desocupação fica em 5,2%, a menor para um terceiro trimestre desde 2012",
      href: "https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/48411-30-10-noticia-2",
      data: "2026-10-30",
    },
  },
  {
    slug: "pib-dos-eua-3-trimestre-2026-economia-forte-fed-dividido",
    titulo: "PIB dos EUA cresce 3,4% no 3º trimestre: economia forte, inflação teimosa e um Fed dividido",
    resumo:
      "A economia americana acelerou de 2,2% para 3,4% anualizados, puxada por investimento e consumo. A inflação do trimestre esfriou, mas a de 12 meses segue longe da meta — e dois dirigentes do Fed já votaram por subir os juros.",
    categoria: "investimentos",
    tags: ["economia-americana", "indicadores"],
    data: "2026-11-03",
    tempoLeituraMin: 5,
    capa: "/news/pib-dos-eua-3-trimestre-2026-economia-forte-fed-dividido.webp",
    corpo: [
      "O BEA, o órgão do governo americano que calcula o PIB, divulgou em 29 de outubro a primeira estimativa para o terceiro trimestre de 2026: crescimento de 3,4% anualizado, contra 2,2% no trimestre anterior. Em ritmo trimestral, sem anualizar, foram 0,8%.",
      "Se a ideia de número \"anualizado\" ainda confunde, ela está explicada em \"PIB dos EUA: por que a maior economia do mundo mexe com o seu bolso\", aqui no Novare News. Este texto é sobre o que mudou de lá para cá.",
      { tipo: "titulo", texto: "O que puxou a aceleração" },
      {
        tipo: "lista",
        itens: [
          "Investimento: o maior empurrão veio dos estoques das empresas e da compra de equipamentos, principalmente computadores e equipamentos de processamento de dados.",
          "Consumo das famílias: subiu nos serviços, com saúde, restaurantes e hospedagem à frente, e nos bens, com destaque para remédios com receita.",
          "Governo: o gasto federal subiu, mas por um detalhe contábil. O governo vendeu menos petróleo da sua reserva estratégica do que no trimestre anterior, e essas vendas entram subtraindo do gasto público. Segundo o próprio BEA, isso não tem efeito direto no PIB.",
          "Comércio exterior: as exportações caíram, puxadas por petróleo e derivados, e as importações subiram, lideradas por bens de capital. As duas coisas pesaram contra.",
        ],
      },
      "Para medir a força de verdade da economia, os economistas olham um número que deixa de fora os estoques, o governo e o comércio exterior: as vendas finais a compradores privados domésticos, que somam o consumo e o investimento fixo. Elas cresceram 4,9%, ainda mais que os 4,6% do trimestre anterior.",
      {
        tipo: "tabela",
        cabecalho: ["Indicador (anualizado)", "2º tri 2026", "3º tri 2026"],
        linhas: [
          ["PIB", "2,2%", "3,4%"],
          ["Vendas finais a compradores privados domésticos", "4,6%", "4,9%"],
          ["Inflação do consumo (PCE)", "5,0%", "2,1%"],
          ["PCE sem alimentos e energia", "3,3%", "2,5%"],
        ],
        legenda: "Primeira estimativa do BEA para o 3º trimestre, de 29/10/2026. Os números serão revisados em 25 de novembro.",
      },
      { tipo: "titulo", texto: "A inflação do trimestre esfriou. A do ano, não" },
      "À primeira vista, a inflação melhorou bastante: o índice de preços do consumo, o PCE, que é a medida preferida do Fed, subiu 2,1% anualizado no trimestre, contra 5,0% no anterior.",
      "Mas o mesmo BEA divulgou, no mesmo dia, os números de setembro: o PCE subiu 0,5% só no mês e acumula 3,6% em 12 meses. Sem alimentos e energia, são 3,1%. A meta do Fed é 2%.",
      { tipo: "destaque", texto: "Crescer 3,4% com inflação acima de 3% é o cenário em que o banco central americano tem menos motivo para cortar juros — e mais motivo para pensar em subir." },
      { tipo: "titulo", texto: "O Fed parou, mas está dividido" },
      "Em setembro, o Fed subiu os juros pela primeira vez desde 2023, para a faixa de 3,75% a 4% ao ano. Na reunião de 28 de outubro, um dia antes do PIB, manteve a taxa. Mas a decisão não foi unânime: dois dos doze votantes queriam mais uma alta de 0,25 ponto.",
      "O comunicado descreveu a economia como crescendo em \"ritmo forte\" e a inflação como \"ainda elevada\". A próxima decisão é em 9 de dezembro, e até lá saem mais dados de emprego e de inflação — além da segunda estimativa do PIB, que pode mudar o retrato.",
      { tipo: "titulo", texto: "Por que isso chega aqui" },
      "O título de 10 anos do Tesouro americano, a referência de juros do mundo, fechou 3 de novembro pagando 4,95% ao ano. Com juros assim lá fora, o investidor global exige mais para correr risco em países emergentes. Isso pesa sobre o real justamente quando o Brasil vive a reação do mercado à eleição: no mesmo dia, o dólar fechou perto de R$ 5,49.",
      "Como os juros de lá limitam o espaço dos juros daqui está explicado em \"Dívida dos EUA: por que os juros de lá mexem com a Selic, o dólar e a bolsa daqui\". As datas que vêm pela frente:",
      {
        tipo: "lista",
        itens: [
          "25 de novembro: segunda estimativa do PIB do 3º trimestre.",
          "Primeira sexta-feira de cada mês: o payroll, o relatório de emprego americano.",
          "9 de dezembro: a última decisão de juros do Fed em 2026.",
        ],
      },
      "Nenhum desses números é motivo para mexer na carteira no dia em que sai. Mas eles explicam boa parte do que acontece com o dólar — e ajudam a entender por que ter parte do patrimônio fora do Brasil é diversificação, e não aposta.",
    ],
    ferramenta: {
      slug: "calendario-economico",
      nome: "Ver as datas do PIB americano e do Fed",
      href: "/calendario-economico",
    },
    fonte: {
      nome: "U.S. Bureau of Economic Analysis (BEA)",
      titulo: "GDP (Advance Estimate), 3rd Quarter 2026",
      href: "https://www.bea.gov/news/2026/gdp-advance-estimate-3rd-quarter-2026",
      data: "2026-10-29",
    },
  },

  /* ── A TERCEIRA LEVA (23/10/2026), sugestões da Nord ─────────────────────
     Mesma regra das anteriores: texto da Novare, números da Nord creditados.

     ⚠️ "VENDER CRÉDITO PRIVADO COM DESÁGIO OU ESPERAR" NÃO VIROU CONSELHO. A
     matéria da Nord recomenda esperar; aqui virou o que pesar para decidir,
     sem dizer o que fazer — orientação individual é a consultoria. A empresa
     que pediu recuperação entra sem nome, como nas outras matérias.

     ⚠️ A SELIC DE 15% É O PICO DO CICLO, não a de hoje (13,75% em 23/10).
     Por isso o texto diz "tendo chegado a 15%". */
  {
    slug: "divida-americana-por-que-os-juros-de-la-mexem-com-o-brasil",
    titulo: "Dívida dos EUA: por que os juros de lá mexem com a Selic, o dólar e a bolsa daqui",
    resumo:
      "A dívida americana passou de 120% do PIB e os juros de 10 anos de lá chegaram perto de 5,2%. A diferença para os juros do Brasil está entre as menores da história — e isso tem consequência para o seu dinheiro.",
    categoria: "investimentos",
    tags: ["economia-americana", "selic-e-juros", "dolar"],
    data: "2026-10-23",
    tempoLeituraMin: 5,
    capa: "/news/divida-americana-por-que-os-juros-de-la-mexem-com-o-brasil.webp",
    corpo: [
      "Os Estados Unidos gastam mais do que arrecadam há anos, e a conta virou dívida: ela já passa de 120% de tudo o que o país produz em um ano. Quanto maior a dívida, maior a parte do orçamento que vai só para pagar juros — e mais o governo precisa oferecer para continuar se financiando.",
      { tipo: "titulo", texto: "O termômetro: os juros de 10 anos dos EUA" },
      "O título de 10 anos do Tesouro americano é a referência de juros do mundo. Na pandemia, ele pagava perto de zero. Em outubro de 2026, chegou a cerca de 5,22% ao ano. Quando o investidor global ganha quase 5% no papel considerado o mais seguro do planeta, ele passa a exigir mais de qualquer outro lugar para correr risco — inclusive do Brasil.",
      { tipo: "titulo", texto: "A diferença para o Brasil ficou estreita" },
      "Os juros de 10 anos no Brasil estão por volta de 12,5% ao ano. Parece muito, mas a diferença para os EUA, de cerca de 7,3 pontos, está entre as menores da série — no mesmo patamar de 2019 e da pandemia. Descontada a inflação dos dois países, a folga é de uns 3,3 pontos.",
      { tipo: "destaque", texto: "Quanto menor a diferença entre os juros daqui e os de lá, menos motivo o investidor estrangeiro tem para trazer dinheiro ao Brasil — e menos espaço sobra para os juros daqui caírem." },
      { tipo: "titulo", texto: "O que isso muda no seu dinheiro" },
      {
        tipo: "lista",
        itens: [
          "Selic: juros altos nos EUA limitam o quanto o Banco Central pode cortar aqui sem enfraquecer o real.",
          "Dólar: com menos dinheiro estrangeiro entrando, o real perde apoio. A alta do dólar não é certa, mas o risco aumenta — e dólar mais caro pressiona a inflação.",
          "Renda fixa longa: prefixados e IPCA+ de prazo longo são os que mais oscilam quando os juros sobem. A estimativa da Nord é de espaço para as taxas longas brasileiras caírem só mais 0,50 a 0,75 ponto.",
          "Bolsa: parte da alta recente veio da expectativa de juros menores. Se essa expectativa esfriar, a bolsa perde força — o que não quer dizer, necessariamente, uma queda forte.",
        ],
      },
      { tipo: "titulo", texto: "E a tal crise da dívida americana?" },
      "Gestores conhecidos já falam em risco de uma crise da dívida americana nos próximos anos. Ninguém sabe se ela vem, nem quando. O que dá para fazer é não depender de um único cenário: saber quanto da carteira está em títulos longos, quanto está exposto ao dólar e quanto depende de os juros caírem.",
      "As decisões de juros do Fed e os números da inflação americana são os eventos que mais mexem nesse jogo — e as datas estão no calendário econômico do Hub.",
    ],
    ferramenta: {
      slug: "calendario-economico",
      nome: "Ver as datas do Fed e da inflação americana",
      href: "/calendario-economico",
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Como a crise da dívida americana pode afetar a Bolsa brasileira?",
      href: "https://www.nordinvestimentos.com.br/blog/videos/crise-divida-americana-bolsa-brasileira/",
      data: "2026-10-19",
    },
  },
  {
    slug: "credito-privado-com-desagio-vender-ou-esperar",
    titulo: "Debênture, CRI ou CRA com deságio: vender agora ou esperar?",
    resumo:
      "Títulos de crédito privado aparecem no extrato valendo bem menos que o investido. Antes de vender, vale entender por que o preço caiu — e o que transforma uma perda no papel em perda de verdade.",
    categoria: "investimentos",
    tags: ["renda-fixa", "diversificacao"],
    data: "2026-10-23",
    tempoLeituraMin: 5,
    capa: "/news/credito-privado-com-desagio-vender-ou-esperar.webp",
    corpo: [
      "Quem tem debêntures, CRIs ou CRAs abriu o extrato nas últimas semanas e levou um susto: títulos que pareciam tranquilos aparecem valendo bem menos do que foi investido. Essa diferença entre o preço de hoje e o valor do título tem nome: deságio.",
      { tipo: "titulo", texto: "Por que o preço caiu se a empresa continua pagando?" },
      "Porque o extrato mostra a marcação a mercado: quanto alguém pagaria pelo seu título hoje, se você quisesse vender. Mesmo com a empresa pagando tudo em dia, o preço cai quando o mercado passa a desconfiar mais do crédito — ou quando sobra gente querendo vender ao mesmo tempo.",
      {
        tipo: "lista",
        itens: [
          "Juros altos por muito tempo: com a Selic tendo chegado a 15%, empresas muito endividadas ficaram sem fôlego, e alguns pedidos de recuperação extrajudicial assustaram o mercado inteiro.",
          "Clima: o El Niño atrapalha o agro, que emite boa parte dos CRAs.",
          "Saques dos fundos: cerca de R$ 90 bilhões saíram de fundos de crédito privado em 2026. Para pagar os resgates, os gestores vendem títulos, o preço cai, o fundo rende pior, mais gente saca — e o ciclo se alimenta.",
        ],
      },
      { tipo: "destaque", texto: "Deságio no extrato é perda no papel. Ela só vira perda de verdade quando você vende." },
      { tipo: "titulo", texto: "O que pesar antes de decidir" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Quem é o emissor: o risco é de a empresa não pagar, ou só de o preço oscilar até o vencimento? São problemas muito diferentes.",
          "O tamanho do deságio: vender com desconto grande realiza a perda inteira. Se o emissor é sólido e você pode esperar, o título caminha para o valor cheio no vencimento.",
          "O prazo: quanto mais curto o título, menos você depende de achar comprador — dá para esperar o vencimento.",
          "O spread de crédito, o prêmio que o título paga acima de um título público: ele voltou às máximas, o que na leitura da Nord mostra um preço que já embute muito pessimismo. Reduzir risco costuma fazer mais sentido quando esse prêmio está baixo.",
          "Onde e como vender: quem vende sozinho pela plataforma da corretora costuma receber as piores ofertas, e alguns títulos simplesmente não têm comprador.",
        ],
      },
      { tipo: "titulo", texto: "A lição que fica: concentração" },
      "A crise mostrou que até empresa vista como sólida pode ir para a recuperação: uma grande do setor de combustíveis chegou lá com cerca de R$ 65 bilhões em dívidas, e os títulos dela passaram a valer menos da metade. Como referência de prudência, a Nord usa limites de até 30% da carteira em crédito privado e até 5% em um mesmo emissor, preferindo prazos que não dependam de vender no meio do caminho.",
      "Cada carteira é um caso: o mesmo título pode pedir venda para um investidor e paciência para outro. Uma análise independente, de quem não ganha comissão sobre o que você compra ou vende, ajuda a separar o que é susto do que é risco de verdade.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Vale vender crédito privado com deságio alto ou esperar?",
      href: "https://www.nordinvestimentos.com.br/blog/vender-credito-privado-com-desagio-ou-esperar/",
      data: "2026-10-22",
    },
  },

  /* ══════════════════════════════════════════════════════════════════════
     OS QUATRO EXPLICADORES DE 19/10/2026, a partir de dados da Nord.

     ⚠️ O TEXTO É DA NOVARE. O Franklin pediu para "colocar as matérias da
     Nord no Novare News"; colar o texto deles seria reproduzir conteúdo de
     terceiro (direito autoral) e duplicado (o Google enterra). Então cada
     uma virou uma explicação própria, na linguagem do Hub, com os números
     creditados no campo `fonte`.

     ⚠️ E VIRARAM EXPLICADOR, NÃO NOTÍCIA DO DIA. Três das quatro são
     notícia quente lá ("payroll hoje", "PIB dos EUA"), e o News, por regra
     escrita no topo deste arquivo, não promete atualidade que a casa não
     mantém. O dado recente entra como EXEMPLO, datado — o texto continua
     verdadeiro quando sair o próximo número.
     ══════════════════════════════════════════════════════════════════════ */

  /* ── A SEGUNDA LEVA, DA SEMANA DO 2º TURNO (19/10/2026) ──────────────────
     Mesma regra da primeira: texto da Novare, números da Nord creditados.

     ⚠️ QUATRO SÃO SOBRE A ELEIÇÃO, E NENHUMA TOMA LADO. O News explica como
     a eleição mexe com o dinheiro; não diz em quem votar nem qual resultado
     é "bom para o mercado". Uma matéria financeira que pende para um lado
     perde a confiança de metade dos leitores.

     ⚠️ "AÇÕES E ELEIÇÕES: O QUE COMPRAR EM CADA CENÁRIO" NÃO FOI REPRODUZIDA
     como recomendação. A matéria da Nord indica ações específicas para cada
     candidato vencer. Na voz da Novare isso seria (1) recomendação de ação,
     que é atividade de analista credenciado na CVM, e (2) amarrar empresas a
     candidatos. Virou um explicador de POR QUE algumas empresas reagem mais
     que outras — dívida, juros, dividendos —, sem ticker e sem nome de
     candidato. */
  {
    slug: "eleicao-e-bolsa-por-que-algumas-acoes-reagem-mais",
    titulo: "Eleição e bolsa: por que algumas ações sobem (ou caem) muito mais que outras",
    resumo:
      "Na semana depois do 1º turno, houve ação que subiu perto de 75%. Não foi sorte: empresas endividadas reagem muito mais aos juros — e a eleição mexe justamente com os juros.",
    categoria: "investimentos",
    tags: ["eleicoes-2026", "bolsa"],
    data: "2026-10-19",
    tempoLeituraMin: 4,
    capa: "/news/eleicao-e-bolsa-por-que-algumas-acoes-reagem-mais.webp",
    corpo: [
      "Na primeira semana depois do 1º turno, uma locadora de carros listada na bolsa subiu perto de 75%. Enquanto isso, outras empresas grandes e lucrativas mal saíram do lugar. Para quem olha de fora, parece loteria. Não é.",
      { tipo: "titulo", texto: "O que a eleição muda de verdade: os juros" },
      "O mercado não reage ao candidato em si; reage ao que ele imagina que vai acontecer com as contas do governo. Contas mais arrumadas fazem os juros caírem. Contas mais bagunçadas fazem os juros subirem. E juro é o que mais mexe com o preço das empresas.",
      { tipo: "titulo", texto: "Quem reage mais, e por quê" },
      {
        tipo: "lista",
        itens: [
          "Empresas com muita dívida: pagam juros sobre o que devem. Quando a expectativa de juros cai, o alívio no caixa é enorme — e a ação pode disparar. Quando sobe, despencam na mesma velocidade.",
          "Empresas que dependem de crédito para crescer, como construtoras e locadoras: o cliente delas também depende de juro baixo para financiar.",
          "Empresas muito lucrativas e que pagam bons dividendos, como grandes bancos: oscilam menos, porque ganham dinheiro em quase qualquer cenário.",
        ],
      },
      { tipo: "destaque", texto: "A ação que mais sobe quando a notícia é boa é, quase sempre, a que mais cai quando a notícia é ruim. É o mesmo movimento, nos dois sentidos." },
      { tipo: "titulo", texto: "O que fazer com isso" },
      "Tentar acertar o resultado da eleição E a reação do mercado é apostar duas vezes. O que a análise séria faz é olhar a empresa: quanto ela deve, quanto ela lucra e se o preço de hoje ainda tem margem de segurança. E dimensionar quanto da carteira vai para cada aposta conforme o risco que você aguenta.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Ações e eleições 2026: o que comprar em cada cenário do 2º turno",
      href: "https://www.nordinvestimentos.com.br/blog/eleicoes-2026-acoes-segundo-turno-lula-flavio/",
      data: "2026-10-19",
    },
  },
  {
    slug: "depois-do-primeiro-turno-renda-fixa-dolar-e-bolsa-americana",
    titulo: "Depois do 1º turno: mexer ou não na renda fixa, no dólar e na bolsa americana?",
    resumo:
      "O dólar teve a maior queda diária em mais de oito anos e os juros longos despencaram. Parece hora de mudar tudo — e é justamente quando mais se erra.",
    categoria: "investimentos",
    tags: ["eleicoes-2026", "renda-fixa", "dolar"],
    data: "2026-10-19",
    tempoLeituraMin: 5,
    capa: "/news/depois-do-primeiro-turno-renda-fixa-dolar-e-bolsa-americana.webp",
    corpo: [
      "No dia seguinte ao 1º turno, o dólar caiu 4,12% e fechou em R$ 5 — a maior queda num só dia em mais de oito anos. Os juros futuros longos caíram cerca de 1 ponto. Dias depois, o dólar já voltava para perto de R$ 5,10. Quem olha esses números fica com vontade de fazer alguma coisa. A pergunta é: o quê?",
      { tipo: "titulo", texto: "Renda fixa: o que já subiu e o que ainda protege" },
      "Quando os juros caem, os títulos que você já tem se valorizam — é o que se chama de marcação a mercado. Mas o problema de fundo continua: a dívida do governo está perto de 83% do PIB, com projeções de chegar a 110% em dez anos. É por isso que o juro real de 10 anos segue em torno de 6,9%, bem acima da média de 5,7% desde 2014.",
      "Nesse cenário, o título atrelado à inflação (IPCA+) tende a oscilar menos que o prefixado e protege o poder de compra se a inflação voltar a apertar.",
      { tipo: "titulo", texto: "Bolsa americana: nem cara nem barata" },
      "O S&P 500, índice das maiores empresas dos EUA, está sendo negociado a cerca de 19 vezes o lucro esperado — perto da média dos últimos dez anos. Tecnologia já pesa cerca de 40% do índice. Os juros americanos seguem altos, com o mercado vendo mais de 90% de chance de nova alta até janeiro.",
      { tipo: "titulo", texto: "Dólar: a força do real depende dos juros" },
      "O real tem se sustentado porque os juros aqui são muito altos. Com a Selic caindo, esse apoio diminui. Por isso o dólar na carteira não é aposta de curto prazo: é diversificação, para não depender só do Brasil.",
      { tipo: "destaque", texto: "Para quem tem pouco dólar, o caminho é aumentar aos poucos. Para quem tem tudo em renda fixa, é revisar o tipo de título. Para ninguém, é mudar tudo antes do 2º turno." },
      "O segundo turno é em 25 de outubro, e a volatilidade deve continuar alta até lá. Decisão grande tomada no susto costuma sair cara.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Vale manter renda fixa, Bolsa americana e dólar depois do 1º turno?",
      href: "https://www.nordinvestimentos.com.br/blog/manter-renda-fixa-bolsa-americana-dolar-depois-do-primeiro-turno/",
      data: "2026-10-18",
    },
  },
  {
    slug: "prefixado-ou-ipca-em-ano-de-eleicao",
    titulo: "Prefixado ou IPCA+? O que muda na renda fixa em ano de eleição",
    resumo:
      "Alguns prefixados valorizaram cerca de 20% no rali depois do 1º turno. Bom para quem já tinha — mas a mesma conta que fez o preço subir pode fazê-lo cair.",
    categoria: "investimentos",
    tags: ["eleicoes-2026", "renda-fixa", "tesouro-direto"],
    data: "2026-10-19",
    tempoLeituraMin: 5,
    capa: "/news/prefixado-ou-ipca-em-ano-de-eleicao.webp",
    corpo: [
      "Antes da eleição, um prefixado com vencimento em 2032 chegou a pagar cerca de 15% ao ano. No primeiro pregão depois do 1º turno, a taxa caiu para perto de 12,7%. Quem tinha o título ganhou — alguns papéis valorizaram cerca de 20%.",
      { tipo: "titulo", texto: "Por que o preço do título sobe quando a taxa cai" },
      "Um prefixado comprado a 15% continua pagando 15% até o vencimento. Se os títulos novos passam a pagar 12,7%, o seu vale mais — porque paga mais que os outros. Na regra de bolso, cada 1 ponto de queda na taxa sobe o preço em cerca de 7%. É a marcação a mercado.",
      { tipo: "destaque", texto: "A mesma conta funciona ao contrário: se as taxas voltarem a subir, o preço cai. Quem precisar vender antes do vencimento pode sair no prejuízo." },
      { tipo: "titulo", texto: "E o IPCA+?" },
      "O título atrelado à inflação também oscila no caminho, mas paga uma taxa fixa MAIS a inflação do período. Com a inflação embutida nos prefixados já em nível baixo — perto de 5% ao ano —, sobra menos espaço para o prefixado ganhar ainda mais do IPCA+.",
      {
        tipo: "tabela",
        cabecalho: ["", "Prefixado", "IPCA+"],
        linhas: [
          ["O que você sabe na compra", "Quanto vai receber, em reais", "Quanto vai ganhar ACIMA da inflação"],
          ["Se a inflação disparar", "Perde poder de compra", "Fica protegido"],
          ["Se os juros caírem muito", "Ganha mais", "Ganha, mas menos"],
        ],
        legenda: "Os dois oscilam se você vender antes do vencimento. Levando até o fim, recebe o combinado.",
      },
      "Uma estratégia comum depois de um rali é realizar parte do ganho nos prefixados e passar parte para IPCA+. Mas a troca precisa considerar o vencimento, o imposto e para que serve aquele dinheiro — não só a manchete da semana.",
    ],
    ferramenta: {
      slug: "tesouro-direto",
      nome: "Simulador Tesouro Direto",
      href: "/ferramentas/tesouro-direto",
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Renda fixa nas eleições: vale trocar prefixados por IPCA+?",
      href: "https://www.nordinvestimentos.com.br/blog/renda-fixa-nas-eleicoes-prefixados-ipca/",
      data: "2026-10-13",
    },
  },
  {
    slug: "voce-investe-ou-torce-politica-e-carteira",
    titulo: "Você investe ou torce? Por que misturar política e carteira sai caro",
    resumo:
      "Estudos com ressonância magnética mostram que crença política mexe com as mesmas áreas do cérebro da identidade e da emoção. Por isso ela resiste a fatos — e por isso não deveria decidir onde vai o seu dinheiro.",
    categoria: "investimentos",
    tags: ["eleicoes-2026", "comportamento"],
    data: "2026-10-19",
    tempoLeituraMin: 4,
    capa: "/news/voce-investe-ou-torce-politica-e-carteira.webp",
    corpo: [
      "Em ano de eleição, muita gente monta a carteira como monta a torcida: aposta no lado que quer ver ganhar. O problema é que torcida e investimento funcionam de jeitos opostos.",
      { tipo: "titulo", texto: "O que acontece no cérebro" },
      "Pesquisadores colocaram voluntários numa máquina de ressonância magnética e apresentaram argumentos contrários às crenças deles. Crenças comuns mudavam. As políticas quase não se moviam — e o cérebro acionava as áreas ligadas à identidade, à emoção e à sensação de ameaça.",
      "Ou seja: quando a política vira parte de quem a pessoa é, o fato novo que contraria essa ideia é sentido quase como um ataque. É o contrário do que o investimento exige.",
      { tipo: "destaque", texto: "Investir é mudar de posição quando os fatos mudam. Torcer é continuar acreditando quando eles mudam." },
      { tipo: "titulo", texto: "O teste que separa os dois" },
      "Pergunte a si mesmo: o que me faria mudar de ideia sobre este investimento? Se a resposta for um preço, um prazo ou um resultado da empresa, é análise. Se não houver resposta, é convicção falando mais alto.",
      {
        tipo: "lista",
        itens: [
          "Diversifique entre tipos de investimento, moedas e prazos, aceitando que ninguém sabe qual futuro vem.",
          "Pergunte se a sua carteira aguenta QUALQUER resultado da eleição — e não só o que você espera.",
          "Separe a sua opinião política das decisões sobre o seu patrimônio. A carteira não precisa acertar o vencedor.",
        ],
      },
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Política e investimentos: você decide como investidor ou como torcedor?",
      href: "https://www.nordinvestimentos.com.br/blog/politica-e-investimentos-investidor-ou-torcedor/",
      data: "2026-10-13",
    },
  },
  {
    slug: "copom-pode-parar-de-cortar-a-selic",
    titulo: "A Selic pode parar de cair: o que a inflação de setembro mudou",
    resumo:
      "O IPCA de setembro veio acima do esperado, e o acumulado em 12 meses passou do teto da meta. Por trás do número, os serviços preocupam — e isso pode fazer o Copom pausar os cortes.",
    categoria: "investimentos",
    tags: ["selic-e-juros", "inflacao"],
    data: "2026-10-19",
    tempoLeituraMin: 4,
    capa: "/news/copom-pode-parar-de-cortar-a-selic.webp",
    corpo: [
      "A inflação oficial de setembro, o IPCA, subiu 0,82% no mês, acima dos 0,76% esperados. Em 12 meses, chegou a 4,58% — acima do teto da meta de inflação.",
      "A primeira explicação foi a de sempre: conta de luz e gasolina. Mas o que mais preocupa está escondido no meio do índice.",
      { tipo: "titulo", texto: "O que preocupa: os serviços" },
      "Serviços — cabeleireiro, restaurante, aluguel, mensalidade — pesam quase um terço do IPCA e estão subindo cerca de 5% ao ano. Diferente da gasolina, que sobe e desce, preço de serviço costuma ficar onde chegou. E quando ele acelera, mostra que a inflação está entranhada.",
      {
        tipo: "tabela",
        cabecalho: ["Medida", "Antes", "Agora (média anualizada de 3 meses)"],
        linhas: [
          ["Núcleos de inflação", "4,1%", "4,8%"],
          ["Serviços subjacentes", "4,9%", "6,0%"],
        ],
        legenda: "Quando as medidas de \"inflação de fundo\" aceleram, o Banco Central perde espaço para cortar juros.",
      },
      { tipo: "titulo", texto: "Por que pausar agora" },
      "A Selic está em 13,75%, depois de cinco cortes seguidos. Continuar cortando com a inflação de fundo acelerando arrisca ter de voltar atrás depois — e Banco Central que sobe juro logo depois de cortar perde credibilidade. Por isso cresce a leitura de que o Copom pode fazer uma pausa.",
      { tipo: "destaque", texto: "Juros parando de cair é boa notícia para quem está no pós-fixado: o CDI continua rendendo bem por mais tempo." },
      "Para quem pensava em apostar numa queda forte de juros com prefixados longos, a leitura é de cautela. Títulos atrelados à inflação seguem como a proteção mais direta se o IPCA continuar pressionado.",
    ],
    ferramenta: {
      slug: "rentabilidade-real",
      nome: "Rentabilidade Real",
      href: "/ferramentas/rentabilidade-real",
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Copom pode pausar os cortes da Selic depois do IPCA de setembro?",
      href: "https://www.nordinvestimentos.com.br/blog/copom-pode-pausar-cortes-selic-ipca-setembro/",
      data: "2026-10-15",
    },
  },
  {
    slug: "relatorio-focus-o-que-o-mercado-espera",
    titulo: "Relatório Focus: o que o mercado espera para a inflação, os juros e o PIB",
    resumo:
      "Toda semana o Banco Central pergunta a bancos, corretoras e consultorias o que esperam para a economia. A resposta é o Focus — e o boletim mais recente mostra um 2027 de crescimento fraco e inflação acima da meta.",
    categoria: "investimentos",
    tags: ["indicadores", "selic-e-juros", "inflacao"],
    data: "2026-10-19",
    /* 21/11/2026: números trocados pelo boletim de 16/11.
       25/12/2026: trocados pelo boletim de 21/12, tirados direto da API de
       Expectativas do BC (medianas de 18/12, a base do boletim de segunda).
       A Selic de 2026 saiu da tabela: o último Copom do ano já passou e a
       taxa ficou em 13,75%. A capa ganhou nome novo (`-2026-12-21`): o cache
       de imagens guarda 7 dias pelo nome. */
    atualizado: "2026-12-25",
    tempoLeituraMin: 4,
    capa: "/news/relatorio-focus-o-que-o-mercado-espera-2026-12-21.webp",
    corpo: [
      "O Focus é um boletim que o Banco Central divulga toda segunda-feira. Ele reúne as projeções de bancos, corretoras e consultorias para inflação, juros, crescimento e dólar. Não é previsão do governo — é a mediana do que o mercado espera.",
      "Ele serve como termômetro: quando as projeções mudam de uma semana para outra, mostram para que lado o mercado está ajustando as apostas.",
      { tipo: "titulo", texto: "O que veio no Focus mais recente" },
      {
        tipo: "tabela",
        cabecalho: ["", "2026", "2027", "2028"],
        linhas: [
          ["Inflação (IPCA)", "5,20% (estável)", "5,38% (era 5,32%)", "4,07% (era 4,02%)"],
          ["Selic no fim do ano", "13,75% (decidida)", "12,75% (era 13,00%)", "11,00% (estável)"],
          ["Crescimento (PIB)", "1,69% (era 1,70%)", "0,60% (era 0,70%)", "1,60% (era 1,59%)"],
          ["Dólar no fim do ano", "R$ 5,68 (era R$ 5,60)", "R$ 5,55 (era R$ 5,50)", "R$ 5,60 (estável)"],
        ],
        legenda: "Boletim Focus de 21 de dezembro de 2026, comparado com o de 14 de dezembro. A Selic de 2026 é a taxa já definida pelo Copom.",
      },
      "Lido em conjunto: o mercado espera que o Banco Central comece a cortar juros em 2027, mas devagar — a Selic terminaria o ano em 12,75%. Ao mesmo tempo, a aposta para o crescimento de 2027 caiu para 0,6%, e a inflação esperada subiu para perto de 5,4%. Economia mais fraca com preços ainda subindo é a combinação que faz o tema da estagflação voltar ao noticiário.",
      "Há um detalhe que pesa mais do que parece: a inflação esperada para 2028 está acima de 4%, longe do centro da meta, de 3%. Quando a expectativa fica acima da meta por vários anos seguidos, os economistas dizem que ela está desancorada — e isso dificulta o trabalho do Banco Central de baixar os juros.",
      { tipo: "destaque", texto: "O Focus não diz o que vai acontecer. Diz o que o mercado acha que vai acontecer — e é com base nisso que os preços dos investimentos são formados hoje." },
      "Por isso, quando a realidade sai diferente do Focus, os preços se mexem. Foi o que aconteceu ao longo de 2026: em outubro, o mercado ainda esperava a Selic em 13,25% no fim do ano e em 12% no fim de 2027; a inflação acima do esperado empurrou as duas apostas para cima.",
    ],
    ferramenta: {
      slug: "rentabilidade-real",
      nome: "Rentabilidade Real",
      href: "/ferramentas/rentabilidade-real",
    },
    fonte: {
      nome: "Banco Central do Brasil",
      titulo: "Boletim Focus — Relatório de Mercado de 21/12/2026",
      href: "https://www.bcb.gov.br/publicacoes/focus",
      data: "2026-12-21",
    },
  },
  {
    slug: "bolha-dos-mares-do-sul-o-erro-de-newton",
    titulo: "Até Isaac Newton perdeu dinheiro numa bolha. O erro dele ainda é o nosso",
    resumo:
      "Em 1720, o maior cientista da época vendeu ações com lucro — e depois voltou a comprar no topo, com medo de ficar de fora. A lição vale ainda mais em ano de eleição.",
    categoria: "investimentos",
    tags: ["comportamento", "bolsa"],
    data: "2026-10-19",
    tempoLeituraMin: 4,
    capa: "/news/bolha-dos-mares-do-sul-o-erro-de-newton.webp",
    corpo: [
      "Em 1720, a Companhia dos Mares do Sul, na Inglaterra, ganhou do governo o direito de trocar parte da dívida pública por ações da empresa. As ações dispararam. Entre os acionistas estava Isaac Newton.",
      { tipo: "titulo", texto: "O acerto e o erro" },
      "Em abril, Newton achou que o preço estava alto demais e vendeu, com um lucro de cerca de 20 mil libras. Foi a decisão certa.",
      "Mas a ação continuou subindo. Em junho, vendo os conhecidos enriquecerem, ele vendeu quase todos os títulos do governo que tinha e voltou a comprar ações — perto do topo. E seguiu comprando enquanto o preço caía.",
      "Em setembro, a bolha estourou. Em outubro, a ação valia menos de um quarto do pico. As estimativas apontam que o patrimônio de Newton caiu de pouco mais de 30 mil para cerca de 20 mil libras. Ele não quebrou, mas perdeu muito.",
      { tipo: "destaque", texto: "Newton acertou ao vender e errou ao voltar. O que o derrubou não foi falta de inteligência: foi medo de ficar de fora." },
      { tipo: "titulo", texto: "Os erros que se repetem" },
      {
        tipo: "lista",
        itens: [
          "Medo de ficar de fora: comprar porque todo mundo está ganhando, e não porque o investimento faz sentido.",
          "Ancoragem: ficar preso a um preço do passado (\"já esteve em 50, vai voltar\").",
          "Excesso de confiança: achar que dá para sair na hora certa.",
          "Viés de confirmação: só ler o que concorda com o que você já pensa.",
        ],
      },
      "Em ano de eleição, a tentação é a mesma: comprar no embalo da alta ou vender tudo antes do 2º turno. As duas exigem acertar duas coisas ao mesmo tempo — o resultado e a reação do mercado. No longo prazo, o preço de uma ação acompanha o resultado da empresa, não o da urna.",
      "Ah, e a famosa frase \"consigo calcular o movimento dos astros, mas não a loucura das pessoas\"? Não há registro confiável de que Newton a tenha dito. Mas ela resume bem a história.",
    ],
    ferramenta: {
      slug: "juros-compostos",
      nome: "Juros Compostos",
      href: "/ferramentas/juros-compostos",
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Bolha da South Sea: o erro de Newton que o investidor ainda repete",
      href: "https://www.nordinvestimentos.com.br/blog/bolha-south-sea-erro-de-newton-investidor/",
      data: "2026-10-17",
    },
  },
  {
    slug: "a-ia-vai-substituir-o-planejador-financeiro",
    titulo: "A inteligência artificial vai substituir o planejador financeiro?",
    resumo:
      "Dois em cada três brasileiros já usam IA, mas só 17% para cuidar do dinheiro. A conta a máquina faz em segundos. O que ela não faz é o que mais faz diferença.",
    categoria: "ia",
    tags: ["inteligencia-artificial", "consultoria-independente"],
    data: "2026-10-19",
    tempoLeituraMin: 4,
    capa: "/news/a-ia-vai-substituir-o-planejador-financeiro.webp",
    corpo: [
      "Uma pesquisa de 2026 com 2,3 mil brasileiros mostrou que 66% já usam assistentes de inteligência artificial. Mas só 17% os usam para organizar as finanças. A ferramenta está na mão de quase todo mundo — e quase ninguém a usa para o dinheiro.",
      { tipo: "titulo", texto: "O que a IA faz muito bem" },
      {
        tipo: "lista",
        itens: [
          "Calcula em segundos quanto custa um sonho — a viagem, o carro, a aposentadoria.",
          "Pesquisa preços e monta uma conta detalhada a partir de um pedido simples.",
          "Organiza números que levariam horas numa planilha.",
        ],
      },
      { tipo: "titulo", texto: "O que ela não faz" },
      "Ela não pergunta, com calma, o que você quer da vida. Não provoca você a pensar no futuro — coisa que quase ninguém faz sozinho. E, principalmente, não cobra: não acompanha se você está seguindo o plano nem segura a onda quando aparece um imprevisto no meio do caminho.",
      { tipo: "destaque", texto: "Fazer a conta é a parte fácil. Difícil é continuar poupando no décimo mês, quando a motivação já foi embora." },
      { tipo: "titulo", texto: "O que a ciência diz sobre metas" },
      "Sabe a história de que quem escreve as metas ganha dez vezes mais? Ela nunca foi comprovada. O que um estudo de verdade mostrou é outra coisa: depois de um mês, quem só pensava nas metas cumpriu 43% delas; quem mandava atualizações toda semana para um amigo chegou a 76%.",
      "Ou seja: o que faz o plano andar é ter alguém acompanhando. A tecnologia deixa a parte dos números mais fácil — e justamente por isso a parte humana ganha ainda mais importância.",
      "É o desenho que a Novare segue: ferramentas gratuitas para fazer a conta, e gente de verdade para olhar o seu caso quando a conta sozinha não basta.",
    ],
    ferramenta: {
      slug: "fincash",
      nome: "FINCASH",
      href: "/fincash",
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "A IA vai substituir o planejador financeiro?",
      href: "https://www.nordinvestimentos.com.br/blog/ia-vai-substituir-planejador-financeiro/",
      data: "2026-10-11",
    },
  },

  {
    slug: "cdi-ganhou-de-tudo-desde-2021-e-agora",
    titulo: "O CDI ganhou de tudo desde 2021. Quer dizer que é o melhor investimento?",
    resumo:
      "Em cinco anos, nenhuma aplicação rendeu mais que o CDI. Nos seis anos antes disso, ele ficou em último. A virada não foi sorte: foi juro — e juro muda.",
    categoria: "investimentos",
    tags: ["renda-fixa", "selic-e-juros", "diversificacao"],
    data: "2026-10-19",
    tempoLeituraMin: 5,
    capa: "/news/cdi-ganhou-de-tudo-desde-2021-e-agora.webp",
    destaque: true,
    corpo: [
      "Quem deixou o dinheiro no CDI de 2021 para cá não tem do que reclamar. Entre julho de 2021 e agosto de 2026, ele rendeu mais que a bolsa brasileira, mais que os fundos multimercado, mais que os títulos prefixados, mais que a bolsa americana — e as ações de empresas menores, as small caps, ainda terminaram o período no prejuízo.",
      "Daí muita gente tirou a conclusão: \"então é só deixar no CDI e esquecer\". O problema é que a história não começa em 2021.",
      { tipo: "titulo", texto: "Antes de 2021, o CDI ficou em último" },
      "Entre 2015 e meados de 2021, aconteceu exatamente o contrário: praticamente todas as classes de investimento renderam mais que o CDI, o dólar inclusive. O Ibovespa subiu quatro anos seguidos, de 2016 a 2019 — algo perto de 39%, 27%, 15% e 32%.",
      {
        tipo: "tabela",
        cabecalho: ["Período", "Quem ganhou", "O que os juros fizeram"],
        linhas: [
          ["2015 a 2021", "Bolsa, dólar e quase tudo. O CDI ficou em último", "A Selic caiu até 2% (2020)"],
          ["2021 a 2026", "O CDI, na frente de todas as classes", "A Selic subiu até 15%"],
        ],
        legenda: "A mesma aplicação, dois resultados opostos — e a diferença está na última coluna.",
      },
      { tipo: "titulo", texto: "O que virou o jogo: os juros" },
      "O CDI anda junto com a Selic. Quando o governo arruma as contas — como na época do teto de gastos e das reformas trabalhista e da Previdência —, o risco do país cai, os juros caem, e bolsa, imóveis e títulos longos tendem a valorizar. Quando o risco nas contas públicas volta, os juros sobem, e o CDI passa a ganhar de quase tudo.",
      { tipo: "destaque", texto: "O CDI não ganhou porque é o melhor investimento. Ganhou porque os juros ficaram altos. Se os juros mudarem, o vencedor muda junto." },
      { tipo: "titulo", texto: "E daqui para a frente?" },
      "Ninguém sabe se a virada começa agora. O que a história mostra é que esses ciclos costumam durar anos, e não um dia bom na bolsa — e que quem decide o rumo é o mesmo fator de sempre: como o governo vai cuidar das contas.",
      {
        tipo: "lista",
        itens: [
          "Não precisa mudar tudo de uma vez: ajustar aos poucos erra menos que apostar tudo num só movimento.",
          "Ficar 100% no CDI esperando ter certeza raramente é a melhor escolha — a certeza só aparece quando o movimento já passou.",
          "O jeito certo de dividir o dinheiro depende do seu prazo e do seu objetivo, não da manchete da semana.",
        ],
      },
      "A pergunta que vale a pena não é \"o CDI é bom?\". É \"o meu dinheiro está dividido do jeito certo para o que eu quero fazer com ele?\".",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "CDI venceu todos os ativos desde 2021: o que esperar dos próximos cinco anos",
      href: "https://www.nordinvestimentos.com.br/blog/cdi-venceu-todos-os-ativos-desde-2021-o-que-esperar/",
      data: "2026-10-06",
    },
  },
  {
    slug: "payroll-o-emprego-americano-e-o-seu-dinheiro",
    titulo: "Payroll: por que o emprego nos Estados Unidos mexe com o seu dinheiro",
    resumo:
      "Toda primeira sexta-feira do mês, os EUA contam quantos empregos criaram. Esse número ajuda a decidir os juros de lá — e chega no dólar e nos investimentos daqui.",
    categoria: "investimentos",
    tags: ["economia-americana", "indicadores"],
    data: "2026-10-19",
    tempoLeituraMin: 4,
    capa: "/news/payroll-o-emprego-americano-e-o-seu-dinheiro.webp",
    corpo: [
      "Payroll é o nome do relatório que mostra quantos empregos com carteira assinada foram criados nos Estados Unidos no mês. Ele sai na primeira sexta-feira de cada mês, às 10h30 de Brasília, e é feito pelo órgão de estatística do trabalho do governo americano, a partir de uma pesquisa com cerca de 119 mil empresas.",
      "Não entram trabalhador rural, autônomo nem doméstico: é um retrato do emprego formal.",
      { tipo: "titulo", texto: "Por que um número de lá importa aqui" },
      "O banco central americano, o Fed, olha o payroll para decidir os juros. A lógica é simples: muito emprego e salário subindo forte fazem as pessoas gastarem mais; gastando mais, os preços sobem; para segurar a inflação, o Fed sobe os juros. Emprego fraco empurra no sentido contrário.",
      "E juro americano mexe com o dólar e com o dinheiro que entra ou sai de países como o Brasil. É por isso que um dado de Washington aparece na sua bolsa e no seu dólar no mesmo dia, sem nenhuma notícia brasileira no meio.",
      { tipo: "titulo", texto: "O que veio no último payroll" },
      {
        tipo: "tabela",
        cabecalho: ["Indicador", "Resultado", "O mercado esperava"],
        linhas: [
          ["Vagas criadas", "29 mil", "90 mil"],
          ["Taxa de desemprego", "4,2%", "4,1%"],
          ["Salário por hora, no mês", "+0,1%", "+0,3%"],
        ],
        legenda: "Dados de setembro de 2026, divulgados em 2 de outubro.",
      },
      "Além de fraco, o número de agosto foi revisado para baixo, de 162 mil para 133 mil vagas. Saúde e educação, comércio e construção abriram vagas; o governo cortou.",
      "Mesmo assim, desemprego de 4,2% ainda é considerado pleno emprego, e a inflação americana segue longe da meta de 2%. Por isso o Fed continua firme, e o mercado ainda vê chance de mais uma ou duas altas de juros nos próximos meses.",
      { tipo: "destaque", texto: "Um dado de emprego lá fora não é motivo para mexer na sua carteira aqui dentro. Mas explica por que o dólar às vezes se mexe sem nenhuma notícia do Brasil." },
    ],
    ferramenta: {
      slug: "rentabilidade-real",
      nome: "Rentabilidade Real",
      href: "/ferramentas/rentabilidade-real",
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Payroll mais fraco: EUA criam menos vagas, desemprego sobe e salários vêm fracos",
      href: "https://www.nordinvestimentos.com.br/blog/payroll-eua-hoje/",
      data: "2026-10-02",
    },
  },
  {
    slug: "producao-industrial-o-que-as-fabricas-dizem-sobre-os-juros",
    titulo: "Produção industrial: o que as fábricas dizem sobre os juros no Brasil",
    resumo:
      "A indústria produziu menos em agosto, bem abaixo do esperado. Entender esse número ajuda a ler o que o Banco Central pode fazer com a Selic — e com o rendimento da sua renda fixa.",
    categoria: "investimentos",
    tags: ["indicadores", "selic-e-juros"],
    data: "2026-10-19",
    tempoLeituraMin: 4,
    capa: "/news/producao-industrial-o-que-as-fabricas-dizem-sobre-os-juros.webp",
    corpo: [
      "Todo mês o IBGE mede quanto a indústria brasileira produziu. É um dos termômetros mais rápidos da economia: fábrica produzindo mais significa mais emprego e mais dinheiro girando; produzindo menos, a economia está esfriando.",
      { tipo: "titulo", texto: "O que aconteceu em agosto de 2026" },
      {
        tipo: "tabela",
        cabecalho: ["Comparação", "Resultado", "O mercado esperava"],
        linhas: [
          ["Contra julho", "−0,6%", "+0,1%"],
          ["Contra agosto de 2025", "−1,2%", "−0,2%"],
          ["Acumulado no ano", "+0,8%", "—"],
          ["Em 12 meses", "+0,6%", "—"],
        ],
        legenda: "Produção industrial de agosto de 2026.",
      },
      "A queda foi espalhada: 16 dos 25 ramos da indústria produziram menos que em julho. Fumo, remédios e mineração — puxada pelo minério de ferro — caíram. Quem segurou foi a comida: açúcar, soja, suco de laranja e carnes.",
      "Dá para ver a mudança de ritmo no ano: a indústria cresceu 4,3% de janeiro a abril e perdeu 3,1% de maio a agosto. As máquinas e equipamentos, que mostram se as empresas estão investindo, são a única categoria no vermelho em 2026.",
      { tipo: "titulo", texto: "E o que isso tem a ver com a Selic?" },
      "Economia esfriando costuma significar menos pressão nos preços — e é isso que abre espaço para o Banco Central cortar juros. Em setembro, o Copom já baixou a Selic em 0,25 ponto, para 13,75%. Para a reunião seguinte, o mercado ficou dividido: um pouco mais da metade apostava em manter a taxa, o resto em novo corte.",
      { tipo: "destaque", texto: "Selic caindo é boa notícia para quem tem dívida e para quem tem título prefixado. Para quem está todo no pós-fixado, é hora de entender o que muda." },
      "Se o seu dinheiro está no CDB ou no Tesouro Selic, vale ler também o nosso explicador sobre o que acontece com a renda fixa quando os juros caem.",
    ],
    ferramenta: {
      slug: "tesouro-direto",
      nome: "Simulador Tesouro Direto",
      href: "/ferramentas/tesouro-direto",
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "Produção industrial cai 0,6% em agosto e devolve ganhos do início do ano",
      href: "https://www.nordinvestimentos.com.br/blog/producao-industrial-brasil/",
      data: "2026-10-02",
    },
  },
  {
    slug: "pib-dos-eua-por-que-a-maior-economia-mexe-com-o-seu-bolso",
    titulo: "PIB dos EUA: por que a maior economia do mundo mexe com o seu bolso",
    resumo:
      "A economia americana cresceu mais do que se pensava no segundo trimestre. Quando os EUA aceleram, os juros de lá tendem a subir — e isso chega no dólar e nos investimentos daqui.",
    categoria: "investimentos",
    tags: ["economia-americana", "indicadores"],
    data: "2026-10-19",
    tempoLeituraMin: 4,
    capa: "/news/pib-dos-eua-por-que-a-maior-economia-mexe-com-o-seu-bolso.webp",
    corpo: [
      "PIB é a soma de tudo o que um país produz. O dos Estados Unidos é o maior do mundo, e o jeito como ele é divulgado engana quem não está acostumado: o número americano vem \"anualizado\". Ou seja, mostra quanto a economia cresceria num ano inteiro se mantivesse o ritmo daquele trimestre.",
      { tipo: "titulo", texto: "O que veio no segundo trimestre de 2026" },
      "Na terceira e última leitura, o crescimento foi de 2,2% anualizado — bem acima da leitura anterior, de 1,5%. O primeiro trimestre também foi revisado para cima, de 2,1% para 2,5%.",
      {
        tipo: "tabela",
        cabecalho: ["Parte da economia", "Quanto puxou o crescimento"],
        linhas: [
          ["Consumo das famílias", "+2,5 pontos"],
          ["Investimentos (estoques e data centers)", "+0,8 ponto"],
          ["Exportações", "+0,6 ponto"],
          ["Governo", "praticamente zero"],
          ["Importações", "−1,6 ponto"],
        ],
        legenda: "Contribuição de cada parte para o crescimento de 2,2%. Importação entra subtraindo porque é produção feita fora do país.",
      },
      "O destaque foi o consumo: as famílias americanas seguem gastando. A demanda privada dentro do país cresceu 4,6%, contra 1,8% no trimestre anterior.",
      { tipo: "titulo", texto: "Por que isso importa para quem investe no Brasil" },
      "Economia forte com inflação ainda alta leva o Fed a manter os juros altos — o mercado vê boa chance de uma ou duas altas nos próximos meses. Juro alto nos EUA atrai dinheiro para lá, o que costuma fortalecer o dólar e pesar sobre países como o Brasil.",
      { tipo: "destaque", texto: "Quem tem todo o patrimônio em reais sente esse movimento sem perceber. É uma das razões para pensar em ter uma parte do dinheiro fora do país." },
      "Se quiser entender quanto do seu patrimônio faz sentido manter no Brasil, temos um explicador só sobre isso aqui no Novare News.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
    fonte: {
      nome: "Nord Investimentos",
      titulo: "PIB dos EUA é revisado para 2,2% no 2º tri e reforça alta de juros",
      href: "https://www.nordinvestimentos.com.br/blog/pib-dos-eua/",
      data: "2026-09-30",
    },
  },
  /* ══════════════════════════════════════════════════════════════════════
     ⚠️ OS TRÊS ARTIGOS ABAIXO SÃO ORIGINAIS DA NOVARE (23/09/2026).

     O dono mandou três textos da Nord Investimentos como REFERÊNCIA de
     estrutura e profundidade — e é isso que eles são aqui: referência. O
     tema é o mesmo, a estrutura em seções com gráfico é a mesma ideia, e o
     texto foi escrito do zero, com exemplos próprios e a voz da casa.

     Copiar teria sido mais rápido e é exatamente o que não se faz: são
     textos assinados por analistas da Nord (Ronaldo Lee, Guilherme Abreu),
     publicados no site deles.

     ⚠️ SÃO OS PRIMEIROS A USAR BLOCOS (subtítulo, lista, gráfico, tabela).
     Os 24 anteriores seguem em `string[]` puro e não foram tocados.
     ══════════════════════════════════════════════════════════════════════ */
  {
    slug: "conflito-de-interesse-quem-confere-quem-cuida-do-seu-dinheiro",
    titulo: "Conflito de interesse: quem confere quem cuida do seu dinheiro?",
    resumo:
      "Não é sobre caráter, é sobre arranjo. Quando quem monta a carteira é o mesmo que a revisa, o custo não aparece no dia — aparece somado, anos depois.",
    categoria: "investimentos",
    tags: ["consultoria-independente"],
    data: "2026-09-23",
    tempoLeituraMin: 8,
    capa: "/news/conflito-de-interesse-quem-confere-quem-cuida-do-seu-dinheiro.webp",
    destaque: true,
    corpo: [
      "Existe uma pergunta que quase ninguém faz ao profissional que cuida do seu dinheiro, e ela não é sobre rentabilidade: quem confere o trabalho dele?",
      "Na maioria das estruturas patrimoniais brasileiras, a resposta honesta é ninguém. O assessor que montou a carteira é o mesmo que a revisa uma vez por ano. O contador que confere a holding foi indicado pelo advogado que a estruturou. O gerente que sugere o produto é remunerado pela instituição que o fabrica.",
      "Nada disso pressupõe má-fé. É o ponto central deste texto, e vale dizer logo: a esmagadora maioria desses profissionais é honesta e competente. O problema não está no caráter de quem ocupa a cadeira — está no desenho da mesa.",
      { tipo: "destaque", texto: "Problema de arranjo não se resolve com boa intenção. Se resolve com regra escrita antes." },
      { tipo: "titulo", texto: "A pergunta certa não é se existe conflito" },
      "Quando olhamos uma estrutura patrimonial, a pergunta nunca é se existe conflito de interesse. Existe sempre. A pergunta é qual e de que tamanho.",
      "Todo modelo de remuneração cria um incentivo, e todo incentivo puxa a decisão para algum lado:",
      {
        tipo: "lista",
        itens: [
          "Quem ganha comissão por produto tem incentivo a recomendar o produto que paga mais, não o que serve melhor.",
          "Quem ganha por movimentação tem incentivo a movimentar mais do que o necessário.",
          "Quem ganha para manter uma estrutura tem incentivo a não sugerir que ela seja simplificada.",
          "Quem cobra percentual sobre o patrimônio financeiro — inclusive nós — tem incentivo contra tudo o que reduz esse número: quitar uma dívida, comprar um imóvel, capitalizar a empresa.",
        ],
      },
      "Repare que a última linha é a nossa. Está aqui de propósito: um texto sobre conflito de interesse que esconde o próprio conflito não vale a leitura. O modelo da Novare reduz os conflitos de produto e de giro, porque não recebemos comissão de banco, corretora ou seguradora. Não os zera — e dizer que zera seria justamente o tipo de frase que este artigo existe para desmontar.",
      { tipo: "titulo", texto: "Onde o conflito mora, por tipo de profissional" },
      "A tabela abaixo é um mapa de incentivos, não um veredito sobre pessoas. Um profissional com incentivo desalinhado pode fazer um trabalho excelente; um com incentivo alinhado pode fazer um trabalho ruim. O que o mapa mostra é onde é preciso olhar com mais atenção.",
      {
        tipo: "tabela",
        cabecalho: ["Quem", "Conflito de produto", "Conflito de remuneração", "Quem o fiscaliza"],
        linhas: [
          ["Gerente de banco", "Alto — vende o que a casa fabrica", "Alto — metas por produto", "A própria instituição"],
          ["Assessor comissionado", "Alto — recebe por distribuição", "Alto — varia por operação", "A corretora que o remunera"],
          ["Corretor de seguros", "Alto — comissão embutida", "Alto — percentual do prêmio", "A seguradora"],
          ["Advogado patrimonial", "Médio", "Médio — monta e mantém", "Ninguém, em geral"],
          ["Contador", "Baixo", "Médio — vive da estrutura", "Ninguém, em geral"],
          ["Consultoria sem comissão", "Baixo", "Médio — fee sobre patrimônio", "Ninguém, salvo se você contratar"],
        ],
        legenda:
          "Grau de conflito por eixo, incluindo o nosso. Nenhuma linha está zerada — inclusive a última.",
      },
      { tipo: "titulo", texto: "O custo não aparece no dia. Aparece somado." },
      "É isso que torna o assunto difícil: conflito de interesse raramente produz um prejuízo visível numa terça-feira. Ele produz meio ponto percentual a mais de taxa, um produto que rende um pouco menos, uma concentração que ninguém escolheu de propósito.",
      "Um ponto percentual ao ano parece pequeno. Sobre vinte anos, não é.",
      { tipo: "grafico", nome: "custo-que-soma", legenda: "Exemplo aritmético: R$ 500 mil a 8% ao ano, com e sem 1% de custo adicional. Não é projeção de rentabilidade." },
      "A diferença de R$ 329 mil no fim não veio de um erro. Veio de uma taxa que ninguém questionou, ano após ano, porque quem poderia questioná-la era quem a recebia.",
      { tipo: "titulo", texto: "Três regras práticas para a sua estrutura" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Separe quem faz de quem confere. Ao menos uma opinião por ano deve vir de alguém que não foi escolhido por quem será avaliado. Não precisa ser auditoria: precisa ser alguém sem interesse no resultado, com acesso à informação inteira e liberdade para discordar.",
          "Escreva a regra do impedimento antes. O que acontece quando quem decide é parte interessada? Ele se afasta sozinho? Quem pode apontar o conflito sem virar inimigo da família? Regra feita durante o conflito vira negociação.",
          "Não espere o acidente. Uma vez por ano, abra a pasta inteira de propósito: todas as estruturas, quanto custa manter cada uma, todos os custos da carteira e todas as remunerações envolvidas — inclusive as que não chegam como boleto.",
        ],
      },
      { tipo: "titulo", texto: "As quatro perguntas que revelam o arranjo" },
      "Se você fizer só uma coisa depois de ler isto, faça estas quatro perguntas a quem cuida do seu patrimônio. As respostas — e a reação a elas — dizem mais do que qualquer apresentação:",
      {
        tipo: "lista",
        itens: [
          "Como exatamente você é remunerado pelo trabalho que faz para mim?",
          "Quais alternativas foram consideradas antes desta recomendação, e por que esta ganhou?",
          "Quais são os três principais riscos do que você está sugerindo?",
          "Quem enxerga o meu patrimônio inteiro, e não só o pedaço que está com você?",
        ],
      },
      "Um profissional que responde as quatro sem rodeios merece mais confiança, não menos. O desconforto com a pergunta costuma ser a própria resposta.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Pedir uma análise independente da carteira",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
  },
  {
    slug: "quanto-do-seu-patrimonio-esta-no-brasil",
    titulo: "Quanto do seu patrimônio está no Brasil?",
    resumo:
      "Provavelmente mais do que o aplicativo mostra. A carteira diz 20% em dólar; o patrimônio inteiro, contando empresa e imóveis, pode dizer 7%.",
    categoria: "investimentos",
    tags: ["diversificacao", "dolar"],
    data: "2026-09-22",
    tempoLeituraMin: 6,
    capa: "/news/quanto-do-seu-patrimonio-esta-no-brasil.webp",
    corpo: [
      "Toda vez que o país entra num ciclo de incerteza — eleição, mudança de regra tributária, ruído institucional —, a mesma pergunta chega: “quanto eu deveria ter fora do Brasil?”",
      "A pergunta é boa. O problema é o denominador que quase todo mundo usa para respondê-la.",
      { tipo: "titulo", texto: "O denominador errado faz a conta parecer melhor" },
      "Quando alguém diz que tem 20% em dólar, quase sempre está falando da carteira de investimentos — o número que aparece no aplicativo da corretora. Só que a carteira raramente é o patrimônio.",
      "Pense num caso comum: um empresário com R$ 3 milhões na carteira, R$ 3 milhões entre a casa e uma sala comercial, e uma empresa que valeria por volta de R$ 2 milhões numa venda. Patrimônio de R$ 8 milhões, dos quais R$ 600 mil estão em ativos internacionais.",
      { tipo: "grafico", nome: "patrimonio-vs-carteira", legenda: "O mesmo valor em dólar, medido contra a carteira e contra o patrimônio inteiro." },
      "São os mesmos R$ 600 mil nos dois casos. Contra a carteira, eles são 20% e parecem uma proteção razoável. Contra o patrimônio inteiro, são 7,5%.",
      { tipo: "destaque", texto: "A pergunta não é “e se der ruim”. É “quanto de mim dá ruim junto?”" },
      { tipo: "titulo", texto: "O problema não é o número. É a correlação." },
      "Se fosse só uma questão de percentual, bastaria comprar mais dólar. O que torna a conta mais séria é que os pedaços esquecidos não são independentes entre si.",
      {
        tipo: "lista",
        itens: [
          "A empresa fatura em real e depende do consumo brasileiro.",
          "Os imóveis são precificados em real e sofrem com juro alto.",
          "A renda — pró-labore, dividendos, aluguel — vem toda em real.",
          "E boa parte da carteira, mesmo a “diversificada”, está em ativos brasileiros.",
        ],
      },
      "Num cenário ruim para o país, esses quatro pedaços pioram ao mesmo tempo. Não é um risco diversificado em quatro lugares: é o mesmo risco, contado quatro vezes.",
      { tipo: "titulo", texto: "Fazer a conta pelo denominador certo muda a dose" },
      "Quando o objetivo passa a ser um percentual do patrimônio, e não da carteira, a matemática muda de tamanho. Para levar aqueles 7,5% até 15% do patrimônio, não basta ajustar um pouco a carteira — seria preciso que perto de 40% dela estivesse em ativos internacionais.",
      "Isso assusta quem olha só a carteira, e faz sentido para quem olha o conjunto. É a mesma dose, medida no copo certo.",
      "Vale dizer o que isto não é: não é recomendação de comprar dólar, nem previsão sobre o Brasil. É um convite a refazer uma conta com o denominador correto antes de decidir qualquer coisa.",
      { tipo: "titulo", texto: "Como calcular a sua exposição de verdade" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Some tudo: carteira, imóveis, participação em empresas, previdência, e o que estiver em nome da holding.",
          "Marque cada item pela moeda e pelo país do risco — não pelo lugar onde está custodiado. Ação de empresa brasileira negociada lá fora continua sendo risco Brasil.",
          "Divida o que é internacional de verdade pelo total. Esse é o seu número.",
          "Só então decida se ele está onde deveria, considerando prazo, objetivo e de onde vem a sua renda.",
        ],
      },
      "Quase todo mundo que faz essa conta pela primeira vez se surpreende. Não porque estava errado — mas porque estava medindo um pedaço e achando que era o todo.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Ver a análise de carteira da Novare",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
  },
  {
    slug: "imposto-sobre-dividendos-o-que-muda-na-sua-conta",
    titulo: "Imposto sobre dividendos: o que muda na sua conta",
    resumo:
      "O fim da isenção não pune quem distribui lucro. Pune quem decide sem entender a mecânica — e as saídas mais vendidas costumam ser as que mais custam.",
    categoria: "investimentos",
    tags: ["imposto-de-renda"],
    data: "2026-09-21",
    tempoLeituraMin: 7,
    capa: "/news/imposto-sobre-dividendos-o-que-muda-na-sua-conta.webp",
    corpo: [
      "Por quase três décadas, dividendo no Brasil chegava líquido na conta do sócio. Isso acabou, e a mudança reorganizou decisões que estavam no piloto automático desde os anos 1990.",
      "O que se vê desde então é uma corrida por soluções — e boa parte delas custa mais do que o imposto que promete evitar.",
      { tipo: "titulo", texto: "A mecânica, em duas camadas" },
      "A regra nova tem duas peças que funcionam juntas, e confundi-las é a origem de quase todo erro que aparece nas conversas:",
      {
        tipo: "lista",
        itens: [
          "Uma retenção na fonte, aplicada sobre distribuições mensais acima de um teto, ao mesmo sócio.",
          "Um imposto mínimo anual sobre a pessoa física, que só começa a morder a partir de determinada renda e sobe em rampa até um teto.",
        ],
      },
      "A segunda peça é a que mais gente entende errado. A alíquota não pula de zero para o máximo: ela sobe gradualmente entre dois pontos de renda anual.",
      { tipo: "grafico", nome: "aliquota-dividendos", legenda: "A alíquota do imposto mínimo sobe em rampa entre as duas faixas — não em degrau." },
      "Isso muda a conclusão prática: não existe um abismo para se evitar a todo custo logo depois do limite. Existe uma inclinação, e ela pode ser administrada ao longo do ano.",
      { tipo: "titulo", texto: "O que costuma não funcionar" },
      "Quatro saídas viraram lugar-comum desde a mudança. Todas têm apelo imediato e problema no médio prazo:",
      {
        tipo: "lista",
        itens: [
          "Represar lucro na holding para não pagar a retenção. O dinheiro fica preso numa estrutura que normalmente rende menos do que renderia na mão do sócio — e a diferença de rentabilidade costuma superar o imposto adiado.",
          "Pulverizar CNPJs para diluir a base. Multiplica contabilidade, obrigação acessória e risco, e a economia raramente paga o custo somado.",
          "Concentrar toda a distribuição em dezembro. Piora o fluxo de caixa do ano inteiro e não resolve a conta anual.",
          "Migrar tudo para isentos no automático. A vantagem relativa dos isentos mudou com a regra nova: o que empatava antes pode não empatar agora.",
        ],
      },
      { tipo: "destaque", texto: "O erro mais caro não é pagar o imposto. É deixar que ele passe a comandar decisões que existiam por outro motivo." },
      { tipo: "titulo", texto: "O que tende a funcionar" },
      {
        tipo: "lista",
        ordenada: true,
        itens: [
          "Planejar a titularidade. A variável mais poderosa é quem recebe, porque as faixas são por pessoa. Isso se resolve com desenho societário e sucessório, não com manobra de última hora.",
          "Distribuir quando existe um objetivo maior do lado de fora — quitar dívida cara, capitalizar outro negócio, executar um plano sucessório — e tratar o imposto como custo de execução, não como veto.",
          "Recalibrar a carteira considerando a nova comparação entre tributado e isento, em vez de repetir a régua antiga.",
        ],
      },
      { tipo: "titulo", texto: "A pergunta que organiza tudo" },
      "Antes de qualquer estrutura, vale responder uma coisa: o que esse dinheiro precisa fazer nos próximos cinco anos? Se a resposta for “ficar parado rendendo pouco dentro de uma holding para adiar imposto”, a conta provavelmente não fecha.",
      "Planejamento tributário que funciona começa pelo objetivo do patrimônio e ajusta o imposto no caminho. O que começa pelo imposto costuma chegar num arranjo caro, complexo e difícil de desmontar depois.",
    ],
    ferramenta: {
      slug: "consultoria-revisao-carteira",
      nome: "Conversar sobre a sua estrutura",
      href: "https://diagnostico.novareapp.com.br/carteira-pontual",
      externo: true,
    },
  },

  {
    slug: "parceria-novare-nord-research-que-nao-vende-produto",
    titulo: "Novare e Nord: research que não vende produto",
    resumo:
      "A parceria que embasa as recomendações da Novare — e por que análise independente é o oposto do que a maioria do mercado chama de recomendação.",
    categoria: "investimentos",
    tags: ["consultoria-independente", "novidades-da-novare"],
    data: "2026-08-22",
    tempoLeituraMin: 4,
    capa: "/news/parceria-novare-nord-research-que-nao-vende-produto.webp",
    corpo: [
      "Existe uma diferença que quase ninguém explica ao investidor comum: quem vende produto financeiro e quem analisa produto financeiro deveriam ser pessoas diferentes. Quando são a mesma, a 'recomendação' que chega até você já nasceu contaminada pela comissão que ela paga.",
      "A Novare é consultoria independente e não recebe comissão de corretora, banco ou seguradora. Isso resolve metade do problema — o lado do conflito de interesse. A outra metade é ter research de qualidade para embasar o que se recomenda, e é aí que entra a parceria oficial com a Nord Investimentos.",
      "A Nord é uma casa de análise independente: o modelo de negócio dela é assinatura de research, não comissão sobre o que o leitor compra. São dois independentes do mesmo lado da mesa — o seu.",
      "Na prática, isso muda o tipo de pergunta que se pode fazer. Em vez de 'qual produto eu compro?', a conversa vira 'faz sentido eu estar exposto a isso, com o meu prazo e o meu colchão?'. É uma pergunta melhor, e só quem não ganha pela venda consegue respondê-la com franqueza.",
      "Vale dizer o que isso não é: nem a Novare nem a parceria transformam o Workspace num serviço de recomendação. As ferramentas e o app de planejamento trabalham com classes de ativo e com a ordem certa das coisas. Recomendação personalizada de produto continua sendo consultoria, com um profissional analisando o seu caso — e assinante do Workspace entra nela com desconto.",
    ],
    ferramenta: {
      slug: "consultoria-investimentos",
      nome: "Ver a consultoria da Novare",
      href: "/consultoria",
    },
  },
  {
    slug: "ganhar-bem-nao-e-o-mesmo-que-estar-seguro",
    titulo: "Ganhar bem não é o mesmo que estar seguro",
    resumo:
      "Renda alta engana: ela some no padrão de vida e não vira patrimônio. O que separa quem ganha bem de quem está seguro é a taxa de poupança, não o salário.",
    categoria: "organizacao",
    tags: ["planejamento-financeiro", "orcamento"],
    data: "2026-08-21",
    tempoLeituraMin: 5,
    capa: "/news/ganhar-bem-nao-e-o-mesmo-que-estar-seguro.webp",
    corpo: [
      "Há uma armadilha silenciosa em carreiras de renda alta: cada aumento vem acompanhado de um upgrade no padrão de vida. Carro melhor, escola melhor, viagem melhor. A renda sobe, a despesa sobe junto, e a sobra no fim do mês continua igual — às vezes menor.",
      "É por isso que médico, advogado e engenheiro sênior aparecem com frequência entre quem ganha muito e tem pouco patrimônio líquido. Não é falta de disciplina; é que ninguém nunca mediu a única coisa que importa nessa conta.",
      "Essa coisa é a taxa de poupança: quanto por cento do que entra realmente sobra. Alguém que ganha R$ 40 mil e guarda 5% acumula menos que alguém que ganha R$ 12 mil e guarda 25%. Em vinte anos, a diferença não é sutil — é de vidas diferentes.",
      "A boa notícia é que taxa de poupança é uma coisa que você controla, e salário nem sempre é. Ela sobe de dois jeitos: cortando o que não te dá alegria proporcional ao custo, ou congelando o padrão de vida no próximo aumento em vez de gastá-lo.",
      "O primeiro passo é sempre o mesmo, e é chato: saber o número. Quanto entra, quanto sai, quanto sobra. Sem isso, qualquer plano é chute — e chute com renda alta custa caro, porque a conta demora mais para estourar e o estrago é maior quando estoura.",
    ],
    ferramenta: {
      slug: "planejamento",
      nome: "Descobrir a minha taxa de poupança",
      href: "/ferramentas/orcamento",
    },
  },
  {
    slug: "o-calote-silencioso-inflacao-e-imposto",
    titulo: "O calote silencioso: inflação e imposto",
    resumo:
      "O rendimento que aparece no extrato não é o que você ganhou. Entre a taxa anunciada e o dinheiro que sobra existem dois pedágios — e um deles não aparece em lugar nenhum.",
    categoria: "investimentos",
    tags: ["inflacao", "imposto-de-renda", "rentabilidade"],
    data: "2026-08-20",
    tempoLeituraMin: 5,
    capa: "/news/o-calote-silencioso-inflacao-e-imposto.webp",
    corpo: [
      "Todo investidor aprende a olhar a taxa anunciada: 'CDI + 1%', '110% do CDI', 'IPCA + 6%'. O que quase ninguém calcula é quanto disso realmente chega no bolso — porque entre o anúncio e o bolso existem dois pedágios.",
      "O primeiro é o imposto, e esse pelo menos aparece. A tributação regressiva de renda fixa vai de 22,5% sobre o rendimento (até 180 dias) a 15% (acima de 720 dias). Um detalhe que engana muita gente: o imposto incide sobre o ganho NOMINAL, não sobre o ganho real — ou seja, você paga imposto também sobre a parte que só repôs a inflação.",
      "O segundo pedágio é a inflação, e esse é invisível. Se o seu dinheiro rendeu 10% no ano e a inflação foi 5%, você não ficou 10% mais rico: ficou pouco menos de 5%. E a conta correta não é subtrair — é dividir. (1,10 ÷ 1,05) − 1 dá 4,76%, não 5%.",
      "Junte os dois e o número muda de figura. Um investimento a 10% nominais, com inflação de 5% e IR de 15%, entrega cerca de 3,3% de ganho real. É esse número — e só ele — que faz o seu patrimônio crescer de verdade.",
      "Por isso as projeções do planejamento da Novare usam retorno REAL, já descontada a inflação, e não a taxa cheia. Prometer 12% ao ano acima da inflação renderia uma tela mais bonita e um plano que não acontece. O número honesto é menor, e é o único que serve para decidir alguma coisa.",
    ],
    ferramenta: {
      slug: "rentabilidade-real",
      nome: "Calcular meu ganho real",
      href: "/ferramentas/rentabilidade-real",
    },
  },
  {
    slug: "reserva-de-emergencia-os-tres-criterios",
    titulo: "Reserva de emergência: os três critérios que importam",
    resumo:
      "Antes de perguntar onde deixar a reserva, vale saber o que ela precisa entregar. São três exigências — e a rentabilidade não está entre elas.",
    categoria: "organizacao",
    tags: ["reserva-de-emergencia"],
    data: "2026-08-19",
    tempoLeituraMin: 4,
    capa: "/news/reserva-de-emergencia-os-tres-criterios.webp",
    corpo: [
      "A pergunta que todo mundo faz sobre reserva de emergência é 'onde eu deixo?'. É a pergunta errada, e ela leva a escolhas ruins — porque quem procura o melhor rendimento para a reserva acaba colocando o dinheiro em lugar de onde não consegue tirar na hora que precisa.",
      "A reserva tem três exigências, nessa ordem. Primeira: liquidez imediata. Se o dinheiro demora três dias para cair na conta, ele não serve para o pneu que estourou hoje. Segunda: previsibilidade — o valor não pode oscilar. Uma reserva que caiu 8% justo no mês em que você foi demitido deixou de ser reserva.",
      "Terceira, e só então: rendimento. Não porque não importe, mas porque é a exigência que se sacrifica primeiro. A função da reserva não é enriquecer você; é impedir que um imprevisto vire dívida de cartão a 14% ao mês. O 'rendimento' real dela é o juro que você não pagou.",
      "Sobre o tamanho: a régua clássica é de três a seis meses do seu custo mensal — não da sua renda, do seu custo. Quem é CLT com estabilidade fica bem na ponta de baixo. Autônomo, PJ, comissionado ou dono de negócio precisa da ponta de cima, ou mais: renda que varia exige colchão que compensa a variação.",
      "E há uma regra que quase ninguém segue: a reserva vem antes de investir em qualquer coisa com risco. Investir com a reserva incompleta é construir o segundo andar sem a fundação — funciona, até o primeiro tremor.",
    ],
    ferramenta: {
      slug: "reserva",
      nome: "Calcular a minha reserva",
      href: "/ferramentas/reserva",
    },
  },
  {
    slug: "isencao-do-ir-2026-quem-ficou-de-fora",
    titulo: "A isenção do IR até R$ 5.000: quem ficou de fora e por quê",
    resumo:
      "2026 trouxe isenção para quem ganha até R$ 5.000 por mês, mas a régua não é uma linha reta — e é aí que mora o erro mais comum de quem calcula o próprio salário.",
    categoria: "trabalho",
    tags: ["imposto-de-renda", "salario-e-clt"],
    data: "2026-07-14",
    tempoLeituraMin: 5,
    capa: "/news/isencao-do-ir-2026-quem-ficou-de-fora.webp",
    destaque: true,
    corpo: [
      "Desde 2026, quem recebe até R$ 5.000 de salário bruto por mês não paga imposto de renda na fonte. É a mudança mais sentida da tabela em anos — e também a mais mal entendida.",
      "O erro comum é achar que a isenção acaba de uma vez em R$ 5.000,01. Não acaba: ela desliga aos poucos, por uma fórmula que reduz o desconto até sumir de vez em R$ 7.350. Entre essas duas faixas, cada real a mais de salário tira um pedaço da isenção — o efeito é parecido com subir de faixa na tabela progressiva, só que mais suave.",
      "Isso muda a conta de quem está perto da fronteira. Um aumento de R$ 200 que levaria o salário de R$ 4.900 para R$ 5.100 pode custar mais imposto do que parece à primeira vista, porque tira uma fatia da isenção — não é só a fatia nova que passa a ser tributada.",
      "A tabela antiga (sem o redutor) ainda existe por baixo: é ela que volta a valer inteira a partir de R$ 7.350. O redutor é uma ponte entre a isenção total e a tabela cheia, não uma faixa nova.",
      "Vale conferir o próprio holerite com a regra nova, porque departamento de pessoal às vezes ainda aplica sistemas desatualizados — e a diferença, por menor que pareça no mês, se acumula no ano inteiro.",
    ],
    ferramenta: {
      slug: "salario-liquido",
      nome: "Salário Líquido",
      href: "/ferramentas/salario-liquido",
    },
  },
  {
    slug: "rescisao-o-que-a-empresa-e-obrigada-a-pagar",
    titulo: "Rescisão: o que a empresa é obrigada a pagar, verba por verba",
    resumo:
      "Aviso prévio, 13º proporcional, férias vencidas, multa do FGTS — cada verba tem uma regra própria, e o termo de rescisão nem sempre chega com todas elas.",
    categoria: "trabalho",
    tags: ["salario-e-clt"],
    data: "2026-06-22",
    tempoLeituraMin: 6,
    capa: "/news/rescisao-o-que-a-empresa-e-obrigada-a-pagar.webp",
    corpo: [
      "Demissão sem justa causa vem com uma lista de verbas — e cada uma segue uma regra diferente. Confundir uma com a outra é o motivo mais comum de assinar um termo de rescisão faltando dinheiro.",
      "O saldo de salário paga só os dias trabalhados no mês da saída. O aviso prévio, quando indenizado (a empresa dispensa o cumprimento), soma 30 dias mais 3 por ano de casa — até o teto de 90 dias. O 13º e as férias entram proporcionais ao tempo trabalhado no ano corrente, sempre com o terço constitucional por cima.",
      "A multa de 40% incide sobre TUDO o que foi depositado no FGTS ao longo do contrato — não só nos últimos meses. É por isso que ela costuma ser a maior verba da conta, principalmente em contratos longos.",
      "Um detalhe que passa batido: só o saldo de salário e o 13º proporcional sofrem desconto de INSS e imposto de renda. Aviso prévio, férias indenizadas, multa e saque do FGTS chegam limpos, sem desconto nenhum.",
      "Quem foi demitido sem justa causa ainda tem direito ao seguro-desemprego, desde que cumpra o tempo mínimo trabalhado — e esse dinheiro não aparece no termo de rescisão: o pedido é feito à parte, pelo aplicativo da Carteira de Trabalho Digital.",
    ],
    ferramenta: {
      slug: "rescisao",
      nome: "Cálculo de Rescisão",
      href: "/ferramentas/rescisao",
    },
  },
  {
    slug: "vender-dias-de-ferias-vale-a-pena",
    titulo: "Vender dias de férias vale a pena? A conta que ninguém faz",
    resumo:
      "O abono pecuniário — vender até 10 dias de férias — não sofre desconto de INSS nem de imposto de renda. Isso muda mais o líquido do que parece.",
    categoria: "trabalho",
    tags: ["salario-e-clt"],
    data: "2026-05-30",
    tempoLeituraMin: 4,
    capa: "/news/vender-dias-de-ferias-vale-a-pena.webp",
    corpo: [
      "A lei permite vender até um terço das férias — dez dos trinta dias — em troca de dinheiro extra em vez de descanso. É o chamado abono pecuniário, e ele tem uma vantagem que passa despercebida: é isento de INSS e de imposto de renda.",
      "Isso significa que o mesmo valor bruto rende mais líquido quando vendido do que quando gozado, porque a parte tributada da conta encolhe. A diferença cresce junto com o salário — quanto maior a faixa de imposto, maior o ganho de vender em vez de tirar.",
      "A conta não é só financeira, claro: dez dias de descanso valem alguma coisa que planilha nenhuma calcula. Mas para quem está decidindo entre juntar dinheiro para um objetivo específico ou tirar o mês inteiro, vale saber o tamanho exato da diferença antes de escolher.",
    ],
    ferramenta: {
      slug: "ferias",
      nome: "Calculadora de Férias",
      href: "/ferramentas/ferias",
    },
  },
  {
    slug: "13o-salario-por-que-a-segunda-parcela-vem-menor",
    titulo: "13º salário: por que a segunda parcela vem sempre menor",
    resumo:
      "A primeira parcela do 13º chega sem nenhum desconto. Todo o INSS e o imposto de renda do ano caem de uma vez só na segunda — e é aí que o orçamento de dezembro costuma furar.",
    categoria: "trabalho",
    tags: ["salario-e-clt", "imposto-de-renda"],
    data: "2026-05-12",
    tempoLeituraMin: 4,
    capa: "/news/13o-salario-por-que-a-segunda-parcela-vem-menor.webp",
    corpo: [
      "O 13º salário é pago em duas parcelas, e as duas metades não são iguais na prática — mesmo sendo o mesmo valor bruto dividido ao meio.",
      "A primeira, paga até 30 de novembro, é um adiantamento limpo: sem desconto de INSS, sem imposto de renda. A segunda, paga até 20 de dezembro, carrega o desconto do 13º INTEIRO — calculado sobre o valor cheio, e separado do salário do mês.",
      "É por isso que quem planeja o 13º como 'metade em novembro, metade igual em dezembro' costuma se surpreender: a conta certa é bruto menos todo o desconto, tudo concentrado na segunda parcela.",
      "Para quem tem dependentes, o abatimento de R$ 189,59 por dependente também entra na conta do 13º — vale conferir se o RH aplicou corretamente antes de contar com o valor exato.",
    ],
    ferramenta: {
      slug: "decimo-terceiro",
      nome: "13º Salário",
      href: "/ferramentas/decimo-terceiro",
    },
  },
  {
    slug: "juro-real-o-numero-que-decide-se-voce-fica-mais-rico",
    titulo: "Juro real: o número que decide se você está ficando mais rico",
    resumo:
      "Rendimento nominal alto não é sinônimo de ganho de verdade. O juro real — o que sobra depois da inflação — é a única conta que responde se o seu patrimônio está mesmo crescendo.",
    categoria: "investimentos",
    tags: ["rentabilidade", "inflacao"],
    data: "2026-04-18",
    tempoLeituraMin: 5,
    capa: "/news/juro-real-o-numero-que-decide-se-voce-fica-mais-rico.webp",
    destaque: true,
    corpo: [
      "Um investimento que rende 12% ao ano parece ótimo até você lembrar que a inflação também corrói o poder de compra do dinheiro no mesmo período. O que sobra depois desse desconto é o juro real — e é ele, não o nominal, que diz se o patrimônio está de fato crescendo.",
      "O erro mais comum é fazer a conta por subtração: 12% de rendimento menos 4,5% de inflação 'dá' 7,5% real. Está errado, e subestima menos o tamanho do erro do que se imagina. A conta certa divide um mais a taxa pela inflação, porque a inflação também corrói o próprio rendimento, não só o principal.",
      "A diferença entre as duas contas cresce quando a inflação sobe — em cenários de juro e inflação altos, a subtração pode superestimar o ganho real em mais de um ponto percentual. Ao longo de vários anos, isso muda a trajetória inteira de um plano financeiro.",
      "Juro real negativo significa perder dinheiro andando: o número na tela cresce, mas ele compra menos coisa do que comprava antes. É o cenário mais comum da poupança em anos de inflação alta — e o motivo pelo qual ela raramente é a melhor opção de reserva de longo prazo.",
    ],
    ferramenta: {
      slug: "rentabilidade-real",
      nome: "Rentabilidade Real",
      href: "/ferramentas/rentabilidade-real",
    },
  },
  {
    slug: "financiar-carro-e-diferente-de-financiar-casa",
    titulo: "Financiar carro é diferente de financiar casa — e a conta muda tudo",
    resumo:
      "O carro perde valor todo mês; a casa, historicamente, não. Isso muda qual sistema de amortização faz mais sentido, e por quanto tempo vale a pena esticar o prazo.",
    categoria: "organizacao",
    tags: ["financiamento"],
    data: "2026-03-25",
    tempoLeituraMin: 5,
    capa: "/news/financiar-carro-e-diferente-de-financiar-casa.webp",
    corpo: [
      "Financiamento de veículo e financiamento imobiliário parecem a mesma conta — parcela, juros, prazo — mas o bem por trás de cada um se comporta de um jeito completamente diferente, e isso deveria mudar a decisão.",
      "Um carro perde valor todo mês, quase sempre mais rápido do que a dívida diminui nos primeiros anos. Esticar o prazo para caber no orçamento é a forma mais comum de terminar 'devendo mais do que o carro vale' — o chamado saldo devedor negativo.",
      "Já um imóvel, historicamente, valoriza (ou pelo menos preserva valor) no longo prazo. Isso muda o cálculo de risco: um prazo mais longo na casa própria é uma decisão bem menos arriscada do que o mesmo prazo esticado no carro.",
      "Na prática, isso aponta para uma regra simples: financiamento de carro deveria ser o mais curto que o orçamento aguentar; financiamento de casa pode ser mais longo, desde que a parcela caiba com folga — porque o tempo, ali, costuma jogar a favor.",
    ],
    ferramenta: {
      slug: "financiamento-carro",
      nome: "Financiamento do Carro",
      href: "/ferramentas/financiamento?tipo=carro",
    },
  },
  {
    slug: "selic-caindo-o-que-muda-na-renda-fixa",
    titulo: "Selic caindo: o que muda pra quem tem CDB e Tesouro",
    resumo:
      "Quando a Selic cai, papel pós-fixado rende menos — mas o prefixado e o IPCA+ comprado antes da queda ficam mais valiosos. Entender a diferença evita resgatar na hora errada.",
    categoria: "investimentos",
    tags: ["selic-e-juros", "renda-fixa", "tesouro-direto"],
    data: "2026-02-27",
    tempoLeituraMin: 5,
    capa: "/news/selic-caindo-o-que-muda-na-renda-fixa.webp",
    corpo: [
      "Ciclo de queda de juros mexe com a renda fixa de formas opostas, dependendo do tipo de papel — e confundir os efeitos leva gente a vender na hora errada.",
      "Papel pós-fixado (CDB e Tesouro Selic, por exemplo) rende acompanhando a taxa do dia. Quando a Selic cai, o rendimento futuro cai junto — mas o que já foi pago não muda, e não há por que se desfazer do papel antes do combinado.",
      "Já o prefixado comprado ANTES da queda trava a taxa alta por todo o prazo — com a Selic mais baixa, esse papel vale mais no mercado secundário do que um comprado depois. É o efeito inverso do que a intuição sugere.",
      "O Tesouro IPCA+ soma inflação a uma taxa fixa: protege o poder de compra independente do que a Selic fizer, o que o torna o mais indicado para quem está guardando para um objetivo de longo prazo, não para especular com o ciclo de juros.",
    ],
    ferramenta: {
      slug: "simulador-cdi",
      nome: "Simulador CDI",
      href: "https://novareapp.com.br/ferramentas/simulador-de-renda-fixa",
      externo: true,
    },
  },
  {
    slug: "reserva-de-emergencia-quanto-e-o-suficiente",
    titulo: "Reserva de emergência: quanto é o suficiente, de verdade",
    resumo:
      "Seis meses de custo fixo é a regra mais repetida — e a mais genérica. O número certo depende de quem paga as contas na casa e do quanto o emprego é estável.",
    categoria: "organizacao",
    tags: ["reserva-de-emergencia"],
    data: "2026-01-30",
    tempoLeituraMin: 4,
    capa: "/news/reserva-de-emergencia-quanto-e-o-suficiente.webp",
    corpo: [
      "'Seis meses de despesas' é a regra que todo mundo já ouviu sobre reserva de emergência — mas ela é um ponto de partida, não uma resposta única para todo mundo.",
      "Quem é CLT, com renda mais previsível e direito a seguro-desemprego, pode se sentir seguro com uma reserva menor. Quem é autônomo, ou vive de comissão, ou é o único a pagar as contas da casa, geralmente precisa de mais — às vezes o dobro.",
      "O detalhe que passa despercebido: a reserva se calcula sobre o CUSTO FIXO, não sobre a renda. Alguém que ganha bem mas gasta pouco precisa de uma reserva menor do que alguém que ganha o mesmo, mas vive no limite do orçamento todo mês.",
      "Onde guardar importa tanto quanto quanto guardar: o dinheiro da reserva precisa estar disponível em, no máximo, um dia — o que tira da lista qualquer investimento com prazo de resgate mais longo, mesmo que renda mais.",
    ],
    ferramenta: {
      slug: "reserva-emergencia",
      nome: "Reserva de Emergência",
      href: "/ferramentas/reserva",
    },
  },
  {
    slug: "orcamento-que-sobrevive-ao-mes",
    titulo: "O orçamento que sobrevive ao mês: o método antes da planilha",
    resumo:
      "A maioria dos orçamentos morre na segunda semana porque nasce categorizado demais. O método que funciona começa simples e vai ganhando detalhe com o tempo.",
    categoria: "organizacao",
    tags: ["orcamento"],
    data: "2026-01-08",
    tempoLeituraMin: 4,
    capa: "/news/orcamento-que-sobrevive-ao-mes.webp",
    corpo: [
      "Orçamento com vinte categorias — 'streaming', 'padaria', 'uber', 'farmácia' — costuma durar duas semanas antes de a pessoa desistir de lançar cada gasto. O problema não é falta de disciplina: é o método pedindo esforço demais desde o primeiro dia.",
      "Um jeito que funciona melhor: começar com poucas categorias grandes (moradia, alimentação, transporte, o resto) e só quebrar em mais detalhe DEPOIS de ver, por um mês ou dois, onde o dinheiro realmente concentra.",
      "O primeiro real que sobra do mês tem destino antes de qualquer outro gasto — é a lógica por trás do 'pague-se primeiro': separar a parte da reserva ou do investimento assim que a renda entra, não esperar sobrar no fim do mês, porque quase nunca sobra.",
      "Orçamento que não sobrevive não é um fracasso do método — é sinal de que ele estava complicado demais para a rotina de quem ia usá-lo. Simplificar não é preguiça: é o que faz o hábito pegar.",
    ],
    ferramenta: {
      slug: "orcamento-inteligente",
      nome: "Orçamento Inteligente",
      href: "/ferramentas/orcamento",
    },
  },
  {
    slug: "planejamento-financeiro-o-app-que-monta-seu-plano-sozinho",
    titulo: "O app que monta seu plano financeiro sem consultor no meio",
    resumo:
      "Retrato, diagnóstico, plano de ação e acompanhamento mensal — tudo calculado na hora, a partir do que você preenche. É o método da consultoria, escrito em software.",
    categoria: "ia",
    tags: ["planejamento-financeiro", "novidades-da-novare"],
    data: "2026-08-25",
    tempoLeituraMin: 6,
    capa: "/news/planejamento-financeiro-o-app-que-monta-seu-plano-sozinho.webp",
    destaque: true,
    corpo: [
      "Planejamento financeiro sempre teve um gargalo: alguém precisava sentar com você, ouvir sua vida, montar a planilha e devolver o plano. Isso funciona, mas custa caro e depende da agenda de outra pessoa — por isso a maioria nunca chega a ter um plano de verdade.",
      "O FINPLAN, o app de planejamento financeiro da Novare, tira esse gargalo. Você preenche seu retrato financeiro numa trilha de oito blocos curtos — renda, despesas, dívidas, patrimônio, proteção, objetivos e o seu jeito com dinheiro — e leva uns dez minutos, com liberdade de parar no meio e voltar depois.",
      "Ao terminar, o diagnóstico sai na hora: quanto sobra por mês, quanto do que você ganha vai para dívida, sua reserva em meses de custo e uma nota de risco de A a E. Nada disso espera aprovação: é aritmética sobre os seus próprios números, calculada no seu navegador.",
      "Em seguida vem o Marco Horizonte — o patrimônio que sustenta para sempre a renda que você quer, calculado pela regra dos 4% com retorno real de 5% ao ano. Se a conta não fecha no ritmo atual, o app mostra as três alavancas que a fecham: guardar mais por mês, esperar mais alguns anos, ou buscar rentabilidade maior.",
      "O plano de ação nasce aplicado, sem ninguém precisar 'liberar': completar a reserva de emergência, atacar a dívida de maior juro primeiro, cortar na maior despesa, e o aporte mensal recomendado com a divisão por classe de ativo. Cada meta vem com valor e prazo.",
      "Depois é acompanhamento: você lança como foi o mês, fecha, e o app abre o mês seguinte já preenchido para você só ajustar o que mudou. A evolução do patrimônio vira uma linha do tempo, e o relatório completo sai em PDF quando você quiser.",
      "Uma coisa o app deliberadamente não faz: indicar produto, corretora ou ativo. Ele trabalha com classes e com a ordem certa das coisas. Recomendação personalizada exige um profissional analisando o seu caso — e para isso a Novare tem consultoria, com desconto para assinante.",
    ],
    ferramenta: {
      slug: "planejamento",
      nome: "Montar meu plano",
      href: "/fincash",
    },
  },
  {
    slug: "workspace-novare-uma-assinatura-tudo-liberado",
    titulo: "Workspace Novare: uma assinatura, tudo liberado",
    resumo:
      "Sem plano básico e sem versão premium. Uma mensalidade só libera o FINCASH, a Íris e as ferramentas — e ainda dá desconto na consultoria particular.",
    categoria: "ia",
    tags: ["novidades-da-novare"],
    data: "2026-08-24",
    tempoLeituraMin: 4,
    capa: "/news/workspace-novare-uma-assinatura-tudo-liberado.webp",
    corpo: [
      "Quase todo serviço financeiro on-line usa o mesmo truque: três planos lado a lado, o do meio destacado, e o recurso de que você precisa sempre no mais caro. O Workspace Novare não tem degrau nenhum. É uma assinatura só, e ela libera tudo.",
      "O que entra: o FINPLAN completo, com retrato, diagnóstico, plano de ação, acompanhamento mensal e relatório em PDF. A Íris, a IA que lê seu extrato e acha assinatura esquecida, tarifa e juro escondido. E todas as calculadoras e simuladores da casa.",
      "O que não entra, dito na cara: a consultoria particular. Ela é analisada caso a caso e cobrada à parte, porque escopo de gente não cabe numa tabela. O que a assinatura dá é desconto em qualquer formato que você contratar — e é aí que a conta costuma virar, porque um único atendimento com desconto devolve mais do que o ano inteiro de assinatura.",
      "Boa parte do Workspace, aliás, continua aberta a quem não assina: as calculadoras, o Novare News e os indicadores ao vivo do Banco Central seguem gratuitos, sem login. A assinatura é para quem quer o plano de verdade — salvo na conta, revisado e acompanhado.",
      "E o risco de experimentar é zero, mas por outro caminho: são sete dias de garantia incondicional. Você assina, usa tudo, e se não fizer sentido pede o dinheiro de volta — a devolução é automática, feita pela plataforma de pagamento, e ninguém pergunta o motivo.",
    ],
    ferramenta: {
      slug: "assinar",
      nome: "Ver o que entra na assinatura",
      href: "/assinar",
    },
  },
  {
    slug: "conversar-com-a-iris-a-ia-que-nao-ganha-comissao",
    titulo: "Agora dá para conversar com a Íris",
    resumo:
      "A IA financeira da Novare ganhou chat: pergunte sobre juro composto, reserva de emergência ou por onde começar. Ela explica e organiza — e não indica produto nenhum.",
    categoria: "ia",
    tags: ["inteligencia-artificial", "novidades-da-novare"],
    data: "2026-08-23",
    tempoLeituraMin: 3,
    capa: "/news/conversar-com-a-iris-a-ia-que-nao-ganha-comissao.webp",
    corpo: [
      "A Íris já lia extrato: você colava os lançamentos e ela devolvia para onde o dinheiro estava indo, com assinatura esquecida e tarifa separadas do resto. Agora ela também conversa.",
      "Dá para perguntar o que quiser sobre a sua vida financeira: o que é CDI e por que ele aparece em tudo, quanto de reserva de emergência faz sentido no seu caso, se vale mais quitar dívida ou investir, por onde começar quando parece que não sobra nada.",
      "Ela responde curto, em português, usando os números que você trouxer. E é honesta sobre a ordem das coisas — reserva antes de risco, dívida cara antes de investimento, proteção antes de acelerar.",
      "O que ela não faz, e isso é regulatório, não é modéstia: não recomenda produto, ativo, fundo, corretora ou banco, e não diz se um investimento específico vale a pena. Recomendação personalizada exige um consultor com o seu caso na mesa. Se você pedir isso, ela vai dizer exatamente isso — e depois responder a parte conceitual da pergunta, que essa ela pode.",
      "A Novare não recebe comissão de nenhum produto financeiro. É justamente por isso que a Íris pode falar a verdade sobre o que você está pagando.",
    ],
    ferramenta: {
      slug: "iris",
      nome: "Conversar com a Íris",
      href: "/iris",
    },
  },
  {
    slug: "iris-a-ia-que-le-seu-extrato",
    titulo: "Conheça a Íris, a IA que lê seu extrato e acha o que some",
    resumo:
      "Assinatura esquecida, tarifa, juro escondido — a Íris cola o extrato do seu banco e devolve, em português, para onde o dinheiro está indo. Sem conectar conta nenhuma.",
    categoria: "ia",
    tags: ["inteligencia-artificial", "orcamento", "novidades-da-novare"],
    data: "2026-07-28",
    tempoLeituraMin: 3,
    capa: "/news/iris-a-ia-que-le-seu-extrato.webp",
    corpo: [
      "Quase todo mundo tem uma assinatura esquecida, uma tarifa que ninguém explicou direito, ou um juro rodando baixinho no extrato sem chamar atenção. A Íris existe para caçar exatamente isso.",
      "Funciona sem Open Finance: você arrasta ou cola o extrato do seu banco (CSV ou OFX, os formatos que todo banco exporta), e ela lê tudo no seu próprio navegador — o texto com agência e conta nunca sobe para lugar nenhum. Só os totais já calculados vão para a análise.",
      "Como não vende produto e não ganha comissão de banco nenhum, o que ela mostra é só o que os números dizem: quanto entrou, quanto saiu, o que se repete todo mês e quanto foi parar em tarifa e juro. A primeira leitura é sempre gratuita.",
    ],
    ferramenta: {
      slug: "iris",
      nome: "Conhecer a Íris",
      href: "/iris",
    },
  },
  {
    slug: "reajuste-de-aluguel-igpm-ou-ipca",
    titulo: "Reajuste de aluguel: IGP-M ou IPCA, e o que a lei permite",
    resumo:
      "O índice que corrige o aluguel é o que está escrito no contrato — e a lei só permite aplicar uma vez por ano. Entender a regra muda a conversa com o proprietário na renovação.",
    categoria: "organizacao",
    tags: ["imoveis", "inflacao"],
    data: "2026-07-05",
    tempoLeituraMin: 5,
    capa: "/news/reajuste-de-aluguel-igpm-ou-ipca.webp",
    corpo: [
      "O reajuste do aluguel não é uma escolha do proprietário na hora que ele quiser: a Lei do Inquilinato permite corrigir no máximo uma vez por ano, e sempre pelo índice que está escrito no contrato. Se o contrato diz IGP-M, é IGP-M; se diz IPCA, é IPCA — nenhuma das partes troca sozinha no meio do caminho.",
      "A conta usa o acumulado dos 12 meses ANTERIORES ao aniversário do contrato, não o índice do mês do reajuste. É um detalhe que muda o valor: quem olha só o número mais recente do índice quase sempre calcula errado, para mais ou para menos.",
      "O IGP-M é o índice tradicional de locação, mas ele oscila muito mais que a inflação do dia a dia — em alguns períodos disparou bem acima do custo de vida, em outros ficou abaixo. Por isso o IPCA, que mede a inflação oficial e é menos volátil, virou comum em contratos novos: dá previsibilidade para os dois lados.",
      "E quando o índice fica negativo? Em regra, o aluguel não cai: os contratos preveem reajuste, não redução. Mas um índice negativo é um argumento legítimo de negociação — proprietário que insiste em manter tudo como está num ano em que o índice trabalhou contra ele tende a ceder em outro ponto.",
      "Trocar o índice exige acordo entre as partes, e o momento natural para isso é a renovação. Chegar nessa conversa com a conta pronta — quanto daria por um índice, quanto daria pelo outro — vale mais do que qualquer discussão genérica sobre qual é 'mais justo'.",
    ],
    ferramenta: {
      slug: "reajuste-aluguel",
      nome: "Reajuste de Aluguel",
      href: "/ferramentas/reajuste-aluguel",
    },
  },
  {
    slug: "somar-inflacao-esta-errado",
    titulo: "Por que somar a inflação dos anos dá um número errado",
    resumo:
      "Inflação acumula por multiplicação, não por soma — e a soma sempre subestima. A diferença parece pequena num ano, mas cresce com o tempo e muda qualquer conta de correção.",
    categoria: "organizacao",
    tags: ["inflacao"],
    data: "2026-06-10",
    tempoLeituraMin: 4,
    capa: "/news/somar-inflacao-esta-errado.webp",
    corpo: [
      "Para saber quanto um valor antigo vale hoje, o instinto de quase todo mundo é somar a inflação de cada período e aplicar o total. A conta é intuitiva — e está errada. Índices de inflação acumulam por MULTIPLICAÇÃO dos fatores (um mais a taxa de cada período), nunca por soma.",
      "O motivo é que a inflação de cada mês incide sobre um preço que já subiu nos meses anteriores — é juro sobre juro, só que dos preços. Somar as taxas ignora esse efeito em cascata, e por isso a soma sempre subestima o acumulado verdadeiro.",
      "Num período curto e com inflação baixa, a diferença entre somar e multiplicar é pequena e passa despercebida. Mas ela cresce com o tempo e cresce com a inflação: em correções de vários anos — um aluguel antigo, uma dívida, uma pensão, um contrato — o erro da soma vira dinheiro de verdade saindo do bolso de alguém.",
      "O índice certo para a maioria dessas contas é o IPCA, a inflação oficial do país. E vale lembrar o que a correção significa: um valor corrigido pela inflação não rendeu nada — apenas manteve o poder de compra. Corrigir repõe o que os preços comeram; ganho de verdade é só o que vem acima disso.",
    ],
    ferramenta: {
      slug: "correcao-inflacao",
      nome: "Correção pela Inflação",
      href: "/ferramentas/correcao",
    },
  },
  {
    slug: "tabela-regressiva-ir-renda-fixa",
    titulo: "A tabela regressiva do IR: por que esperar 2 anos muda a conta",
    resumo:
      "Na renda fixa, o imposto sobre o rendimento cai conforme o tempo passa: de 22,5% no curtíssimo prazo até 15% depois de 2 anos. O mesmo papel rende mais líquido só por esperar.",
    categoria: "investimentos",
    tags: ["imposto-de-renda", "renda-fixa"],
    data: "2026-04-02",
    tempoLeituraMin: 5,
    capa: "/news/tabela-regressiva-ir-renda-fixa.webp",
    corpo: [
      "Boa parte da renda fixa — CDB, Tesouro Direto — paga imposto de renda por uma tabela que recompensa a paciência: quanto mais tempo o dinheiro fica aplicado, menor a alíquota. É a chamada tabela regressiva, e ela muda o resultado líquido sem que o investimento em si mude nada.",
      "As faixas são quatro: 22,5% para resgates em até 180 dias, 20% de 181 a 360 dias, 17,5% de 361 a 720 dias e 15% acima de 720 dias. Ou seja: o mesmo papel, com o mesmo rendimento bruto, entrega mais no bolso se o resgate esperar cruzar a fronteira dos 2 anos.",
      "Um detalhe que tranquiliza quem está começando: o imposto incide só sobre o RENDIMENTO, nunca sobre o principal. O dinheiro que você aportou volta inteiro — a mordida é só na parte que cresceu.",
      "Isso cria uma pegadinha de planejamento: resgatar um pouco antes de virar a faixa é jogar alíquota fora. Quem sabe que vai precisar do dinheiro perto de uma dessas fronteiras — 180, 360 ou 720 dias — ganha só por alinhar a data do resgate com a tabela, quando o prazo do objetivo permite.",
      "Existe ainda o caso à parte: LCI e LCA são isentas de imposto de renda para pessoa física. Por isso comparar renda fixa pelo rendimento bruto engana — um papel isento com taxa menor pode entregar mais líquido que um tributado com taxa maior, e só a conta com o imposto na ponta responde qual vence.",
    ],
    ferramenta: {
      slug: "tesouro-direto",
      nome: "Simulador Tesouro Direto",
      href: "/ferramentas/tesouro-direto",
    },
  },
  {
    slug: "quando-procurar-um-consultor-financeiro",
    titulo: "Quando procurar um consultor — e quando a ferramenta resolve",
    resumo:
      "Conta padronizada, a ferramenta resolve sozinha e de graça. Consultor entra quando a decisão carrega contexto de vida: herança, venda de empresa, sucessão, prazo apertado.",
    categoria: "ia",
    tags: ["consultoria-independente", "planejamento-financeiro"],
    data: "2026-03-12",
    tempoLeituraMin: 4,
    capa: "/news/quando-procurar-um-consultor-financeiro.webp",
    corpo: [
      "Nem toda dúvida financeira precisa de um consultor — e admitir isso é o teste mais honesto de quem vende consultoria. Quanto rende tal aplicação, qual o reajuste do aluguel, quanto falta para a reserva: isso é conta padronizada, e ferramenta resolve sozinha, na hora, de graça.",
      "O consultor entra quando a pergunta deixa de ser uma conta e vira uma decisão com contexto de vida. Uma herança recebida, a venda de uma empresa, um plano de sucessão, uma carteira que cresceu além do que dá para administrar sozinho, uma decisão grande com prazo para acontecer — nesses casos, o número certo depende de variáveis que nenhum formulário captura.",
      "A diferença que vale conhecer antes de escolher com quem falar: consultoria independente não ganha comissão de banco. Quem é remunerado pelo produto que indica tem um conflito embutido na recomendação; quem é pago pelo cliente responde só a ele. Não é detalhe — é o que define de que lado da mesa o consultor senta.",
      "Um caminho prático para descobrir de qual dos dois casos é o seu: na Novare, a primeira análise é gratuita. Se a conclusão for que uma ferramenta resolve, você sai com a resposta e sem gastar nada — e se o seu caso realmente pedir acompanhamento, você descobre isso antes de pagar por ele.",
    ],
    ferramenta: {
      slug: "consultoria-diagnostico",
      nome: "Carteira Pontual",
      href: "/consultoria/revisao-carteira",
    },
  },
  {
    slug: "juros-compostos-o-aporte-pequeno-que-vence",
    titulo: "Juros compostos: o aporte pequeno que vence o grande",
    resumo:
      "No juro composto, o rendimento rende sobre o rendimento — e o tempo pesa mais que o valor. É por isso que começar cedo com pouco costuma vencer começar tarde com muito.",
    categoria: "organizacao",
    tags: ["planejamento-financeiro", "rentabilidade"],
    data: "2026-06-05",
    tempoLeituraMin: 4,
    capa: "/news/juros-compostos-o-aporte-pequeno-que-vence.webp",
    corpo: [
      "Juro composto tem uma regra simples que muda tudo: o rendimento de cada período passa a render também. O dinheiro que o dinheiro gerou entra na conta seguinte — e é essa bola de neve, não o valor do aporte, que faz o patrimônio decolar.",
      "A consequência menos intuitiva: o efeito cresce mais com o TEMPO do que com o valor. Quem começa cedo com pouco costuma terminar na frente de quem começa tarde com muito, porque os primeiros anos de aporte são justamente os que mais compõem lá no fim. Cada ano de atraso corta o pedaço da curva que mais engorda.",
      "Isso derruba a desculpa mais comum para não investir: 'esse valor não faz diferença'. Faz — desde que entre logo e fique rendendo. Esperar 'sobrar mais' para começar é trocar o ingrediente mais poderoso da conta, o tempo, por um aumento de aporte que raramente compensa a espera.",
      "Uma pegadinha na hora de simular: taxa anual não vira mensal dividindo por doze. A conversão correta usa raiz e potência composta, porque o juro do mês também compõe ao longo do ano — dividir por doze superestima o rendimento mensal e infla a projeção inteira.",
      "O jeito mais honesto de sentir isso é ver os números lado a lado: dois cenários com datas de início diferentes, mesmo prazo final, e observar onde cada curva termina. A diferença costuma surpreender — e é o melhor argumento para começar este mês, com o valor que der.",
    ],
    ferramenta: {
      slug: "juros-compostos",
      nome: "Juros Compostos",
      href: "/ferramentas/juros-compostos",
    },
  },
  {
    slug: "sac-ou-price-qual-tabela-escolher",
    titulo: "SAC ou Price: a diferença que o gerente não explica",
    resumo:
      "Na SAC a parcela começa maior e cai todo mês; na Price ela é fixa, mas o total de juros sai mais caro. A escolha é entre o orçamento de hoje e o custo do contrato inteiro.",
    categoria: "organizacao",
    tags: ["financiamento", "imoveis"],
    data: "2026-05-20",
    tempoLeituraMin: 5,
    capa: "/news/sac-ou-price-qual-tabela-escolher.webp",
    corpo: [
      "Na hora de financiar a casa, o banco costuma oferecer duas tabelas — SAC e Price — e a explicação raramente vai além de 'uma parcela cai, a outra é fixa'. Só que a diferença entre elas mora no total de juros do contrato, e é aí que a escolha pesa de verdade.",
      "Na SAC, a amortização é constante: todo mês o mesmo pedaço da dívida é abatido. Por isso a parcela COMEÇA MAIOR e vai caindo mês a mês, conforme o saldo devedor encolhe — e, no fim do contrato, o total pago em juros é menor.",
      "Na Price, a parcela é fixa do primeiro ao último mês. Parece mais confortável, mas tem um detalhe que ninguém conta: no começo, quase tudo da parcela é juro e muito pouco amortiza. A dívida demora a ceder — e o total de juros pago no contrato sai maior que na SAC.",
      "A escolha certa, portanto, não é 'qual tabela é melhor', e sim qual restrição manda: se o orçamento de HOJE está apertado, a Price alivia o início; se o objetivo é pagar o menor custo TOTAL, a SAC sai mais barata. É uma troca de conforto agora por dinheiro depois.",
      "Uma ressalva antes de assinar qualquer uma: compare sempre pelo CET, o custo efetivo total — ele inclui tarifas e seguros além da taxa, e é o número que mostra o preço real do financiamento. Simular os dois sistemas lado a lado, com o mesmo valor e prazo, é o jeito de ver a diferença em reais, não em promessa de gerente.",
    ],
    ferramenta: {
      slug: "simulador-financiamento",
      nome: "Financiamento da Casa",
      href: "/ferramentas/financiamento?tipo=casa",
    },
  },
  {
    slug: "amortizar-prazo-ou-parcela",
    titulo: "Amortizar o financiamento: reduzir prazo ou parcela?",
    resumo:
      "Ao usar um dinheiro extra para abater o saldo, cortar PRAZO quase sempre economiza muito mais juros do que reduzir a parcela — e o motivo é mais simples do que parece.",
    categoria: "organizacao",
    tags: ["financiamento", "imoveis"],
    data: "2026-04-28",
    tempoLeituraMin: 4,
    capa: "/news/amortizar-prazo-ou-parcela.webp",
    corpo: [
      "Chegou um dinheiro extra — bônus, restituição, o próprio FGTS, que pode ser usado para amortizar financiamento imobiliário — e o banco pergunta: quer reduzir o prazo ou o valor da parcela? A pergunta parece de detalhe, mas as duas respostas levam a contas completamente diferentes.",
      "Reduzir o PRAZO quase sempre economiza muito mais juros. O motivo: juros são cobrados sobre saldo e sobre tempo — cortar meses do fim do contrato apaga justamente as parcelas mais carregadas de juros que ainda viriam. É o mesmo dinheiro abatendo a mesma dívida, mas matando a parte mais cara dela.",
      "Reduzir a parcela, por outro lado, mantém a dívida viva pelos mesmos anos. O alívio aparece já no mês seguinte, o que é sedutor — mas o contrato continua rodando pelo mesmo tempo, e os juros continuam correndo sobre o que sobrou do saldo durante todos esses anos.",
      "Isso não significa que reduzir parcela seja sempre errado. Faz sentido em uma situação específica: quando o orçamento do mês está apertado e o alívio imediato vale mais do que a economia lá na frente. É uma escolha de fôlego, não de matemática — e tudo bem, desde que seja consciente.",
      "Antes de decidir, vale simular os dois caminhos com o valor exato que você tem em mãos e ver quanto cada um economiza em juros até o fim do contrato. Em geral a diferença é grande o bastante para encerrar a dúvida — e a resposta quase sempre é: prazo.",
    ],
    ferramenta: {
      slug: "simulador-amortizacao",
      nome: "Simulador de Amortização",
      href: "/ferramentas/amortizacao",
    },
  },
  ...ARTIGOS_LEVA_1205,
  ...ARTIGOS_LEVA_2512,
];

export function artigoPorSlug(slug: string): Artigo | undefined {
  return ARTIGOS.find((a) => a.slug === slug);
}

/** Mais recentes primeiro — é a ordem que a listagem usa. */
export function artigosOrdenados(): Artigo[] {
  // ⚠️ `localeCompare`, e não `a.data < b.data ? 1 : -1` (21/11/2026): aquele
  // nunca devolvia 0, e matérias da MESMA data saíam em ordem invertida — a
  // última do bloco virava manchete, e não a primeira, que é a escolhida.
  // Com 0 no empate, o sort (estável) mantém a ordem em que estão aqui.
  return [...ARTIGOS].sort((a, b) => b.data.localeCompare(a.data));
}

/**
 * "Leia também", por ordem de parentesco (05/11/2026):
 * mesma tag > mesma categoria > mais recente.
 *
 * Antes era só a categoria, e a categoria é larga: a matéria da eleição
 * sugeria a do PIB americano porque as duas são "Investimentos". Agora cada
 * tag em comum vale mais que a categoria inteira, e a data só desempata.
 *
 * ⚠️ COMPLETA ATÉ `max` COM OS MAIS RECENTES. Artigo sem tag e com categoria
 * pequena ficava com um ou nenhum relacionado, e a página terminava num beco.
 */
export function artigosRelacionados(atual: Artigo, max = 3): Artigo[] {
  const minhas = new Set(atual.tags ?? []);
  const pontos = (a: Artigo) =>
    (a.tags ?? []).filter((t) => minhas.has(t)).length * 10 +
    (a.categoria === atual.categoria ? 1 : 0);

  // `artigosOrdenados` já vem do mais novo ao mais antigo, e o sort do JS é
  // estável: no empate de pontos, fica a ordem de recência.
  return artigosOrdenados()
    .filter((a) => a.slug !== atual.slug)
    .map((a) => ({ a, p: pontos(a) }))
    .sort((x, y) => y.p - x.p)
    .slice(0, max)
    .map(({ a }) => a);
}

/** Quem assina o artigo — a Equipe Novare quando o campo não diz. */
export function autorDoArtigo(artigo: Artigo): Autor {
  return (
    (artigo.autor && autorPorChave(artigo.autor)) ||
    (autorPorChave(AUTOR_PADRAO) as Autor)
  );
}

/** Os artigos de um autor, mais recentes primeiro. */
export function artigosDoAutor(chave: string): Artigo[] {
  return artigosOrdenados().filter((a) => autorDoArtigo(a).chave === chave);
}

export function ehTag(chave: string): chave is TagArtigo {
  return Object.prototype.hasOwnProperty.call(TAGS, chave);
}

/** Os artigos de uma tag, mais recentes primeiro. */
export function artigosDaTag(tag: TagArtigo): Artigo[] {
  return artigosOrdenados().filter((a) => a.tags?.includes(tag));
}

/**
 * As tags que têm artigo. É desta lista — e não de `TAGS` — que saem as
 * páginas e o sitemap: tag sem artigo seria uma página vazia indexada.
 */
export function tagsEmUso(): TagArtigo[] {
  const usadas = new Set(ARTIGOS.flatMap((a) => a.tags ?? []));
  return (Object.keys(TAGS) as TagArtigo[]).filter((t) => usadas.has(t));
}
