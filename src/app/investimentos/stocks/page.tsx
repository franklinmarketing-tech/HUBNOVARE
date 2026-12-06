import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";

export const metadata: Metadata = {
  title: "Stocks americanas hoje: cotação em dólar",
  description: "Apple, Microsoft, Nvidia e as maiores ações da NASDAQ e NYSE: cotação, variação e dividendos em dólar.",
  alternates: { canonical: "/investimentos/stocks" },
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="stocks" />;
}
