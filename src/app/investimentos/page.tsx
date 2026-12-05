import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ABAS_INVESTIMENTOS, CascaInvestimentos } from "@/components/investimentos/Casca";
import { formatarPct, getAtivos, type Ativo } from "@/lib/investimentos";

export const metadata: Metadata = {
  title: "Investimentos hoje: ações, fundos imobiliários, stocks e renda fixa",
  description:
    "Acompanhe o mercado na Novare: maiores altas e quedas da B3, FIIs com dividendos, stocks americanas e taxas do Tesouro Direto. Grátis e sem cadastro.",
  alternates: { canonical: "/investimentos" },
};

export const revalidate = 1800;

/**
 * A PORTA DO MÓDULO INVESTIMENTOS (pedido do Jefferson, 25/11/2026): as abas do
 * menu do TradeMap em cartões e o resumo do dia na B3 (altas, quedas, FIIs que
 * mais pagam). Os dados vêm de `lib/investimentos.ts`.
 */
export default async function Page() {
  const [acoes, fiis] = await Promise.all([getAtivos("acoes"), getAtivos("fiis")]);
  const porDia = [...acoes].sort((a, b) => b.variacaoDiaPct - a.variacaoDiaPct);
  const altas = porDia.slice(0, 5);
  const quedas = porDia.slice(-5).reverse();
  const pagadores = [...fiis].sort((a, b) => (b.dy12mPct ?? 0) - (a.dy12mPct ?? 0)).slice(0, 5);

  return (
    <CascaInvestimentos chapeu="Investimentos" titulo="O mercado de hoje," destaque="num lugar só."
      texto="Ações, fundos imobiliários, stocks e renda fixa: cotações, rankings e dividendos para acompanhar o mercado — grátis e sem cadastro.">
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

      {acoes.length > 0 && (
        <section className="mt-12" aria-labelledby="hoje">
          <p className="chapeu chapeu-ciano">Resumo do dia</p>
          <h2 id="hoje" className="titulo-cp mt-2 text-2xl sm:text-[2rem]">Destaques da B3</h2>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <Lista titulo="Maiores altas" ativos={altas} valor={(a) => formatarPct(a.variacaoDiaPct)} />
            <Lista titulo="Maiores quedas" ativos={quedas} valor={(a) => formatarPct(a.variacaoDiaPct)} />
            <Lista titulo="FIIs que mais pagaram (12m)" ativos={pagadores} valor={(a) => formatarPct(a.dy12mPct, false)} neutro />
          </div>
        </section>
      )}
    </CascaInvestimentos>
  );
}

function Lista({ titulo, ativos, valor, neutro }: { titulo: string; ativos: Ativo[]; valor: (a: Ativo) => string; neutro?: boolean }) {
  return (
    <article className="cartao-cp p-5">
      <h3 className="font-display text-base font-semibold text-primary">{titulo}</h3>
      <ol className="mt-3 divide-y divide-border/60">
        {ativos.map((a) => (
          <li key={a.ticker}>
            <Link href={`/investimentos/ativo/${a.ticker}`} className="flex items-center justify-between py-2.5 text-sm hover:text-accent-strong">
              <span>
                <b className="font-semibold text-primary">{a.ticker}</b>
                <span className="ml-2 text-2xs text-muted-foreground">{a.nome}</span>
              </span>
              <span className={`font-semibold tabular-nums ${neutro ? "text-slate-700" : a.variacaoDiaPct >= 0 ? "text-success-strong" : "text-destructive"}`}>
                {valor(a)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </article>
  );
}
