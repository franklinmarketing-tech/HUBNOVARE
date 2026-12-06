import { NextResponse } from "next/server";
import { getAtivos, type Classe } from "@/lib/investimentos";

/**
 * A lista COMPACTA de todos os ativos (código, nome, classe, preço, variação,
 * logo) para a busca e a "Minha lista" do módulo Investimentos. Sai pronta e é
 * remontada no máximo a cada 15 min — a mesma lista que as páginas usam.
 */
export const revalidate = 900;

const CLASSES: Classe[] = ["acoes", "fiis", "etfs", "bdrs", "stocks"];

export async function GET() {
  const listas = await Promise.all(CLASSES.map((c) => getAtivos(c)));
  const itens = listas.flat().map((l) => ({
    t: l.ticker,
    n: l.nome,
    c: l.classe,
    p: Math.round(l.preco * 100) / 100,
    v: Math.round(l.variacaoDiaPct * 100) / 100,
    l: l.logo,
  }));
  return NextResponse.json(itens, {
    headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" },
  });
}
