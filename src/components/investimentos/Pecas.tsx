"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Star } from "lucide-react";
import { formatarPct, formatarPreco, type Classe } from "@/lib/investimentos-formato";

/* ───────────── logo ───────────── */

/** O logo da empresa (ícones da brapi). Sem logo, ou se a imagem falhar, mostra as iniciais. */
export function LogoAtivo({ ticker, logo, tamanho = 32 }: { ticker: string; logo: string | null; tamanho?: number }) {
  const [falhou, setFalhou] = useState(false);
  const estilo = { width: tamanho, height: tamanho };
  if (!logo || falhou) {
    return (
      <span style={estilo} aria-hidden
        className="flex shrink-0 items-center justify-center rounded-lg bg-primary/[0.08] text-[10px] font-bold tracking-wide text-primary">
        {ticker.slice(0, 4)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo} alt="" width={tamanho} height={tamanho} loading="lazy" onError={() => setFalhou(true)}
      style={estilo} className="shrink-0 rounded-lg bg-white object-contain ring-1 ring-border" />
  );
}

/* ───────────── favoritos ───────────── */

const CHAVE_FAV = "novare_inv_favoritos_v1";
const EVENTO_FAV = "novare-inv-favoritos";

function lerFavoritos(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_FAV) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** A "Minha lista": fica no aparelho (sem login), sincronizada entre abas e componentes. */
export function useFavoritos() {
  const [favs, setFavs] = useState<string[]>([]);
  useEffect(() => {
    const atualizar = () => setFavs(lerFavoritos());
    atualizar();
    window.addEventListener(EVENTO_FAV, atualizar);
    window.addEventListener("storage", atualizar);
    return () => {
      window.removeEventListener(EVENTO_FAV, atualizar);
      window.removeEventListener("storage", atualizar);
    };
  }, []);
  const alternar = useCallback((t: string) => {
    const atual = lerFavoritos();
    const novo = atual.includes(t) ? atual.filter((x) => x !== t) : [...atual, t];
    localStorage.setItem(CHAVE_FAV, JSON.stringify(novo));
    window.dispatchEvent(new Event(EVENTO_FAV));
  }, []);
  return { favs, alternar };
}

export function BotaoFavorito({ ticker, grande }: { ticker: string; grande?: boolean }) {
  const { favs, alternar } = useFavoritos();
  const ativo = favs.includes(ticker);
  if (grande) {
    return (
      <button type="button" onClick={() => alternar(ticker)} aria-pressed={ativo}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
          ativo ? "bg-amber-400 text-primary" : "bg-white/10 text-white hover:bg-white/20"
        }`}>
        <Star className={`h-4 w-4 ${ativo ? "fill-current" : ""}`} />
        {ativo ? "Na minha lista" : "Adicionar à minha lista"}
      </button>
    );
  }
  return (
    <button type="button" onClick={() => alternar(ticker)} aria-pressed={ativo}
      aria-label={ativo ? `Tirar ${ticker} da minha lista` : `Pôr ${ticker} na minha lista`}
      className="rounded-md p-1 text-slate-300 transition-colors hover:text-amber-500">
      <Star className={`h-4 w-4 ${ativo ? "fill-amber-400 text-amber-500" : ""}`} />
    </button>
  );
}

/* ───────────── a lista compacta da busca ───────────── */

export type ItemBusca = { t: string; n: string; c: Classe; p: number; v: number; l: string | null };

let promessaBusca: Promise<ItemBusca[]> | null = null;
function carregarBusca(): Promise<ItemBusca[]> {
  promessaBusca ??= fetch("/api/investimentos/busca")
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => {
      promessaBusca = null;
      return [];
    });
  return promessaBusca;
}

const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ROTULO_CLASSE: Record<Classe, string> = { acoes: "Ação", fiis: "FII", etfs: "ETF", bdrs: "BDR", stocks: "Stock" };

/** Busca em TODOS os ativos (ações, FIIs, ETFs, BDRs e stocks), pelo código ou pelo nome. */
export function BuscaAtivos({ escuro }: { escuro?: boolean }) {
  const [itens, setItens] = useState<ItemBusca[]>([]);
  const [q, setQ] = useState("");
  const [aberto, setAberto] = useState(false);
  const [sel, setSel] = useState(0);
  const router = useRouter();
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fora = (e: MouseEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false); };
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, []);

  const achados = useMemo(() => {
    const termo = sem(q.trim());
    if (termo.length < 1) return [];
    const porCodigo = itens.filter((i) => sem(i.t).startsWith(termo));
    const porNome = itens.filter((i) => !sem(i.t).startsWith(termo) && sem(i.n).includes(termo));
    return [...porCodigo, ...porNome].slice(0, 8);
  }, [itens, q]);

  const ir = (t: string) => { setAberto(false); setQ(""); router.push(`/investimentos/ativo/${t}`); };

  return (
    <div ref={caixa} className="relative w-full max-w-xl">
      <label className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 ${escuro ? "bg-white/10 ring-1 ring-white/20" : "bg-white ring-1 ring-border shadow-sm"}`}>
        <Search className={`h-4 w-4 shrink-0 ${escuro ? "text-white/60" : "text-muted-foreground"}`} />
        <input
          value={q}
          onFocus={() => { setAberto(true); carregarBusca().then(setItens); }}
          onChange={(e) => { setQ(e.target.value); setAberto(true); setSel(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, achados.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
            if (e.key === "Enter" && achados[sel]) ir(achados[sel].t);
            if (e.key === "Escape") setAberto(false);
          }}
          placeholder="Buscar ação, FII, ETF ou BDR — ex.: PETR4, Itaú, MXRF11"
          aria-label="Buscar ativo"
          className={`w-full bg-transparent text-sm outline-none ${escuro ? "text-white placeholder:text-white/50" : "text-primary placeholder:text-muted-foreground"}`}
        />
      </label>
      {aberto && achados.length > 0 && (
        <ul role="listbox" className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-border bg-white py-1 shadow-xl">
          {achados.map((i, k) => (
            <li key={i.t} role="option" aria-selected={k === sel}>
              <button type="button" onMouseEnter={() => setSel(k)} onClick={() => ir(i.t)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm ${k === sel ? "bg-slate-50" : ""}`}>
                <LogoAtivo ticker={i.t} logo={i.l} tamanho={26} />
                <span className="flex min-w-0 flex-1 items-baseline gap-2">
                  <b className="shrink-0 font-semibold text-primary">{i.t}</b>
                  <span className="truncate text-2xs text-muted-foreground">{i.n}</span>
                </span>
                <span className="rounded-full bg-primary/[0.06] px-2 py-0.5 text-[10px] font-semibold text-primary">{ROTULO_CLASSE[i.c]}</span>
                <span className={`w-16 text-right text-xs font-semibold tabular-nums ${i.v >= 0 ? "text-success-strong" : "text-destructive"}`}>{formatarPct(i.v)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────────── minha lista ───────────── */

/** Os favoritos da pessoa, com preço e variação — na página inicial de Investimentos. */
export function MinhaLista() {
  const { favs, alternar } = useFavoritos();
  const [itens, setItens] = useState<ItemBusca[] | null>(null);
  useEffect(() => { if (favs.length) carregarBusca().then(setItens); }, [favs.length]);

  if (!favs.length) {
    return (
      <p className="cartao-cp p-5 text-sm text-slate-600">
        Toque na <Star className="inline h-4 w-4 align-[-2px] text-amber-500" /> de qualquer ativo para montar a sua lista. Ela fica salva neste aparelho, sem cadastro.
      </p>
    );
  }
  const linhas = favs.map((t) => itens?.find((i) => i.t === t) ?? null);
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {favs.map((t, k) => {
        const i = linhas[k];
        return (
          <li key={t} className="cartao-cp flex items-center gap-3 p-4">
            <LogoAtivo ticker={t} logo={i?.l ?? null} />
            <Link href={`/investimentos/ativo/${t}`} className="min-w-0 flex-1">
              <b className="block font-semibold text-primary">{t}</b>
              <span className="block truncate text-2xs text-muted-foreground">{i?.n ?? "…"}</span>
            </Link>
            {i && (
              <span className="text-right text-sm tabular-nums">
                <span className="block text-slate-800">{formatarPreco(i.p, i.c === "stocks" ? "US$" : "R$")}</span>
                <span className={`block text-2xs font-semibold ${i.v >= 0 ? "text-success-strong" : "text-destructive"}`}>{formatarPct(i.v)}</span>
              </span>
            )}
            <button type="button" onClick={() => alternar(t)} aria-label={`Tirar ${t} da minha lista`} className="p-1 text-amber-500">
              <Star className="h-4 w-4 fill-amber-400" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ───────────── calculadora de renda ───────────── */

/**
 * "Quanto investir para receber R$ X por mês" com os proventos dos últimos 12
 * meses. É conta sobre o PASSADO — o texto diz isso, para não virar promessa.
 */
export function CalculadoraRenda({ ticker, preco, proventos12m, moeda }: { ticker: string; preco: number; proventos12m: number; moeda: "R$" | "US$" }) {
  const [renda, setRenda] = useState(1000);
  if (proventos12m <= 0) return null;
  const cotas = Math.ceil((renda * 12) / proventos12m);
  const investimento = cotas * preco;
  const fmt = (v: number) => `${moeda} ${v.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`;
  return (
    <section className="cartao-cp mt-4 p-5 sm:p-6" aria-labelledby="calc-renda">
      <h2 id="calc-renda" className="font-display text-lg font-semibold text-primary">Quanto investir para receber por mês</h2>
      <p className="mt-1 text-sm text-slate-600">Com base no que {ticker} pagou nos últimos 12 meses ({moeda} {proventos12m.toLocaleString("pt-BR", { maximumFractionDigits: 4 })} por cota/ação).</p>
      <div className="mt-4 flex flex-wrap items-end gap-6">
        <label className="text-sm font-semibold text-primary">
          Renda mensal desejada
          <span className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2">
            <span className="text-muted-foreground">{moeda}</span>
            <input type="number" min={10} step={50} value={renda} onChange={(e) => setRenda(Math.max(0, Number(e.target.value) || 0))}
              className="w-28 bg-transparent text-base tabular-nums outline-none" />
          </span>
        </label>
        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Seriam necessárias</p>
          <p className="font-display text-2xl font-medium tabular-nums text-primary">{cotas.toLocaleString("pt-BR")} cotas</p>
        </div>
        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Investimento hoje</p>
          <p className="font-display text-2xl font-medium tabular-nums text-accent-strong">{fmt(investimento)}</p>
        </div>
      </div>
      <p className="mt-3 text-2xs leading-relaxed text-muted-foreground">
        Simulação com o histórico: proventos mudam e podem cair. Não é promessa de renda nem recomendação.
      </p>
    </section>
  );
}
