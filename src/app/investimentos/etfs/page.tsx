import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";
import { compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "Todos os ETFs negociados na B3 — Ibovespa, dividendos, S&P 500, Nasdaq, renda fixa, ouro e cripto — com cotação, variação e volume.";

export const metadata: Metadata = {
  title: "ETFs da B3 hoje: cotação de todos os fundos de índice",
  description: DESCRICAO,
  alternates: { canonical: "/investimentos/etfs" },
  ...compartilhar({ titulo: "ETFs da B3 hoje", descricao: DESCRICAO, rota: "/investimentos/etfs", chapeu: "Investimentos", sub: "Ibovespa, S&P 500, renda fixa, ouro e cripto" }),
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="etfs" />;
}
