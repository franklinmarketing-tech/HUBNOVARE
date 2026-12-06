"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Minigrafico } from "@/components/Minigrafico";
import { BotaoFavorito, LogoAtivo } from "@/components/investimentos/Pecas";
import { formatarGrande, formatarPct, formatarPreco, type Moeda } from "@/lib/investimentos-formato";
import type { Linha } from "@/lib/investimentos";

type Ordem = "volume" | "dia-alta" | "dia-baixa" | "12m" | "dy" | "valor" | "az";

const ORDENS: { v: Ordem; rotulo: string }[] = [
  { v: "volume", rotulo: "Mais negociadas" },
  { v: "dia-alta", rotulo: "Maiores altas" },
  { v: "dia-baixa", rotulo: "Maiores quedas" },
  { v: "12m", rotulo: "Retorno 12 meses" },
  { v: "dy", rotulo: "Dividendos 12 meses" },
  { v: "valor", rotulo: "Valor de mercado" },
  { v: "az", rotulo: "A a Z" },
];

const PAGINA = 50;
const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * A lista de uma classe (ações, FIIs, ETFs, BDRs ou stocks), no molde do
 * ranking do TradeMap — e além: busca, todos os ativos da bolsa, volume, valor
 * de mercado e "Minha lista". Filtros NO TOPO, com bolinha (padrão da casa).
 * Os dados chegam prontos do servidor; aqui só filtra, ordena e pagina.
 */
export function TabelaAtivos({ ativos, moeda, grupoRotulo }: { ativos: Linha[]; moeda: Moeda; grupoRotulo: string }) {
  const grupos = useMemo(() => {
    const conta = new Map<string, number>();
    ativos.forEach((a) => conta.set(a.grupo, (conta.get(a.grupo) ?? 0) + 1));
    return [...conta.entries()].sort((a, b) => (a[0] === "Outros" ? 1 : b[0] === "Outros" ? -1 : b[1] - a[1])).map(([g]) => g);
  }, [ativos]);
  const temVolume = ativos.some((a) => a.volume !== null);
  const temValor = ativos.some((a) => a.valorMercado !== null);
  const [grupo, setGrupo] = useState("todos");
  const [ordem, setOrdem] = useState<Ordem>(temVolume ? "volume" : "dia-alta");
  const [q, setQ] = useState("");
  const [qtd, setQtd] = useState(PAGINA);

  const lista = useMemo(() => {
    const termo = sem(q.trim());
    let f = grupo === "todos" ? ativos : ativos.filter((a) => a.grupo === grupo);
    if (termo) f = f.filter((a) => sem(a.ticker).includes(termo) || sem(a.nome).includes(termo));
    const n = (v: number | null) => v ?? -Infinity;
    return [...f].sort((a, b) => {
      switch (ordem) {
        case "volume": return n(b.volume) - n(a.volume);
        case "dia-alta": return b.variacaoDiaPct - a.variacaoDiaPct;
        case "dia-baixa": return a.variacaoDiaPct - b.variacaoDiaPct;
        case "12m": return n(b.variacao12mPct) - n(a.variacao12mPct);
        case "dy": return n(b.dy12mPct) - n(a.dy12mPct);
        case "valor": return n(b.valorMercado) - n(a.valorMercado);
        default: return a.ticker.localeCompare(b.ticker);
      }
    });
  }, [ativos, grupo, ordem, q]);

  const enriquecidos = ativos.filter((a) => a.historico.length > 0).length;
  const mostrar = lista.slice(0, qtd);

  return (
    <div>
      <div className="flex flex-col gap-3">
        <label className="flex max-w-md items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-border">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setQtd(PAGINA); }}
            placeholder="Filtrar por código ou nome" aria-label="Filtrar a lista"
            className="w-full bg-transparent text-sm text-primary outline-none placeholder:text-muted-foreground" />
        </label>
        {grupos.length > 1 && (
          <Escolha rotulo={grupoRotulo} valor={grupo} aoMudar={(v) => { setGrupo(v); setQtd(PAGINA); }}
            opcoes={[{ v: "todos", rotulo: "Todos" }, ...grupos.map((g) => ({ v: g, rotulo: g }))]} />
        )}
        <Escolha rotulo="Ordenar por" valor={ordem} aoMudar={(v) => { setOrdem(v); setQtd(PAGINA); }}
          opcoes={ORDENS.filter((o) => (o.v === "volume" ? temVolume : o.v === "valor" ? temValor : true))} />
      </div>

      <p className="mt-4 text-2xs text-muted-foreground">
        {lista.length.toLocaleString("pt-BR")} {lista.length === 1 ? "ativo" : "ativos"}
        {enriquecidos < ativos.length && ` · 12 meses, dividendos e gráfico calculados para os ${enriquecidos} mais negociados; os demais aparecem na página de cada ativo.`}
      </p>

      <div className="cartao-cp mt-2 overflow-x-auto">
        <table className="w-full min-w-[56rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <th className="w-8 py-3.5 pl-3" aria-label="Minha lista" />
              <th className="px-3 py-3.5">Ativo</th>
              <th className="px-3 py-3.5 text-right">Preço</th>
              <th className="px-3 py-3.5 text-right">Dia</th>
              <th className="px-3 py-3.5 text-right">12 meses</th>
              <th className="px-3 py-3.5 text-right">DY 12m</th>
              {temVolume && <th className="px-3 py-3.5 text-right">Volume</th>}
              {temValor && <th className="px-3 py-3.5 text-right">Valor de mercado</th>}
              <th className="px-5 py-3.5 text-right">1 ano</th>
            </tr>
          </thead>
          <tbody>
            {mostrar.map((a) => (
              <tr key={a.ticker} className="border-b border-border/60 last:border-0 hover:bg-slate-50">
                <td className="py-3 pl-3"><BotaoFavorito ticker={a.ticker} /></td>
                <td className="px-3 py-2.5">
                  <Link href={`/investimentos/ativo/${a.ticker}`} className="group flex items-center gap-3">
                    <LogoAtivo ticker={a.ticker} logo={a.logo} />
                    <span className="min-w-0">
                      <span className="font-display font-semibold text-primary group-hover:text-accent-strong">{a.ticker}</span>
                      <span className="block max-w-[15rem] truncate text-2xs text-muted-foreground">{a.nome}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-800">{formatarPreco(a.preco, moeda)}</td>
                <td className={`px-3 py-3 text-right font-semibold tabular-nums ${cor(a.variacaoDiaPct)}`}>{formatarPct(a.variacaoDiaPct)}</td>
                <td className={`px-3 py-3 text-right font-semibold tabular-nums ${cor(a.variacao12mPct)}`}>{formatarPct(a.variacao12mPct)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatarPct(a.dy12mPct, false)}</td>
                {temVolume && <td className="px-3 py-3 text-right tabular-nums text-slate-600">{formatarGrande(a.volume, moeda)}</td>}
                {temValor && <td className="px-3 py-3 text-right tabular-nums text-slate-600">{formatarGrande(a.valorMercado, moeda)}</td>}
                <td className="px-5 py-2 text-right">
                  {a.historico.length > 1 ? <span className="inline-block"><Minigrafico pontos={a.historico} largura={84} altura={28} /></span> : <span className="text-slate-300">—</span>}
                </td>
              </tr>
            ))}
            {!mostrar.length && (
              <tr><td colSpan={9} className="px-5 py-8 text-center text-sm text-muted-foreground">Nenhum ativo com esse filtro.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {lista.length > qtd && (
        <div className="mt-4 text-center">
          <button type="button" onClick={() => setQtd((n) => n + PAGINA)}
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary/90">
            Mostrar mais {Math.min(PAGINA, lista.length - qtd)} de {(lista.length - qtd).toLocaleString("pt-BR")} restantes
          </button>
        </div>
      )}
    </div>
  );
}

const cor = (v: number | null) =>
  v === null ? "text-slate-400" : v >= 0 ? "text-success-strong" : "text-destructive";

function Escolha<T extends string>({ rotulo, valor, opcoes, aoMudar }: {
  rotulo: string; valor: T; opcoes: { v: T; rotulo: string }[]; aoMudar: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{rotulo}</span>
      <div role="radiogroup" aria-label={rotulo} className="flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-white p-1.5 shadow-sm">
        {opcoes.map((o) => {
          const ativo = o.v === valor;
          return (
            <button key={o.v} type="button" role="radio" aria-checked={ativo} onClick={() => aoMudar(o.v)}
              className={`flex min-h-9 items-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors ${
                ativo ? "bg-primary text-white" : "text-muted-foreground hover:bg-slate-100 hover:text-primary"
              }`}>
              <span aria-hidden className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 ${ativo ? "border-white" : "border-slate-300"}`}>
                {ativo && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              {o.rotulo}
            </button>
          );
        })}
      </div>
    </div>
  );
}
