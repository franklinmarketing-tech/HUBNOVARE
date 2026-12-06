/**
 * Formatação e tipos do módulo Investimentos que o NAVEGADOR também usa
 * (a tabela é client component). Sem fetch, sem cache: pode ir para o bundle.
 */
export type Moeda = "R$" | "US$";
export type Classe = "acoes" | "fiis" | "etfs" | "bdrs" | "stocks";

export function formatarPreco(v: number, moeda: Moeda) {
  return `${moeda} ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatarPct(v: number | null, sinal = true) {
  if (v === null) return "—";
  const s = sinal && v > 0 ? "+" : "";
  return `${s}${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

/** R$ 1,2 bi / R$ 350 mi / R$ 80 mil. */
export function formatarGrande(v: number | null, moeda: Moeda = "R$") {
  if (v === null || !Number.isFinite(v)) return "—";
  const f = (x: number, suf: string) => `${moeda} ${x.toLocaleString("pt-BR", { maximumFractionDigits: x >= 100 ? 0 : 1 })} ${suf}`;
  if (v >= 1e12) return f(v / 1e12, "tri");
  if (v >= 1e9) return f(v / 1e9, "bi");
  if (v >= 1e6) return f(v / 1e6, "mi");
  if (v >= 1e3) return f(v / 1e3, "mil");
  return f(v, "");
}

/** O caminho da lista de cada classe. */
export const rotaDaClasse = (c: Classe) => `/investimentos/${c}`;
