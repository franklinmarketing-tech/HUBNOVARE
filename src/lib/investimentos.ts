import { cache } from "react";
import { unstable_cache } from "next/cache";
import { CATALOGO, type ItemCatalogo } from "@/lib/investimentos-catalogo";
import { serie } from "@/lib/indicadores";

/**
 * O MÓDULO INVESTIMENTOS (pedido do Jefferson, 25/11/2026: "melhor que o
 * TradeMap"). Tudo AUTOMÁTICO desde 06/12/2026:
 *
 *   • A LISTA vem inteira da brapi (`/api/quote/list`, gratuita, sem chave):
 *     todas as ações, units, FIIs, ETFs e BDRs da B3, com preço, variação,
 *     volume, valor de mercado, setor e logo. Código novo entra sozinho; código
 *     que sai da bolsa some sozinho. Guardada por 15 min.
 *   • DIVIDENDOS, 12 MESES e GRÁFICO vêm do gráfico público do Yahoo (1 ano
 *     diário + `events=div`). Para não fazer 2 mil pedidos, a lista calcula só
 *     os MAIS NEGOCIADOS de cada classe (`ENRIQUECER`); a página de cada ativo
 *     calcula o dele na hora.
 *   • STOCKS americanas: a brapi não tem — ficam no catálogo conferido.
 *
 * Se a brapi cair, a lista cai no catálogo conferido (buscado no Yahoo) em vez
 * de ficar vazia. Ativo sem preço ou parado há mais de 10 dias some.
 *
 * ⚠️ CVM: só dados. Nada aqui recomenda comprar ou vender.
 */

import type { Classe, Moeda } from "@/lib/investimentos-formato";
export type { Classe, Moeda };

export const CLASSES: Record<Classe, { titulo: string; curto: string; grupoRotulo: string; moeda: Moeda }> = {
  acoes: { titulo: "Ações da B3", curto: "Ações", grupoRotulo: "Setor", moeda: "R$" },
  fiis: { titulo: "Fundos Imobiliários", curto: "FIIs", grupoRotulo: "Segmento", moeda: "R$" },
  etfs: { titulo: "ETFs da B3", curto: "ETFs", grupoRotulo: "Tipo", moeda: "R$" },
  bdrs: { titulo: "BDRs", curto: "BDRs", grupoRotulo: "Setor", moeda: "R$" },
  stocks: { titulo: "Stocks (EUA)", curto: "Stocks", grupoRotulo: "Setor", moeda: "US$" },
};

/** Quantos dos mais negociados de cada classe ganham 12 meses, dividendos e gráfico na lista. */
const ENRIQUECER: Record<Classe, number> = { acoes: 100, fiis: 80, etfs: 30, bdrs: 30, stocks: 99 };

export type Dividendo = { data: string; valor: number };

/** Uma linha das listas. Os campos do Yahoo ficam nulos para quem não foi enriquecido. */
export type Linha = {
  ticker: string;
  nome: string;
  grupo: string;
  subgrupo: string | null;
  classe: Classe;
  preco: number;
  variacaoDiaPct: number;
  /** Volume FINANCEIRO do dia (quantidade × preço). */
  volume: number | null;
  valorMercado: number | null;
  logo: string | null;
  variacao12mPct: number | null;
  dy12mPct: number | null;
  historico: number[];
};

export type Ativo = Linha & {
  maxima52: number | null;
  minima52: number | null;
  dividendos: Dividendo[];
  /** Soma dos proventos por cota/ação em 12 meses. */
  proventos12m: number;
  /** dd/mm do último pregão. */
  data: string;
};

/* ───────────────────────────── brapi ───────────────────────────── */

type ItemBrapi = {
  stock: string;
  name: string | null;
  close: number | null;
  change: number | null;
  volume: number | null;
  market_cap: number | null;
  logo: string | null;
  sector: string | null;
  subsector: string | null;
  type: "stock" | "fund" | "bdr";
  subType: string | null;
};

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Um tipo da brapi, com até 3 tentativas (o plano gratuito aceita 20 pedidos/min). */
async function pedirBrapi(tipo: "stock" | "fund" | "bdr"): Promise<ItemBrapi[]> {
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    try {
      const r = await fetch(`https://brapi.dev/api/quote/list?type=${tipo}&limit=3000`, { cache: "no-store" });
      if (r.ok) {
        const d = (await r.json()) as { stocks?: ItemBrapi[] };
        if (d.stocks?.length) return d.stocks;
      }
      if (r.status === 429) await espera(Math.min(15, Number(r.headers.get("retry-after")) || 5) * 1000);
    } catch {
      /* tenta de novo */
    }
    await espera(800);
  }
  throw new Error(`brapi sem resposta (${tipo})`);
}

/**
 * A B3 INTEIRA, num pacote só: os 3 tipos pedidos EM SEQUÊNCIA (em paralelo,
 * o build estoura o limite de 20/min) e guardados juntos por 15 min. Só os
 * campos usados, para caber folgado no cache. Se falhar, LANÇA — e nada fica
 * guardado: a próxima visita tenta de novo.
 */
const brapiTudo = cache(
  unstable_cache(
    async (): Promise<ItemBrapi[]> => {
      const out: ItemBrapi[] = [];
      for (const tipo of ["stock", "fund", "bdr"] as const) {
        for (const i of await pedirBrapi(tipo)) {
          out.push({
            stock: i.stock, name: i.name, close: i.close, change: i.change, volume: i.volume,
            market_cap: i.market_cap, logo: i.logo, sector: i.sector, subsector: i.subsector,
            type: i.type, subType: i.subType,
          });
        }
      }
      return out;
    },
    ["investimentos-brapi-v1"],
    { revalidate: 60 * 15 },
  ),
);

/** Os setores da brapi (em inglês) em português, agrupados como o investidor pensa. */
const SETOR_PT: Record<string, string> = {
  Finance: "Bancos e finanças",
  "Energy Minerals": "Petróleo e combustíveis",
  "Non-Energy Minerals": "Mineração e siderurgia",
  "Process Industries": "Química, papel e celulose",
  Utilities: "Energia e saneamento",
  "Retail Trade": "Varejo",
  "Consumer Non-Durables": "Consumo e alimentos",
  "Consumer Durables": "Bens duráveis",
  "Consumer Services": "Serviços ao consumidor",
  "Health Services": "Saúde",
  "Health Technology": "Saúde",
  "Producer Manufacturing": "Indústria",
  "Electronic Technology": "Tecnologia",
  "Technology Services": "Tecnologia",
  Communications: "Telecom",
  Transportation: "Transporte e logística",
  "Distribution Services": "Distribuição",
  "Commercial Services": "Serviços",
  "Industrial Services": "Construção e engenharia",
  Miscellaneous: "Outros",
};

const CURADO = new Map<string, ItemCatalogo>(
  [...CATALOGO.acoes, ...CATALOGO.fiis].map((i) => [i.ticker, i]),
);

/** Nome curto: tira "S.A.", "FUNDO DE INVESTIMENTO IMOBILIÁRIO - FII - RESPONSABILIDADE LIMITADA" etc. */
export function limparNome(bruto: string | null, ticker: string): string {
  if (!bruto || bruto === ticker) return ticker;
  let n = bruto
    .replace(/\s*-?\s*RESPONSABILIDADE LIMITADA/gi, "")
    .replace(/FUNDO DE INVESTIMENTO IMOBILI[AÁ]RIO/gi, "")
    .replace(/FUNDO DE INVESTIMENTO/gi, "")
    .replace(/CLASSE DE [ÍI]NDICE/gi, "")
    .replace(/\s*-\s*FII\b/gi, "")
    .replace(/\bFII\b/gi, "")
    .replace(/\bS\.?\s?A\.?(?=\s|$)/gi, "")
    .replace(/\s+-\s*$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim()
    .replace(/^[-\s]+|[-\s]+$/g, "");
  if (!n) return ticker;
  // CAIXA ALTA vira Título (mantém siglas curtas como "BTG", "XP", "TG").
  if (n === n.toUpperCase()) {
    n = n
      .toLowerCase()
      .split(" ")
      .map((p) => (p.length <= 3 && /^[a-z]+$/.test(p) && !["de", "do", "da", "dos", "das", "e"].includes(p) ? p.toUpperCase() : p.charAt(0).toUpperCase() + p.slice(1)))
      .map((p) => (["De", "Do", "Da", "Dos", "Das", "E"].includes(p) ? p.toLowerCase() : p))
      .join(" ");
  }
  return n.length > 48 ? n.slice(0, 46).trimEnd() + "…" : n;
}

/** Segmento do FII: o conferido; senão, pelo nome; senão, o da brapi quando é útil. */
function segmentoFii(i: ItemBrapi): string {
  const nome = (i.name ?? "").toUpperCase();
  if (/RECEB|CR[EÉ]DITO|SECURIT|\bCRI\b|PAPEL|HIGH YIELD|HIGH GRADE|RENDIMENTOS IMOB/.test(nome)) return "Papel (recebíveis)";
  if (/LOG[IÍ]ST|\bLOG\b|GALP[AÕ]/.test(nome)) return "Logística";
  if (/SHOPPING|MALL/.test(nome)) return "Shoppings";
  if (/CORPORATE|LAJES|OFFICE|ESCRIT|PRIME PROP/.test(nome)) return "Lajes corporativas";
  if (/FUNDO DE FUNDOS|\bFOF\b|MULTIESTRAT/.test(nome)) return "Fundo de fundos";
  if (/AGRO|TERRAS|FAZEND/.test(nome)) return "Agro";
  if (/HOSPITAL|SA[UÚ]DE/.test(nome)) return "Hospitais";
  if (/HOTEL/.test(nome)) return "Hotéis";
  if (/RESID|RENDA URBANA|VAREJO|VAREJ/.test(nome)) return "Renda urbana";
  const m: Record<string, string> = {
    Logística: "Logística",
    Shoppings: "Shoppings",
    Escritórios: "Lajes corporativas",
    Residencial: "Residencial",
    Hospital: "Hospitais",
    Varejo: "Renda urbana",
    Hotel: "Hotéis",
    Híbrido: "Híbrido",
  };
  return (i.subsector && m[i.subsector]) || "Outros";
}

function tipoEtf(i: ItemBrapi): string {
  const n = `${i.stock} ${i.name ?? ""}`.toUpperCase();
  if (/BITCOIN|ETHER|CRIPTO|CRYPTO|HASH|BLOCKCHAIN|SOLANA|\bBTC|\bETH/.test(n)) return "Cripto";
  if (/OURO|GOLD/.test(n)) return "Ouro";
  if (/IMA-?B|IRF-?M|TESOURO|IPCA|SELIC|RENDA FIXA|DEBENT|\bB5|\bFIXA|PR[EÉ]-?FIXAD|\bDI\b/.test(n)) return "Renda fixa";
  if (/S&P|SP500|NASDAQ|USA|EUA|GLOBAL|WORLD|MSCI|EUROPA|CHINA|EMERG|ACWI|TECH|INTERNAC|EXTERIOR|DOW/.test(n)) return "Exterior";
  if (/IMOB|IFIX|REIT/.test(n)) return "Imobiliário";
  return "Ações Brasil";
}

function grupoDe(classe: Classe, i: ItemBrapi): { grupo: string; subgrupo: string | null } {
  const curado = CURADO.get(i.stock);
  // No FII o subsetor da brapi costuma estar errado (MXRF11 = "Logística"): só o segmento conferido.
  if (curado) return { grupo: curado.grupo, subgrupo: classe === "fiis" ? null : i.subsector };
  if (classe === "fiis") return { grupo: segmentoFii(i), subgrupo: null };
  if (classe === "etfs") return { grupo: tipoEtf(i), subgrupo: null };
  return { grupo: (i.sector && SETOR_PT[i.sector]) || "Outros", subgrupo: i.subsector };
}

function daClasse(classe: Classe, i: ItemBrapi): boolean {
  if (classe === "acoes") return i.type === "stock";
  if (classe === "fiis") return i.type === "fund" && i.subType === "fii";
  if (classe === "etfs") return i.type === "fund" && i.subType === "etf";
  if (classe === "bdrs") return i.type === "bdr";
  return false;
}


/* ───────────────────────────── Yahoo ───────────────────────────── */

type RespostaYahoo = {
  chart?: {
    result?: {
      meta: { regularMarketPrice?: number; regularMarketTime?: number; fiftyTwoWeekHigh?: number; fiftyTwoWeekLow?: number; longName?: string; shortName?: string };
      events?: { dividends?: Record<string, { amount: number; date: number }> };
      indicators: { quote: { close: (number | null)[] }[] };
    }[];
  };
};

type Metricas = {
  preco: number;
  variacaoDiaPct: number;
  variacao12mPct: number | null;
  maxima52: number | null;
  minima52: number | null;
  dy12mPct: number | null;
  proventos12m: number;
  dividendos: Dividendo[];
  historico: number[];
  data: string;
  nomeYahoo: string | null;
};

const DEZ_DIAS = 10 * 24 * 3600;
const UM_ANO = 365 * 24 * 3600;
const dataBr = (s: number, ano = false) =>
  new Date(s * 1000).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    ...(ano ? { year: "numeric" } : {}),
    timeZone: "America/Sao_Paulo",
  });

const simboloYahoo = (classe: Classe, ticker: string) => (classe === "stocks" ? ticker : `${ticker}.SA`);

async function metricas(simbolo: string): Promise<Metricas | null> {
  try {
    const r = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(simbolo)}?range=1y&interval=1d&events=div`,
      { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: 60 * 30 } },
    );
    if (!r.ok) return null;
    const res = ((await r.json()) as RespostaYahoo).chart?.result?.[0];
    if (!res) return null;
    const quando = res.meta.regularMarketTime ?? 0;
    if (Date.now() / 1000 - quando > DEZ_DIAS) return null;

    const fech = res.indicators.quote[0].close.filter((v): v is number => typeof v === "number" && v > 0);
    if (fech.length < 2) return null;
    const preco = res.meta.regularMarketPrice ?? fech[fech.length - 1];
    const anterior = fech[fech.length - 2];

    // Só os proventos dos últimos 12 meses (o range "1y" às vezes traz um a mais na borda).
    const corte = Date.now() / 1000 - UM_ANO;
    const divs = Object.values(res.events?.dividends ?? {})
      .filter((d) => d.amount > 0 && d.date >= corte)
      .sort((a, b) => b.date - a.date);
    const soma = divs.reduce((s, d) => s + d.amount, 0);

    const passo = Math.max(1, Math.floor(fech.length / 52));
    const historico = fech.filter((_, i) => i % passo === 0);
    if (historico.at(-1) !== preco) historico.push(preco);

    return {
      preco,
      variacaoDiaPct: (preco / anterior - 1) * 100,
      variacao12mPct: fech.length >= 200 ? (preco / fech[0] - 1) * 100 : null,
      maxima52: res.meta.fiftyTwoWeekHigh ?? Math.max(...fech),
      minima52: res.meta.fiftyTwoWeekLow ?? Math.min(...fech),
      dy12mPct: (soma / preco) * 100,
      proventos12m: soma,
      dividendos: divs.map((d) => ({ data: dataBr(d.date, true), valor: d.amount })),
      historico: historico.map((v) => Math.round(v * 100) / 100),
      data: dataBr(quando),
      nomeYahoo: res.meta.longName ?? res.meta.shortName ?? null,
    };
  } catch {
    return null;
  }
}

/** Roda `fn` em todos os itens, no máximo `n` ao mesmo tempo (para não martelar a fonte). */
async function emLotes<T, R>(itens: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(itens.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, itens.length) }, async () => {
      while (i < itens.length) {
        const k = i++;
        out[k] = await fn(itens[k]);
      }
    }),
  );
  return out;
}

/* ───────────────────────────── listas ───────────────────────────── */

function linhaDoCatalogo(classe: Classe, item: ItemCatalogo, m: Metricas): Linha {
  return {
    ticker: item.ticker,
    nome: item.nome,
    grupo: item.grupo,
    subgrupo: null,
    classe,
    preco: m.preco,
    variacaoDiaPct: m.variacaoDiaPct,
    volume: null,
    valorMercado: null,
    logo: classe === "stocks" ? null : `https://icons.brapi.dev/icons/${item.ticker}.svg`,
    variacao12mPct: m.variacao12mPct,
    dy12mPct: m.dy12mPct,
    historico: m.historico,
  };
}

/** Reserva: o catálogo conferido, direto do Yahoo. É também a fonte das stocks americanas. */
async function listaDoCatalogo(classe: "acoes" | "fiis" | "stocks"): Promise<Linha[]> {
  const itens = CATALOGO[classe];
  const ms = await emLotes(itens, 10, (i) => metricas(simboloYahoo(classe, i.ticker)));
  return itens.flatMap((item, k) => (ms[k] ? [linhaDoCatalogo(classe, item, ms[k]!)] : []));
}

async function montarLista(classe: Classe): Promise<{ linhas: Linha[]; automatica: boolean }> {
  if (classe === "stocks") return { linhas: await listaDoCatalogo("stocks"), automatica: false };

  const bruta = await brapiTudo(); // lança se a brapi não responder: ver `getLista`

  const linhas: Linha[] = bruta
    // Fora o mercado FRACIONÁRIO (PETR4F, ITUB4F, MRSA3BF): é o mesmo papel, duplicaria a lista e o mapa.
    .filter((i) => daClasse(classe, i) && !/\dB?F$/.test(i.stock) && (i.close ?? 0) > 0 && (i.volume ?? 0) > 0)
    .map((i) => {
      const { grupo, subgrupo } = grupoDe(classe, i);
      const curado = CURADO.get(i.stock);
      return {
        ticker: i.stock,
        nome: curado?.nome ?? limparNome(i.name, i.stock),
        grupo,
        subgrupo,
        classe,
        preco: i.close!,
        variacaoDiaPct: i.change ?? 0,
        volume: (i.volume ?? 0) * (i.close ?? 0),
        valorMercado: i.market_cap && i.market_cap > 0 ? i.market_cap : null,
        logo: i.logo && !/BRAPI\.svg$/i.test(i.logo) ? i.logo : null,
        variacao12mPct: null,
        dy12mPct: null,
        historico: [],
      };
    })
    .sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0));

  // Os mais negociados ganham 12 meses, dividendos e o mini-gráfico.
  const topo = linhas.slice(0, ENRIQUECER[classe]);
  const ms = await emLotes(topo, 12, (l) => metricas(simboloYahoo(classe, l.ticker)));
  topo.forEach((l, k) => {
    const m = ms[k];
    if (!m) return;
    l.variacao12mPct = m.variacao12mPct;
    l.dy12mPct = m.dy12mPct;
    l.historico = m.historico;
    // BDR e ETF costumam vir da brapi sem nome (só o código): usa o do Yahoo.
    if (l.nome === l.ticker && m.nomeYahoo) l.nome = limparNome(m.nomeYahoo, l.ticker);
  });

  return { linhas, automatica: true };
}

/**
 * A lista de uma classe, guardada por 15 min no cache de dados da Vercel: a
 * página inicial, a lista e a página do ativo usam a MESMA montagem.
 */
export const getLista = cache(async (classe: Classe): Promise<{ linhas: Linha[]; automatica: boolean }> => {
  try {
    return await unstable_cache(() => montarLista(classe), ["investimentos-lista-v5", classe], { revalidate: 60 * 15 })();
  } catch {
    // brapi fora: a reserva NÃO entra no cache, então a próxima visita tenta a lista completa de novo.
    const reserva = classe === "acoes" || classe === "fiis" ? await listaDoCatalogo(classe) : [];
    return { linhas: reserva, automatica: false };
  }
});

export const getAtivos = cache(async (classe: Classe): Promise<Linha[]> => (await getLista(classe)).linhas);

/* ───────────────────────────── um ativo ───────────────────────────── */

const ORDEM_BUSCA: Classe[] = ["acoes", "fiis", "etfs", "bdrs", "stocks"];

/** Acha a linha do ativo em qualquer classe (lista automática ou catálogo). */
export const acharLinha = cache(async (ticker: string): Promise<Linha | null> => {
  const t = ticker.toUpperCase();
  for (const c of ORDEM_BUSCA) {
    const l = (await getAtivos(c)).find((x) => x.ticker === t);
    if (l) return l;
  }
  return null;
});

export const getAtivo = cache(async (ticker: string): Promise<Ativo | null> => {
  const linha = await acharLinha(ticker);
  if (!linha) return null;
  const m = await metricas(simboloYahoo(linha.classe, linha.ticker));
  if (!m) {
    return { ...linha, maxima52: null, minima52: null, dividendos: [], proventos12m: 0, data: "" };
  }
  return {
    ...linha,
    nome: linha.nome === linha.ticker && m.nomeYahoo ? limparNome(m.nomeYahoo, linha.ticker) : linha.nome,
    preco: m.preco,
    variacaoDiaPct: m.variacaoDiaPct,
    variacao12mPct: m.variacao12mPct,
    dy12mPct: m.dy12mPct,
    historico: m.historico,
    maxima52: m.maxima52,
    minima52: m.minima52,
    dividendos: m.dividendos,
    proventos12m: m.proventos12m,
    data: m.data,
  };
});

/** As referências para comparar 12 meses: o índice da bolsa e o CDI acumulado. */
export const getReferencias = cache(async (classe: Classe) => {
  const indice = classe === "stocks" ? { simbolo: "^GSPC", nome: "S&P 500" } : { simbolo: "^BVSP", nome: "Ibovespa" };
  const [m, cdi] = await Promise.all([metricas(indice.simbolo), serie(4391, 12)]);
  const cdi12 = cdi && cdi.length >= 12 ? (cdi.reduce((a, p) => a * (1 + p.valor / 100), 1) - 1) * 100 : null;
  return { indiceNome: indice.nome, indice12m: m?.variacao12mPct ?? null, cdi12m: cdi12 };
});

export { formatarPreco, formatarPct, formatarGrande, rotaDaClasse } from "@/lib/investimentos-formato";
