import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";

export const metadata: Metadata = {
  title: "ETFs da B3 hoje: cotação de todos os fundos de índice",
  description: "Todos os ETFs negociados na B3 — Ibovespa, dividendos, S&P 500, Nasdaq, renda fixa, ouro e cripto — com cotação, variação e volume.",
  alternates: { canonical: "/investimentos/etfs" },
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="etfs" />;
}
