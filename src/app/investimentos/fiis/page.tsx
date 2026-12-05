import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";

export const metadata: Metadata = {
  title: "Fundos imobiliários hoje: cotação e dividendos dos FIIs",
  description: "Os FIIs mais negociados por segmento, com cotação, variação e rendimentos (dividend yield) dos últimos 12 meses.",
  alternates: { canonical: "/investimentos/fiis" },
};

/* Sai pronta e é remontada no máximo a cada 30 min (o mesmo prazo do cache das cotações). */
export const revalidate = 1800;

export default function Page() {
  return <PaginaClasse classe="fiis" />;
}
