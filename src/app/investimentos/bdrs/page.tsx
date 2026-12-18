import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";
import { compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "Todos os BDRs da B3 — Apple, Nvidia, Amazon, Microsoft e outras — com cotação em reais, variação e volume. Atualizado automaticamente.";

export const metadata: Metadata = {
  title: "BDRs hoje: cotação de empresas estrangeiras na B3",
  description: DESCRICAO,
  alternates: { canonical: "/investimentos/bdrs" },
  ...compartilhar({ titulo: "BDRs hoje", descricao: DESCRICAO, rota: "/investimentos/bdrs", chapeu: "Investimentos", sub: "Apple, Nvidia, Amazon e outras, em reais na B3" }),
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="bdrs" />;
}
