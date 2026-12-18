import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";
import { compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "Apple, Microsoft, Nvidia e as maiores ações da NASDAQ e NYSE: cotação, variação e dividendos em dólar.";

export const metadata: Metadata = {
  title: "Stocks americanas hoje: cotação em dólar",
  description: DESCRICAO,
  alternates: { canonical: "/investimentos/stocks" },
  ...compartilhar({ titulo: "Stocks americanas hoje", descricao: DESCRICAO, rota: "/investimentos/stocks", chapeu: "Investimentos", sub: "As maiores da NASDAQ e NYSE, em dólar" }),
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="stocks" />;
}
