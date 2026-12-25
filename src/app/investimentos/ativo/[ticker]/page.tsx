import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CascaInvestimentos } from "@/components/investimentos/Casca";
import { Minigrafico } from "@/components/Minigrafico";
import { BotaoFavorito, CalculadoraRenda, LogoAtivo } from "@/components/investimentos/Pecas";
import {
  acharLinha,
  CLASSES,
  formatarGrande,
  formatarPct,
  formatarPreco,
  getAtivo,
  getAtivos,
  getReferencias,
  type Classe,
} from "@/lib/investimentos";
import { compartilhar } from "@/lib/compartilhar";
import { DadosEstruturados } from "@/components/DadosEstruturados";
import { jsonLdTrilha } from "@/lib/dados-estruturados";

type Props = { params: Promise<{ ticker: string }> };

/* Uma página por ativo da B3 (e por stock do catálogo), cada uma indexável no
   Google ("PETR4 dividendos"). Os 60 mais negociados saem prontos no deploy; os
   demais são montados na primeira visita e guardados. Código que não existe
   na lista dá 404. */
export const revalidate = 1800;
export const dynamicParams = true;
export async function generateStaticParams() {
  const [a, f] = await Promise.all([getAtivos("acoes"), getAtivos("fiis")]);
  return [...a.slice(0, 40), ...f.slice(0, 20)].map((l) => ({ ticker: l.ticker }));
}

const O_QUE_E: Record<Classe, string> = {
  acoes:
    "Uma ação é um pedaço de uma empresa. Quem tem a ação participa do lucro, pelos dividendos e juros sobre capital próprio, e do valor da empresa, pela cotação. O preço oscila todos os dias; o resultado de longo prazo depende de como a empresa vai.",
  fiis:
    "Um fundo imobiliário reúne o dinheiro de muitos cotistas para investir em imóveis ou em títulos ligados a imóveis. Ele distribui a maior parte do que recebe, em geral todo mês, e esses rendimentos são isentos de IR para a pessoa física, dentro das regras da lei.",
  etfs:
    "Um ETF é um fundo que copia um índice (Ibovespa, S&P 500, IMA-B, ouro, bitcoin…) e é negociado na bolsa como uma ação. Com uma cota só, você compra uma cesta inteira — com taxa em geral menor que a de um fundo tradicional.",
  bdrs:
    "Um BDR é um recibo, negociado na B3 em reais, que representa ações de uma empresa estrangeira. Permite investir em empresas de fora pela corretora brasileira. O preço acompanha a ação lá fora e o dólar.",
  stocks:
    "Stocks são ações de empresas negociadas nas bolsas americanas (NASDAQ e NYSE), cotadas em dólar. Do Brasil, dá para investir por BDRs na B3 ou por uma conta em corretora no exterior — e o câmbio passa a fazer parte do resultado.",
};

const FERRAMENTA: Record<Classe, { href: string; rotulo: string }> = {
  acoes: { href: "/ferramentas/rebalanceador", rotulo: "Rebalanceador de Carteira" },
  fiis: { href: "/ferramentas/juros-compostos", rotulo: "Simulador de Juros Compostos" },
  etfs: { href: "/ferramentas/rebalanceador", rotulo: "Rebalanceador de Carteira" },
  bdrs: { href: "/ferramentas/rebalanceador", rotulo: "Rebalanceador de Carteira" },
  stocks: { href: "/ferramentas/rebalanceador", rotulo: "Rebalanceador de Carteira" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ticker } = await params;
  const l = await acharLinha(ticker);
  // notFound AQUI e na página. O 404 de verdade só chega desde 25/12/2026, quando o
  // `app/loading.tsx` da raiz saiu: com ele a resposta começava (status 200) antes de a
  // página descobrir que o código não existe. Não volte a pôr um loading.tsx na raiz.
  if (!l) notFound();
  const tipo = l.classe === "fiis" ? "dividendos e rendimentos" : "dividendos";
  const descricao = `Cotação de ${l.ticker} (${l.nome}) atualizada: variação do dia e de 12 meses, comparação com ${l.classe === "stocks" ? "o S&P 500" : "Ibovespa e CDI"}, mínima e máxima de 52 semanas e ${tipo} pagos no último ano.`;
  return {
    title: `${l.ticker} hoje: cotação e ${tipo} (${l.nome})`,
    description: descricao,
    alternates: { canonical: `/investimentos/ativo/${l.ticker}` },
    // A prévia no WhatsApp mostra logo, preço e o dia (`/api/og/ativo/[ticker]`).
    ...compartilhar({
      titulo: `${l.ticker} hoje: cotação e ${tipo}`,
      descricao: `${l.nome}: preço, variação do dia e de 12 meses, comparação com ${l.classe === "stocks" ? "o S&P 500" : "Ibovespa e CDI"} e ${tipo}.`,
      rota: `/investimentos/ativo/${l.ticker}`,
      imagem: `/api/og/ativo/${l.ticker}`,
    }),
  };
}

export default async function Page({ params }: Props) {
  const { ticker } = await params;
  if (ticker !== ticker.toUpperCase()) redirect(`/investimentos/ativo/${ticker.toUpperCase()}`);
  const a = await getAtivo(ticker);
  if (!a) notFound();
  const c = CLASSES[a.classe];
  const [ref, irmaos] = await Promise.all([getReferencias(a.classe), getAtivos(a.classe)]);
  const mesmoGrupo = irmaos.filter((x) => x.grupo === a.grupo && x.ticker !== a.ticker).slice(0, 6);
  const lista = `/investimentos/${a.classe}`;
  const chapeu = [c.curto, a.grupo, a.subgrupo && a.subgrupo !== a.grupo ? a.subgrupo : null].filter(Boolean).join(" · ");

  const barras = [
    { nome: a.ticker, v: a.variacao12mPct, destaque: true },
    { nome: ref.indiceNome, v: ref.indice12m },
    ...(a.classe !== "stocks" ? [{ nome: "CDI", v: ref.cdi12m }] : []),
  ];
  const maxAbs = Math.max(1, ...barras.map((b) => Math.abs(b.v ?? 0)));

  return (
    <CascaInvestimentos chapeu={chapeu} titulo={a.ticker} destaque={a.nome}
      texto={a.data ? `Último pregão: ${a.data}. Atualizado automaticamente.` : "Atualizado automaticamente."}
      atual={lista} acao={<BotaoFavorito ticker={a.ticker} grande />}>
      {/* A trilha no resultado do Google: Início › Investimentos › Ações › PETR4 (25/12/2026). */}
      <DadosEstruturados
        dados={jsonLdTrilha([
          { nome: "Início", caminho: "/" },
          { nome: "Investimentos", caminho: "/investimentos" },
          { nome: c.curto, caminho: lista },
          { nome: a.ticker, caminho: `/investimentos/ativo/${a.ticker}` },
        ])}
      />
      <div className="mt-6 flex items-center justify-between gap-3">
        <Link href={lista} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-strong">
          <ArrowLeft className="h-4 w-4" /> {c.titulo}
        </Link>
        <LogoAtivo ticker={a.ticker} logo={a.logo} tamanho={44} />
      </div>

      <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Números">
        <Numero rotulo="Preço" valor={formatarPreco(a.preco, c.moeda)} />
        <Numero rotulo="Variação do dia" valor={formatarPct(a.variacaoDiaPct)} cor={a.variacaoDiaPct} />
        <Numero rotulo="Variação em 12 meses" valor={formatarPct(a.variacao12mPct)} cor={a.variacao12mPct} />
        <Numero rotulo={a.classe === "fiis" ? "Rendimento 12 meses (DY)" : "Dividendos 12 meses (DY)"} valor={formatarPct(a.dy12mPct, false)} />
      </section>
      <section className="mt-4 grid gap-4 sm:grid-cols-3" aria-label="Mais números">
        <Numero pequeno rotulo="Volume do dia" valor={formatarGrande(a.volume, c.moeda)} />
        <Numero pequeno rotulo="Valor de mercado" valor={formatarGrande(a.valorMercado, c.moeda)} />
        <Numero pequeno rotulo="Mínima – máxima 52 sem."
          valor={a.minima52 !== null && a.maxima52 !== null ? `${a.minima52.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} – ${a.maxima52.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}` : "—"} />
      </section>

      {a.historico.length > 1 && (
        <section className="cartao-cp mt-4 p-5 sm:p-6" aria-labelledby="graf">
          <h2 id="graf" className="font-display text-lg font-semibold text-primary">Preço no último ano</h2>
          <div className="mt-4 [&_svg]:h-auto [&_svg]:w-full">
            <Minigrafico pontos={a.historico} largura={1000} altura={220} />
          </div>
        </section>
      )}

      {a.variacao12mPct !== null && (
        <section className="cartao-cp mt-4 p-5 sm:p-6" aria-labelledby="comp">
          <h2 id="comp" className="font-display text-lg font-semibold text-primary">Em 12 meses, comparado com</h2>
          <ul className="mt-4 space-y-3">
            {barras.map((b) => (
              <li key={b.nome} className="grid grid-cols-[6.5rem_1fr_5rem] items-center gap-3 text-sm">
                <span className={`font-semibold ${b.destaque ? "text-primary" : "text-slate-600"}`}>{b.nome}</span>
                <span className="relative h-3 rounded-full bg-slate-100">
                  {b.v !== null && (
                    <span className="absolute inset-y-0 left-0 rounded-full"
                      style={{ width: `${(Math.abs(b.v) / maxAbs) * 100}%`, background: b.v >= 0 ? (b.destaque ? "hsl(197 68% 40%)" : "hsl(197 30% 70%)") : "hsl(0 65% 55%)" }} />
                  )}
                </span>
                <span className={`text-right font-semibold tabular-nums ${b.v === null ? "text-slate-400" : b.v >= 0 ? "text-success-strong" : "text-destructive"}`}>{formatarPct(b.v)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-2xs text-muted-foreground">Variação de preço, sem somar os proventos. CDI acumulado nos últimos 12 meses (Banco Central).</p>
        </section>
      )}

      <CalculadoraRenda ticker={a.ticker} preco={a.preco} proventos12m={a.proventos12m} moeda={c.moeda} />

      {a.dividendos.length > 0 && (
        <section className="cartao-cp mt-4 overflow-x-auto p-5 sm:p-6" aria-labelledby="divs">
          <h2 id="divs" className="font-display text-lg font-semibold text-primary">
            {a.classe === "fiis" ? "Rendimentos pagos em 12 meses" : "Proventos em 12 meses"}
          </h2>
          <table className="mt-3 w-full max-w-md text-sm">
            <thead>
              <tr className="border-b border-border text-left text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <th className="py-2">Data</th>
                <th className="py-2 text-right">Valor por {a.classe === "fiis" ? "cota" : "ação"}</th>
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

      {mesmoGrupo.length > 0 && (
        <section className="mt-8" aria-labelledby="irmaos">
          <h2 id="irmaos" className="font-display text-lg font-semibold text-primary">Outros de {a.grupo}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mesmoGrupo.map((x) => (
              <li key={x.ticker}>
                <Link href={`/investimentos/ativo/${x.ticker}`} className="cartao-cp flex items-center gap-3 p-4 hover:-translate-y-0.5">
                  <LogoAtivo ticker={x.ticker} logo={x.logo} />
                  <span className="min-w-0 flex-1">
                    <b className="block font-semibold text-primary">{x.ticker}</b>
                    <span className="block truncate text-2xs text-muted-foreground">{x.nome}</span>
                  </span>
                  <span className={`text-sm font-semibold tabular-nums ${x.variacaoDiaPct >= 0 ? "text-success-strong" : "text-destructive"}`}>{formatarPct(x.variacaoDiaPct)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="painel-gelo mt-8 space-y-3 p-5 text-sm leading-relaxed sm:p-6">
        <p className="text-slate-700"><b className="font-semibold text-primary">O que é: </b>{O_QUE_E[a.classe]}</p>
        <p className="text-slate-700">
          <b className="font-semibold text-primary">Como ler: </b>
          O DY (dividend yield) é quanto foi pago nos últimos 12 meses dividido pelo preço de hoje. Ele mostra o passado, não garante o futuro.
          A variação de 12 meses considera só o preço, sem somar os proventos.
        </p>
        <Link href={FERRAMENTA[a.classe].href} className="group inline-flex items-center gap-1.5 font-semibold text-accent-strong">
          {FERRAMENTA[a.classe].rotulo}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </section>
    </CascaInvestimentos>
  );
}

function Numero({ rotulo, valor, cor, pequeno }: { rotulo: string; valor: string; cor?: number | null; pequeno?: boolean }) {
  const tom = cor === undefined || cor === null ? "text-primary" : cor >= 0 ? "text-success-strong" : "text-destructive";
  return (
    <div className="cartao-cp p-5">
      <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{rotulo}</p>
      <p className={`mt-2 font-display font-medium leading-none tracking-[-0.03em] tabular-nums ${pequeno ? "text-xl" : "text-[1.75rem]"} ${tom}`}>{valor}</p>
    </div>
  );
}
