import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";

export const metadata: Metadata = {
  title: "BDRs hoje: cotação de empresas estrangeiras na B3",
  description: "Todos os BDRs da B3 — Apple, Nvidia, Amazon, Microsoft e outras — com cotação em reais, variação e volume. Atualizado automaticamente.",
  alternates: { canonical: "/investimentos/bdrs" },
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="bdrs" />;
}
