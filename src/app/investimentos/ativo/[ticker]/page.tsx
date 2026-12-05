import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CascaInvestimentos } from "@/components/investimentos/Casca";
import { Minigrafico } from "@/components/Minigrafico";
import {
  acharNoCatalogo,
  CLASSES,
  formatarPct,
  formatarPreco,
  getAtivo,
  todosOsTickers,
  type Classe,
} from "@/lib/investimentos";

type Props = { params: Promise<{ ticker: string }> };

/* Uma página por ativo do catálogo — cada uma indexável no Google
   ("PETR4 cotação dividendos"). Código fora do catálogo dá 404. */
export const dynamicParams = false;
export const revalidate = 1800;
export function generateStaticParams() {
  return todosOsTickers().map((ticker) => ({ ticker }));
}

const O_QUE_E: Record<Classe, string> = {
  acoes:
    "Uma ação é um pedaço de uma empresa. Quem tem a ação participa do lucro, pelos dividendos e juros sobre capital próprio, e do valor da empresa, pela cotação. O preço oscila todos os dias; o resultado de longo prazo depende de como a empresa vai.",
  fiis:
    "Um fundo imobiliário reúne o dinheiro de muitos cotistas para investir em imóveis ou em títulos ligados a imóveis. Ele distribui a maior parte do que recebe, em geral todo mês, e esses rendimentos são isentos de IR para a pessoa física, dentro das regras da lei.",
  stocks:
    "Stocks são ações de empresas negociadas nas bolsas americanas (NASDAQ e NYSE), cotadas em dólar. Do Brasil, dá para investir por BDRs na B3 ou por uma conta em corretora no exterior — e o câmbio passa a fazer parte do resultado.",
};

const FERRAMENTA: Record<Classe, { href: string; rotulo: string }> = {
  acoes: { href: "/ferramentas/rebalanceador", rotulo: "Rebalanceador de Carteira" },
  fiis: { href: "/ferramentas/juros-compostos", rotulo: "Simulador de Juros Compostos" },
  stocks: { href: "/ferramentas/rebalanceador", rotulo: "Rebalanceador de Carteira" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ticker } = await params;
  const achado = acharNoCatalogo(ticker);
  if (!achado) return {};
  const { item, classe } = achado;
  const tipo = classe === "fiis" ? "dividendos e rendimentos" : "dividendos";
  return {
    title: `${item.ticker} hoje: cotação e ${tipo} (${item.nome})`,
    description: `Cotação de ${item.ticker} (${item.nome}): variação do dia e de 12 meses, mínima e máxima de 52 semanas e ${tipo} pagos no último ano.`,
    alternates: { canonical: `/investimentos/ativo/${item.ticker}` },
  };
}

export default async function Page({ params }: Props) {
  const { ticker } = await params;
  const achado = acharNoCatalogo(ticker);
  if (!achado) notFound();
  const { classe, item } = achado;
  const c = CLASSES[classe];
  const a = await getAtivo(item.ticker);
  const lista = `/investimentos/${classe}`;

  return (
    <CascaInvestimentos chapeu={`${c.curto} · ${item.grupo}`} titulo={item.ticker} destaque={item.nome}
      texto={a ? `Último pregão: ${a.data}.` : "A cotação não carregou agora. Tente de novo em alguns minutos."}
      atual={lista}>
      <Link href={lista} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-strong">
        <ArrowLeft className="h-4 w-4" /> Voltar para {c.titulo}
      </Link>

      {a && (
        <>
          <section className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Números">
            <Numero rotulo="Preço" valor={formatarPreco(a.preco, c.moeda)} />
            <Numero rotulo="Variação do dia" valor={formatarPct(a.variacaoDiaPct)} cor={a.variacaoDiaPct} />
            <Numero rotulo="Variação em 12 meses" valor={formatarPct(a.variacao12mPct)} cor={a.variacao12mPct} />
            <Numero rotulo={classe === "fiis" ? "Rendimento 12 meses (DY)" : "Dividendos 12 meses (DY)"} valor={formatarPct(a.dy12mPct, false)} />
          </section>

          <section className="cartao-cp mt-4 p-5 sm:p-6" aria-labelledby="graf">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="graf" className="font-display text-lg font-semibold text-primary">Preço no último ano</h2>
              {a.minima52 !== null && a.maxima52 !== null && (
                <p className="text-sm text-slate-600">
                  Mínima {formatarPreco(a.minima52, c.moeda)} · Máxima {formatarPreco(a.maxima52, c.moeda)}
                </p>
              )}
            </div>
            <div className="mt-4 [&_svg]:h-auto [&_svg]:w-full">
              <Minigrafico pontos={a.historico} largura={1000} altura={220} />
            </div>
          </section>

          {a.dividendos.length > 0 && (
            <section className="cartao-cp mt-4 overflow-x-auto p-5 sm:p-6" aria-labelledby="divs">
              <h2 id="divs" className="font-display text-lg font-semibold text-primary">
                {classe === "fiis" ? "Rendimentos pagos em 12 meses" : "Proventos em 12 meses"}
              </h2>
              <table className="mt-3 w-full max-w-md text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    <th className="py-2">Data</th>
                    <th className="py-2 text-right">Valor por {classe === "fiis" ? "cota" : "ação"}</th>
                  </tr>
                </thead>
                <tbody>
                  {a.dividendos.map((d) => (
                    <tr key={d.data + d.valor} className="border-b border-border/60 last:border-0">
                      <td className="py-2 tabular-nums text-slate-700">{d.data}</td>
                      <td className="py-2 text-right tabular-nums text-slate-800">
                        {c.moeda} {d.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}

      <section className="painel-gelo mt-6 space-y-3 p-5 text-sm leading-relaxed sm:p-6">
        <p className="text-slate-700">
          <b className="font-semibold text-primary">O que é: </b>
          {O_QUE_E[classe]}
        </p>
        <p className="text-slate-700">
          <b className="font-semibold text-primary">Como ler: </b>
          O DY (dividend yield) é quanto foi pago nos últimos 12 meses dividido pelo preço de hoje.
          Ele mostra o passado, não garante o futuro. Variação de 12 meses considera só o preço, sem somar os proventos.
        </p>
        <Link href={FERRAMENTA[classe].href} className="group inline-flex items-center gap-1.5 font-semibold text-accent-strong">
          {FERRAMENTA[classe].rotulo}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </section>
    </CascaInvestimentos>
  );
}

function Numero({ rotulo, valor, cor }: { rotulo: string; valor: string; cor?: number | null }) {
  const tom = cor === undefined || cor === null ? "text-primary" : cor >= 0 ? "text-success-strong" : "text-destructive";
  return (
    <div className="cartao-cp p-5">
      <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{rotulo}</p>
      <p className={`mt-2 font-display text-[1.75rem] font-medium leading-none tracking-[-0.03em] tabular-nums ${tom}`}>{valor}</p>
    </div>
  );
}
