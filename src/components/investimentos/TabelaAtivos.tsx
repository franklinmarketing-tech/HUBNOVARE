"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Minigrafico } from "@/components/Minigrafico";
import { formatarPct, formatarPreco, type Ativo } from "@/lib/investimentos";

type Ordem = "dia-alta" | "dia-baixa" | "12m" | "dy" | "az";

const ORDENS: { v: Ordem; rotulo: string }[] = [
  { v: "dia-alta", rotulo: "Maiores altas do dia" },
  { v: "dia-baixa", rotulo: "Maiores quedas do dia" },
  { v: "12m", rotulo: "Retorno 12 meses" },
  { v: "dy", rotulo: "Dividendos 12 meses" },
  { v: "az", rotulo: "A a Z" },
];

/**
 * A lista de uma classe (ações, FIIs ou stocks), no molde do ranking do TradeMap.
 * Filtros NO TOPO, com bolinha de escolha (padrão da casa). Os dados chegam
 * prontos do servidor; aqui só filtra e ordena.
 */
export function TabelaAtivos({
  ativos,
  moeda,
  grupoRotulo,
}: {
  ativos: Ativo[];
  moeda: "R$" | "US$";
  grupoRotulo: string;
}) {
  const grupos = useMemo(() => [...new Set(ativos.map((a) => a.grupo))], [ativos]);
  const [grupo, setGrupo] = useState<string>("todos");
  const [ordem, setOrdem] = useState<Ordem>("dia-alta");

  const lista = useMemo(() => {
    const f = grupo === "todos" ? ativos : ativos.filter((a) => a.grupo === grupo);
    const n = (v: number | null) => v ?? -Infinity;
    return [...f].sort((a, b) => {
      switch (ordem) {
        case "dia-alta": return b.variacaoDiaPct - a.variacaoDiaPct;
        case "dia-baixa": return a.variacaoDiaPct - b.variacaoDiaPct;
        case "12m": return n(b.variacao12mPct) - n(a.variacao12mPct);
        case "dy": return n(b.dy12mPct) - n(a.dy12mPct);
        default: return a.ticker.localeCompare(b.ticker);
      }
    });
  }, [ativos, grupo, ordem]);

  return (
    <div>
      <div className="flex flex-col gap-3">
        <Escolha rotulo={grupoRotulo} valor={grupo} aoMudar={setGrupo}
          opcoes={[{ v: "todos", rotulo: "Todos" }, ...grupos.map((g) => ({ v: g, rotulo: g }))]} />
        <Escolha rotulo="Ordenar por" valor={ordem} aoMudar={setOrdem} opcoes={ORDENS} />
      </div>

      <div className="cartao-cp mt-5 overflow-x-auto">
        <table className="w-full min-w-[48rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <th className="px-5 py-3.5">Ativo</th>
              <th className="px-3 py-3.5 text-right">Preço</th>
              <th className="px-3 py-3.5 text-right">Dia</th>
              <th className="px-3 py-3.5 text-right">12 meses</th>
              <th className="px-3 py-3.5 text-right">Dividendos 12m</th>
              <th className="px-3 py-3.5 text-right">Mín – Máx 52 sem.</th>
              <th className="px-5 py-3.5 text-right">1 ano</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((a) => (
              <tr key={a.ticker} className="border-b border-border/60 last:border-0 hover:bg-slate-50">
                <td className="px-5 py-3">
                  <Link href={`/investimentos/ativo/${a.ticker}`} className="group block">
                    <span className="font-display font-semibold text-primary group-hover:text-accent-strong">{a.ticker}</span>
                    <span className="block text-2xs text-muted-foreground">{a.nome}</span>
                  </Link>
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-800">{formatarPreco(a.preco, moeda)}</td>
                <td className={`px-3 py-3 text-right font-semibold tabular-nums ${cor(a.variacaoDiaPct)}`}>{formatarPct(a.variacaoDiaPct)}</td>
                <td className={`px-3 py-3 text-right font-semibold tabular-nums ${cor(a.variacao12mPct)}`}>{formatarPct(a.variacao12mPct)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatarPct(a.dy12mPct, false)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-600">
                  {a.minima52 !== null && a.maxima52 !== null
                    ? `${a.minima52.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} – ${a.maxima52.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}`
                    : "—"}
                </td>
                <td className="px-5 py-2 text-right">
                  <span className="inline-block"><Minigrafico pontos={a.historico} largura={88} altura={30} /></span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const cor = (v: number | null) =>
  v === null ? "text-slate-500" : v >= 0 ? "text-success-strong" : "text-destructive";

function Escolha<T extends string>({
  rotulo,
  valor,
  opcoes,
  aoMudar,
}: {
  rotulo: string;
  valor: T;
  opcoes: { v: T; rotulo: string }[];
  aoMudar: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{rotulo}</span>
      <div role="radiogroup" aria-label={rotulo} className="flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-white p-1.5 shadow-sm">
        {opcoes.map((o) => {
          const ativo = o.v === valor;
          return (
            <button
              key={o.v}
              type="button"
              role="radio"
              aria-checked={ativo}
              onClick={() => aoMudar(o.v)}
              className={`flex min-h-9 items-center gap-2 rounded-xl px-3 text-xs font-semibold transition-colors ${
                ativo ? "bg-primary text-white" : "text-muted-foreground hover:bg-slate-100 hover:text-primary"
              }`}
            >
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
