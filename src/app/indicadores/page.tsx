import type { Metadata } from "next";
import { portais } from "@/lib/categorias";
import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import { BarraLateral } from "@/components/BarraLateral";
import { BarraInferior } from "@/components/BarraInferior";
import { PaletaComandosSessao, TopoAppSessao } from "@/components/SessaoNoNavegador";
import { Rodape } from "@/components/Rodape";
import { GRUPOS, getCartoesIndicadores, type CartaoIndicador } from "@/lib/indicadores";
import { Minigrafico } from "@/components/Minigrafico";
import { formatarPontos, getIndicesBolsa, type IndiceBolsa } from "@/lib/indices-bolsa";
import { FitaMercado } from "@/components/FitaMercado";
import { JurosTesouro } from "@/components/JurosTesouro";
import { FocusAoVivo } from "@/components/FocusAoVivo";
import { compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "Selic, CDI, IPCA, IGP-M, INCC, dólar, euro, IBC-Br e desemprego, com os dados oficiais do Banco Central — e o que cada um muda no seu bolso.";

export const metadata: Metadata = {
  title: "Indicadores econômicos hoje",
  description: DESCRICAO,
  alternates: { canonical: "/indicadores" },
  ...compartilhar({ titulo: "Indicadores econômicos hoje", descricao: DESCRICAO, rota: "/indicadores", chapeu: "Mercado", sub: "Selic, CDI, IPCA, dólar e o que cada um muda no seu bolso" }),
};

/* A página sai PRONTA e é remontada no máximo uma vez por hora (as fontes já
   guardam por 6 h em `lib/indicadores.ts`). Antes era montada a cada visita. */
export const revalidate = 3600;

/**
 * OS INDICADORES DA ECONOMIA, EM PORTUGUÊS (pedido do Jefferson, 20/10/2026,
 * no molde da página de índices da Nord). Os dados vêm de
 * `lib/indicadores.ts`; esta página só organiza: topo noite, um bloco por
 * grupo, um cartão por índice com o minigráfico dos últimos 12 meses.
 */
export default async function IndicadoresPage() {
  const [cartoes, bolsas] = await Promise.all([
    getCartoesIndicadores(),
    getIndicesBolsa(),
  ]);

  return (
    <div className="aurora-clara flex min-h-dvh flex-col bg-background pb-14 md:pb-0">
      <PaletaComandosSessao />
      <BarraLateral />
      <BarraInferior />

      <div className="flex flex-1 flex-col md:pl-[72px]">
        <TopoAppSessao
          portais={portais("cliente")}
        />
        {/* A fita do mercado, logo abaixo do topo (TradeMap, 21/10/2026). */}
        <FitaMercado />

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-6">
          <header className="topo-ferramenta secao-noite !mt-0">
            <p className="chapeu chapeu-claro">Dados do Banco Central</p>
            <h1 className="mt-3 max-w-2xl font-display text-[2rem] font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
              Os números da economia,{" "}
              <span className="text-accent-claro">em português.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
              Juros, inflação, câmbio e emprego com os dados oficiais — e o que
              cada um muda no seu bolso. Atualizados todos os dias.
            </p>
            <nav aria-label="Grupos de indicadores" className="mt-7 flex flex-wrap gap-2.5">
              {/* O calendário econômico (22/10/2026): o que vai sair, ao lado do que já saiu. */}
              <Link
                href="/calendario-economico"
                className="pilula-vidro inline-flex items-center gap-1.5 text-sm font-semibold text-accent-claro transition-transform hover:-translate-y-0.5"
              >
                <CalendarClock className="h-4 w-4" />
                Calendário econômico
              </Link>
              <a href="#bolsas" className="pilula-vidro text-sm font-semibold transition-transform hover:-translate-y-0.5">
                Bolsas
              </a>
              <a href="#juros-futuros" className="pilula-vidro text-sm font-semibold transition-transform hover:-translate-y-0.5">
                Juros futuros e Tesouro
              </a>
              {GRUPOS.map((g) => (
                <a key={g} href={`#${ancora(g)}`} className="pilula-vidro text-sm font-semibold transition-transform hover:-translate-y-0.5">
                  {g}
                </a>
              ))}
            </nav>
          </header>

          {/* As bolsas, em tabela como a do TradeMap (21/10/2026). */}
          {bolsas.length > 0 && <TabelaBolsas bolsas={bolsas} />}

          {/* Juros futuros (B3) e Tesouro IPCA+ (Tesouro Direto) — pedido do Jefferson, 26/10/2026. */}
          <JurosTesouro />

          {/* O que o mercado espera, do Boletim Focus mais recente — sozinho, do BC (25/12/2026). */}
          <section id="focus" aria-labelledby="focus-t" className="mt-12 scroll-mt-24">
            <p className="chapeu chapeu-ciano">Expectativas</p>
            <h2 id="focus-t" className="titulo-cp mt-2 text-2xl sm:text-[2rem]">O que o mercado espera (Focus)</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Toda semana o Banco Central pergunta a bancos e consultorias o que esperam para a inflação, os juros, o
              crescimento e o dólar.{" "}
              <Link href="/novare-news/relatorio-focus-o-que-o-mercado-espera" className="font-semibold text-accent-strong">
                Como ler o Focus
              </Link>
              .
            </p>
            <div className="mt-5">
              <FocusAoVivo titulo={false} />
            </div>
          </section>

          {GRUPOS.map((g) => {
            const doGrupo = cartoes.filter((c) => c.grupo === g);
            if (!doGrupo.length) return null;
            return (
              <section key={g} id={ancora(g)} aria-labelledby={`${ancora(g)}-t`} className="mt-12 scroll-mt-24">
                <p className="chapeu chapeu-ciano">Indicadores</p>
                <h2 id={`${ancora(g)}-t`} className="titulo-cp mt-2 text-2xl sm:text-[2rem]">{g}</h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {doGrupo.map((c) => (
                    <li key={c.chave}>
                      <Cartao c={c} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}

          <p className="mt-12 text-2xs leading-relaxed text-muted-foreground">
            Fonte: Sistema Gerenciador de Séries Temporais do Banco Central (com
            dados de IBGE e FGV). Conteúdo educativo: os números explicam a
            economia, não são recomendação de investimento.
          </p>
        </main>

        <Rodape />
      </div>
    </div>
  );
}

const ancora = (g: string) =>
  g.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "-");

function Cartao({ c }: { c: CartaoIndicador }) {
  return (
    <article className="cartao-cp cartao-fita-ciano flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg font-semibold text-primary">{c.nome}</h3>
        {c.historico.length > 1 && <Minigrafico pontos={c.historico} />}
      </div>

      {c.valor ? (
        <>
          <p className="mt-2 font-display text-[2.25rem] font-medium leading-none tracking-[-0.04em] text-primary tabular-nums">
            {c.valor}
          </p>
          <p className="mt-1.5 text-2xs text-muted-foreground">{c.referencia}</p>
          {c.extra && (
            <p className="mt-2 inline-flex w-fit rounded-full bg-ciano-tint px-2.5 py-1 text-2xs font-semibold text-ciano-forte">
              {c.extra}
            </p>
          )}
        </>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">Indisponível agora — o Banco Central não respondeu. Tente mais tarde.</p>
      )}

      <div className="painel-gelo mt-4 space-y-2 p-4 text-sm leading-relaxed">
        <p className="text-slate-700">
          <b className="font-semibold text-primary">O que é: </b>
          {c.oQueE}
        </p>
        <p className="text-slate-700">
          <b className="font-semibold text-primary">Para você: </b>
          {c.paraVoce}
        </p>
      </div>

      {c.link && (
        <Link
          href={c.link.href}
          className="group mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-accent-strong"
        >
          {c.link.rotulo}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </article>
  );
}

function TabelaBolsas({ bolsas }: { bolsas: IndiceBolsa[] }) {
  const pts = (v: number | null) => (v === null ? "—" : formatarPontos(v));
  return (
    <section id="bolsas" aria-labelledby="bolsas-t" className="mt-12 scroll-mt-24">
      <p className="chapeu chapeu-ciano">Índices</p>
      <h2 id="bolsas-t" className="titulo-cp mt-2 text-2xl sm:text-[2rem]">Bolsas no Brasil e no mundo</h2>
      <div className="cartao-cp mt-5 overflow-x-auto">
        <table className="w-full min-w-[46rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <th className="px-5 py-3.5">Nome</th>
              <th className="px-3 py-3.5 text-right">Último</th>
              <th className="px-3 py-3.5 text-right">Máxima</th>
              <th className="px-3 py-3.5 text-right">Mínima</th>
              <th className="px-3 py-3.5 text-right">Variação</th>
              <th className="px-3 py-3.5 text-right">Var. %</th>
              <th className="px-5 py-3.5 text-right">Data</th>
            </tr>
          </thead>
          <tbody>
            {bolsas.map((b) => {
              const cor = b.variacao >= 0 ? "text-success-strong" : "text-destructive";
              const sinal = b.variacao >= 0 ? "+" : "";
              return (
                <tr key={b.simbolo} className="border-b border-border/60 last:border-0">
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-2.5">
                      <span className="rounded-md bg-primary/[0.07] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-primary">{b.pais}</span>
                      <span className="font-semibold text-primary">{b.nome}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-800">{pts(b.ultimo)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-600">{pts(b.maxima)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-600">{pts(b.minima)}</td>
                  <td className={`px-3 py-3 text-right font-semibold tabular-nums ${cor}`}>{sinal}{formatarPontos(b.variacao)}</td>
                  <td className={`px-3 py-3 text-right font-semibold tabular-nums ${cor}`}>
                    {sinal}{b.variacaoPct.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-500">{b.data}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-2xs text-muted-foreground">Cotações com atraso, do último pregão. Fonte: Yahoo Finance.</p>
    </section>
  );
}
