import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ABAS_INVESTIMENTOS, CascaInvestimentos } from "@/components/investimentos/Casca";
import { LogoAtivo, MinhaLista } from "@/components/investimentos/Pecas";
import { formatarPontos, getCotacoes, getIndicesBolsa } from "@/lib/indices-bolsa";
import { formatarGrande, formatarPct, getAtivos, type Linha } from "@/lib/investimentos";
import { capa, compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "O painel do mercado da Novare, atualizado sozinho: índices, dólar, mapa de calor da B3, maiores altas e quedas, mais negociadas, FIIs que mais pagam e busca em todos os ativos. Grátis e sem cadastro.";

export const metadata: Metadata = {
  title: "Mercado hoje: ações, FIIs, ETFs, BDRs, stocks e renda fixa",
  description: DESCRICAO,
  alternates: { canonical: "/investimentos" },
  ...compartilhar({ titulo: "Mercado hoje", descricao: DESCRICAO, rota: "/investimentos", chapeu: "Investimentos", sub: "Ações, FIIs, ETFs, BDRs e renda fixa, com mapa de calor e rankings", imagem: capa("investimentos") }),
};

export const revalidate = 900;

/** Volume financeiro mínimo para entrar em "altas e quedas": tira o papel sem liquidez que sobe 30% com 3 negócios. */
const LIQUIDEZ_MIN = 5_000_000;

/**
 * O PAINEL DO MERCADO (pedido do Jefferson: "melhor que o TradeMap", 06/12/2026).
 * Tudo atualizado sozinho a cada 15 min: índices e câmbio (Yahoo), a B3 inteira
 * (brapi) e os proventos dos mais negociados (Yahoo). Ver `lib/investimentos.ts`.
 */
export default async function Page() {
  const [acoes, fiis, etfs, indices, cotacoes] = await Promise.all([
    getAtivos("acoes"),
    getAtivos("fiis"),
    getAtivos("etfs"),
    getIndicesBolsa(),
    getCotacoes(),
  ]);

  const liquidas = acoes.filter((a) => (a.volume ?? 0) >= LIQUIDEZ_MIN || a.volume === null);
  const porDia = [...liquidas].sort((a, b) => b.variacaoDiaPct - a.variacaoDiaPct);
  const altas = porDia.slice(0, 6);
  const quedas = porDia.slice(-6).reverse();
  const negociadas = [...acoes].sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0)).slice(0, 6);
  const fiisDy = fiis
    .filter((f) => f.dy12mPct !== null && f.dy12mPct > 0 && f.dy12mPct < 30 && ((f.volume ?? 0) >= 1_000_000 || f.volume === null))
    .sort((a, b) => b.dy12mPct! - a.dy12mPct!)
    .slice(0, 6);
  const etfsTop = [...etfs].sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0)).slice(0, 6);
  const setores = mapaDeSetores(acoes);
  const sobe = acoes.filter((a) => a.variacaoDiaPct > 0).length;
  const desce = acoes.filter((a) => a.variacaoDiaPct < 0).length;

  return (
    <CascaInvestimentos chapeu="Mercado hoje" titulo="O mercado inteiro," destaque="num lugar só."
      texto="Todas as ações, FIIs, ETFs e BDRs da B3, stocks americanas e renda fixa — com mapa de calor, rankings, dividendos e a sua lista. Atualizado sozinho, grátis e sem cadastro.">

      {/* Índices e câmbio */}
      {(indices.length > 0 || cotacoes.length > 0) && (
        <section className="mt-10" aria-labelledby="indices">
          <h2 id="indices" className="sr-only">Índices e câmbio</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[...indices.filter((i) => ["^BVSP", "^GSPC", "^IXIC", "^DJI"].includes(i.simbolo)), ...cotacoes].map((i) => (
              <li key={i.simbolo} className="cartao-cp p-4">
                <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{i.nome}</p>
                <p className="mt-1 font-display text-lg font-medium tabular-nums text-primary">
                  {i.unidade ? `${i.unidade} ${i.ultimo.toLocaleString("pt-BR", { maximumFractionDigits: i.ultimo > 1000 ? 0 : 2, minimumFractionDigits: i.ultimo > 1000 ? 0 : 2 })}` : formatarPontos(i.ultimo)}
                </p>
                <p className={`text-xs font-semibold tabular-nums ${i.variacaoPct >= 0 ? "text-success-strong" : "text-destructive"}`}>{formatarPct(i.variacaoPct)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Minha lista */}
      <section className="mt-12" aria-labelledby="minha-lista">
        <p className="chapeu chapeu-ciano">Só sua</p>
        <h2 id="minha-lista" className="titulo-cp mt-2 text-2xl sm:text-[2rem]">Minha lista</h2>
        <div className="mt-5"><MinhaLista /></div>
      </section>

      {/* Mapa de calor */}
      {setores.length > 0 && (
        <section className="mt-12" aria-labelledby="mapa">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="chapeu chapeu-ciano">B3 hoje</p>
              <h2 id="mapa" className="titulo-cp mt-2 text-2xl sm:text-[2rem]">Mapa de calor por setor</h2>
            </div>
            <p className="text-sm text-slate-600">
              <b className="text-success-strong">{sobe}</b> ações subiram · <b className="text-destructive">{desce}</b> caíram
            </p>
          </div>
          <p className="mt-2 text-sm text-slate-600">O tamanho é o peso do setor na bolsa (valor de mercado); a cor, quanto ele subiu ou caiu hoje.</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {setores.map((s) => (
              <Link key={s.setor} href="/investimentos/acoes" title={`${s.setor}: ${formatarPct(s.variacao)}`}
                style={{ flexGrow: Math.max(1, Math.round(s.peso * 100)), flexBasis: `${Math.max(9, Math.sqrt(s.peso) * 46)}%`, background: corCalor(s.variacao) }}
                className="flex min-h-[86px] flex-col justify-between rounded-xl p-3 text-white transition-transform hover:-translate-y-0.5">
                <span className="text-xs font-semibold leading-tight">{s.setor}</span>
                <span>
                  <span className="block font-display text-lg font-medium tabular-nums">{formatarPct(s.variacao)}</span>
                  <span className="block truncate text-[10px] text-white/80">{s.lideres.join(" · ")}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Rankings */}
      {acoes.length > 0 && (
        <section className="mt-12" aria-labelledby="rankings">
          <p className="chapeu chapeu-ciano">Rankings do dia</p>
          <h2 id="rankings" className="titulo-cp mt-2 text-2xl sm:text-[2rem]">Destaques da bolsa</h2>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <Lista titulo="Maiores altas" ativos={altas} valor={(a) => formatarPct(a.variacaoDiaPct)} corPor="dia" />
            <Lista titulo="Maiores quedas" ativos={quedas} valor={(a) => formatarPct(a.variacaoDiaPct)} corPor="dia" />
            <Lista titulo="Mais negociadas" ativos={negociadas} valor={(a) => formatarGrande(a.volume)} />
            {fiisDy.length > 0 && <Lista titulo="FIIs que mais pagaram (12m)" ativos={fiisDy} valor={(a) => formatarPct(a.dy12mPct, false)} href="/investimentos/fiis" />}
            {etfsTop.length > 0 && <Lista titulo="ETFs mais negociados" ativos={etfsTop} valor={(a) => formatarPct(a.variacaoDiaPct)} corPor="dia" href="/investimentos/etfs" />}
          </div>
          <p className="mt-3 text-2xs text-muted-foreground">Altas e quedas consideram só ações com volume acima de R$ 5 milhões no dia. FIIs com DY acima de 30% ficam de fora: em geral é amortização ou evento extraordinário, não renda recorrente.</p>
        </section>
      )}

      {/* As seções */}
      <section className="mt-12" aria-labelledby="secoes">
        <p className="chapeu chapeu-ciano">Explore</p>
        <h2 id="secoes" className="titulo-cp mt-2 text-2xl sm:text-[2rem]">Tudo o que dá para acompanhar</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ABAS_INVESTIMENTOS.map((a) => (
            <li key={a.href}>
              <Link href={a.href} className="cartao-cp cartao-fita-ciano group flex h-full flex-col p-5">
                <span className="font-display text-lg font-semibold text-primary">{a.rotulo}</span>
                <span className="mt-1 text-sm text-slate-600">{a.texto}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-accent-strong">
                  Abrir <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </CascaInvestimentos>
  );
}

/** Variação do setor ponderada pelo valor de mercado; peso = fatia do setor na bolsa. */
function mapaDeSetores(acoes: Linha[]) {
  const por = new Map<string, { cap: number; soma: number; itens: Linha[] }>();
  for (const a of acoes) {
    if (!a.valorMercado || a.grupo === "Outros") continue;
    const s = por.get(a.grupo) ?? { cap: 0, soma: 0, itens: [] };
    s.cap += a.valorMercado;
    s.soma += a.valorMercado * a.variacaoDiaPct;
    s.itens.push(a);
    por.set(a.grupo, s);
  }
  const total = [...por.values()].reduce((t, s) => t + s.cap, 0) || 1;
  return [...por.entries()]
    .map(([setor, s]) => ({
      setor,
      peso: s.cap / total,
      variacao: s.soma / s.cap,
      lideres: s.itens.sort((a, b) => (b.valorMercado ?? 0) - (a.valorMercado ?? 0)).slice(0, 3).map((x) => x.ticker),
    }))
    .sort((a, b) => b.peso - a.peso);
}

/** Verde para alta, vermelho para queda, mais forte quanto maior o movimento (teto em 3%). */
function corCalor(v: number) {
  const k = Math.min(1, Math.abs(v) / 3);
  return v >= 0
    ? `hsl(152 ${45 + k * 25}% ${38 - k * 12}%)`
    : `hsl(0 ${50 + k * 25}% ${48 - k * 14}%)`;
}

function Lista({ titulo, ativos, valor, corPor, href }: {
  titulo: string; ativos: Linha[]; valor: (a: Linha) => string; corPor?: "dia"; href?: string;
}) {
  return (
    <article className="cartao-cp p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-base font-semibold text-primary">{titulo}</h3>
        {href && <Link href={href} className="text-xs font-semibold text-accent-strong">ver todos</Link>}
      </div>
      <ol className="mt-3 divide-y divide-border/60">
        {ativos.map((a) => (
          <li key={a.ticker}>
            <Link href={`/investimentos/ativo/${a.ticker}`} className="flex items-center gap-3 py-2.5 text-sm hover:text-accent-strong">
              <LogoAtivo ticker={a.ticker} logo={a.logo} tamanho={26} />
              <span className="flex min-w-0 flex-1 items-baseline gap-2">
                <b className="shrink-0 font-semibold text-primary">{a.ticker}</b>
                <span className="truncate text-2xs text-muted-foreground">{a.nome}</span>
              </span>
              <span className={`shrink-0 font-semibold tabular-nums ${corPor === "dia" ? (a.variacaoDiaPct >= 0 ? "text-success-strong" : "text-destructive") : "text-slate-700"}`}>
                {valor(a)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </article>
  );
}
