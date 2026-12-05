import { cache } from "react";

/**
 * O MÓDULO INVESTIMENTOS (pedido do Jefferson, 25/11/2026, no molde do menu
 * "Investimentos" do TradeMap): ações da B3, fundos imobiliários e stocks
 * americanos, com cotação, variação, 12 meses, faixa de 52 semanas e dividendos.
 *
 * Fonte: o gráfico público do Yahoo Finance, sem chave e sem custo, o mesmo que
 * já alimenta a fita do topo (`indices-bolsa.ts`). Um pedido por ativo, com 1 ano
 * diário e os dividendos (`events=div`), guardado por 30 min.
 *
 * Catálogo FECHADO e curado (os mais negociados). Código que o Yahoo parou de
 * atualizar (ex.: ELET3 virou AXIA3, CCRO3 virou MOTV3) fica fora: ativo sem
 * resposta ou com cotação de mais de 10 dias some da lista, nunca número velho.
 *
 * ⚠️ CVM: só dados. Nada aqui recomenda comprar ou vender.
 */

export type Classe = "acoes" | "fiis" | "stocks";

export type ItemCatalogo = { ticker: string; nome: string; grupo: string };

export const CLASSES: Record<Classe, { titulo: string; curto: string; grupoRotulo: string; moeda: "R$" | "US$"; sufixo: string }> = {
  acoes: { titulo: "Ações da B3", curto: "Ações", grupoRotulo: "Setor", moeda: "R$", sufixo: ".SA" },
  fiis: { titulo: "Fundos Imobiliários", curto: "FIIs", grupoRotulo: "Segmento", moeda: "R$", sufixo: ".SA" },
  stocks: { titulo: "Stocks (EUA)", curto: "Stocks", grupoRotulo: "Setor", moeda: "US$", sufixo: "" },
};

export const CATALOGO: Record<Classe, ItemCatalogo[]> = {
  acoes: [
    { ticker: "ITUB4", nome: "Itaú Unibanco", grupo: "Bancos e finanças" },
    { ticker: "BBDC4", nome: "Bradesco", grupo: "Bancos e finanças" },
    { ticker: "BBAS3", nome: "Banco do Brasil", grupo: "Bancos e finanças" },
    { ticker: "SANB11", nome: "Santander Brasil", grupo: "Bancos e finanças" },
    { ticker: "BPAC11", nome: "BTG Pactual", grupo: "Bancos e finanças" },
    { ticker: "ITSA4", nome: "Itaúsa", grupo: "Bancos e finanças" },
    { ticker: "B3SA3", nome: "B3", grupo: "Bancos e finanças" },
    { ticker: "BBSE3", nome: "BB Seguridade", grupo: "Bancos e finanças" },
    { ticker: "CXSE3", nome: "Caixa Seguridade", grupo: "Bancos e finanças" },
    { ticker: "PETR4", nome: "Petrobras", grupo: "Petróleo e combustíveis" },
    { ticker: "PRIO3", nome: "PRIO", grupo: "Petróleo e combustíveis" },
    { ticker: "VBBR3", nome: "Vibra Energia", grupo: "Petróleo e combustíveis" },
    { ticker: "VALE3", nome: "Vale", grupo: "Mineração, siderurgia e papel" },
    { ticker: "GGBR4", nome: "Gerdau", grupo: "Mineração, siderurgia e papel" },
    { ticker: "CSNA3", nome: "CSN", grupo: "Mineração, siderurgia e papel" },
    { ticker: "USIM5", nome: "Usiminas", grupo: "Mineração, siderurgia e papel" },
    { ticker: "SUZB3", nome: "Suzano", grupo: "Mineração, siderurgia e papel" },
    { ticker: "KLBN11", nome: "Klabin", grupo: "Mineração, siderurgia e papel" },
    { ticker: "AXIA3", nome: "Axia Energia (ex-Eletrobras)", grupo: "Energia e saneamento" },
    { ticker: "EGIE3", nome: "Engie Brasil", grupo: "Energia e saneamento" },
    { ticker: "TAEE11", nome: "Taesa", grupo: "Energia e saneamento" },
    { ticker: "CMIG4", nome: "Cemig", grupo: "Energia e saneamento" },
    { ticker: "CPLE3", nome: "Copel", grupo: "Energia e saneamento" },
    { ticker: "EQTL3", nome: "Equatorial", grupo: "Energia e saneamento" },
    { ticker: "SBSP3", nome: "Sabesp", grupo: "Energia e saneamento" },
    { ticker: "ABEV3", nome: "Ambev", grupo: "Consumo e varejo" },
    { ticker: "LREN3", nome: "Lojas Renner", grupo: "Consumo e varejo" },
    { ticker: "MGLU3", nome: "Magazine Luiza", grupo: "Consumo e varejo" },
    { ticker: "ASAI3", nome: "Assaí", grupo: "Consumo e varejo" },
    { ticker: "NATU3", nome: "Natura", grupo: "Consumo e varejo" },
    { ticker: "RADL3", nome: "Raia Drogasil", grupo: "Saúde" },
    { ticker: "RDOR3", nome: "Rede D'Or", grupo: "Saúde" },
    { ticker: "HAPV3", nome: "Hapvida", grupo: "Saúde" },
    { ticker: "WEGE3", nome: "WEG", grupo: "Indústria e transporte" },
    { ticker: "EMBJ3", nome: "Embraer", grupo: "Indústria e transporte" },
    { ticker: "RENT3", nome: "Localiza", grupo: "Indústria e transporte" },
    { ticker: "RAIL3", nome: "Rumo", grupo: "Indústria e transporte" },
    { ticker: "MOTV3", nome: "Motiva (ex-CCR)", grupo: "Indústria e transporte" },
    { ticker: "VIVT3", nome: "Vivo", grupo: "Telecom e tecnologia" },
    { ticker: "TIMS3", nome: "TIM", grupo: "Telecom e tecnologia" },
    { ticker: "TOTS3", nome: "Totvs", grupo: "Telecom e tecnologia" },
    { ticker: "MBRF3", nome: "MBRF (Marfrig + BRF)", grupo: "Agro e alimentos" },
    { ticker: "SLCE3", nome: "SLC Agrícola", grupo: "Agro e alimentos" },
  ],
  fiis: [
    { ticker: "HGLG11", nome: "CGHG Logística", grupo: "Logística" },
    { ticker: "BTLG11", nome: "BTG Pactual Logística", grupo: "Logística" },
    { ticker: "XPLG11", nome: "XP Log", grupo: "Logística" },
    { ticker: "VILG11", nome: "Vinci Logística", grupo: "Logística" },
    { ticker: "LVBI11", nome: "VBI Logístico", grupo: "Logística" },
    { ticker: "BRCO11", nome: "Bresco Logística", grupo: "Logística" },
    { ticker: "XPML11", nome: "XP Malls", grupo: "Shoppings" },
    { ticker: "VISC11", nome: "Vinci Shopping Centers", grupo: "Shoppings" },
    { ticker: "HSML11", nome: "HSI Malls", grupo: "Shoppings" },
    { ticker: "PVBI11", nome: "VBI Prime Properties", grupo: "Lajes corporativas" },
    { ticker: "HGRE11", nome: "CSHG Real Estate", grupo: "Lajes corporativas" },
    { ticker: "KNRI11", nome: "Kinea Renda Imobiliária", grupo: "Híbrido" },
    { ticker: "HGRU11", nome: "CSHG Renda Urbana", grupo: "Renda urbana" },
    { ticker: "TRXF11", nome: "TRX Real Estate", grupo: "Renda urbana" },
    { ticker: "GGRC11", nome: "GGR Covepi Renda", grupo: "Renda urbana" },
    { ticker: "ALZR11", nome: "Alianza Trust Renda", grupo: "Renda urbana" },
    { ticker: "MXRF11", nome: "Maxi Renda", grupo: "Papel (recebíveis)" },
    { ticker: "KNCR11", nome: "Kinea Rendimentos Imobiliários", grupo: "Papel (recebíveis)" },
    { ticker: "KNIP11", nome: "Kinea Índices de Preços", grupo: "Papel (recebíveis)" },
    { ticker: "KNSC11", nome: "Kinea Securities", grupo: "Papel (recebíveis)" },
    { ticker: "CPTS11", nome: "Capitânia Securities", grupo: "Papel (recebíveis)" },
    { ticker: "RECR11", nome: "REC Recebíveis", grupo: "Papel (recebíveis)" },
    { ticker: "TGAR11", nome: "TG Ativo Real", grupo: "Desenvolvimento" },
  ],
  stocks: [
    { ticker: "AAPL", nome: "Apple", grupo: "Tecnologia" },
    { ticker: "MSFT", nome: "Microsoft", grupo: "Tecnologia" },
    { ticker: "NVDA", nome: "Nvidia", grupo: "Tecnologia" },
    { ticker: "GOOGL", nome: "Alphabet (Google)", grupo: "Tecnologia" },
    { ticker: "META", nome: "Meta", grupo: "Tecnologia" },
    { ticker: "AMZN", nome: "Amazon", grupo: "Consumo" },
    { ticker: "TSLA", nome: "Tesla", grupo: "Consumo" },
    { ticker: "WMT", nome: "Walmart", grupo: "Consumo" },
    { ticker: "KO", nome: "Coca-Cola", grupo: "Consumo" },
    { ticker: "MCD", nome: "McDonald's", grupo: "Consumo" },
    { ticker: "PG", nome: "Procter & Gamble", grupo: "Consumo" },
    { ticker: "NFLX", nome: "Netflix", grupo: "Mídia" },
    { ticker: "DIS", nome: "Disney", grupo: "Mídia" },
    { ticker: "BRK-B", nome: "Berkshire Hathaway", grupo: "Finanças" },
    { ticker: "JPM", nome: "JPMorgan", grupo: "Finanças" },
    { ticker: "V", nome: "Visa", grupo: "Finanças" },
    { ticker: "JNJ", nome: "Johnson & Johnson", grupo: "Saúde" },
    { ticker: "XOM", nome: "ExxonMobil", grupo: "Energia" },
  ],
};

export type Dividendo = { data: string; valor: number };

export type Ativo = ItemCatalogo & {
  classe: Classe;
  preco: number;
  variacaoDiaPct: number;
  /** Variação do preço em 12 meses (sem somar os dividendos). */
  variacao12mPct: number | null;
  maxima52: number | null;
  minima52: number | null;
  /** Dividendos/rendimentos pagos em 12 meses ÷ preço atual, em %. */
  dy12mPct: number | null;
  dividendos: Dividendo[];
  /** ~1 ponto por semana, para o gráfico. */
  historico: number[];
  /** dd/mm do último pregão. */
  data: string;
};

type Resposta = {
  chart?: {
    result?: {
      meta: { regularMarketPrice?: number; regularMarketTime?: number; fiftyTwoWeekHigh?: number; fiftyTwoWeekLow?: number };
      timestamp?: number[];
      events?: { dividends?: Record<string, { amount: number; date: number }> };
      indicators: { quote: { close: (number | null)[] }[] };
    }[];
  };
};

const DEZ_DIAS = 10 * 24 * 3600;
const dataBr = (s: number, ano = false) =>
  new Date(s * 1000).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    ...(ano ? { year: "numeric" } : {}),
    timeZone: "America/Sao_Paulo",
  });

async function buscar(classe: Classe, item: ItemCatalogo): Promise<Ativo | null> {
  const simbolo = item.ticker + CLASSES[classe].sufixo;
  try {
    const r = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(simbolo)}?range=1y&interval=1d&events=div`,
      { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: 60 * 30 } },
    );
    if (!r.ok) return null;
    const res = ((await r.json()) as Resposta).chart?.result?.[0];
    if (!res) return null;
    const quando = res.meta.regularMarketTime ?? 0;
    if (Date.now() / 1000 - quando > DEZ_DIAS) return null;

    const fech = res.indicators.quote[0].close.filter((v): v is number => typeof v === "number" && v > 0);
    if (fech.length < 2) return null;
    const preco = res.meta.regularMarketPrice ?? fech[fech.length - 1];
    const anterior = fech[fech.length - 2];

    const divs = Object.values(res.events?.dividends ?? {})
      .filter((d) => d.amount > 0)
      .sort((a, b) => b.date - a.date);
    const somaDivs = divs.reduce((s, d) => s + d.amount, 0);

    const passo = Math.max(1, Math.floor(fech.length / 52));
    const historico = fech.filter((_, i) => i % passo === 0);
    if (historico.at(-1) !== preco) historico.push(preco);

    return {
      ...item,
      classe,
      preco,
      variacaoDiaPct: (preco / anterior - 1) * 100,
      // Só conta como 12 meses se a série cobre perto de um ano de pregões.
      variacao12mPct: fech.length >= 200 ? (preco / fech[0] - 1) * 100 : null,
      maxima52: res.meta.fiftyTwoWeekHigh ?? Math.max(...fech),
      minima52: res.meta.fiftyTwoWeekLow ?? Math.min(...fech),
      dy12mPct: divs.length ? (somaDivs / preco) * 100 : classe === "fiis" ? null : 0,
      dividendos: divs.map((d) => ({ data: dataBr(d.date, true), valor: d.amount })),
      historico,
      data: dataBr(quando),
    };
  } catch {
    return null;
  }
}

export const getAtivos = cache(async (classe: Classe): Promise<Ativo[]> => {
  const todos = await Promise.all(CATALOGO[classe].map((i) => buscar(classe, i)));
  return todos.filter((x): x is Ativo => x !== null);
});

/** Acha o ativo pelo código em qualquer classe (a página de detalhe). */
export function acharNoCatalogo(ticker: string): { classe: Classe; item: ItemCatalogo } | null {
  const t = ticker.toUpperCase();
  for (const classe of Object.keys(CATALOGO) as Classe[]) {
    const item = CATALOGO[classe].find((i) => i.ticker === t);
    if (item) return { classe, item };
  }
  return null;
}

export const getAtivo = cache(async (ticker: string): Promise<Ativo | null> => {
  const achado = acharNoCatalogo(ticker);
  return achado ? buscar(achado.classe, achado.item) : null;
});

export const todosOsTickers = () =>
  (Object.keys(CATALOGO) as Classe[]).flatMap((c) => CATALOGO[c].map((i) => i.ticker));

export function formatarPreco(v: number, moeda: "R$" | "US$") {
  return `${moeda} ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatarPct(v: number | null, sinal = true) {
  if (v === null) return "—";
  const s = sinal && v > 0 ? "+" : "";
  return `${s}${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}
