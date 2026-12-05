import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";

export const metadata: Metadata = {
  title: "Ações da B3 hoje: cotação, dividendos e ranking",
  description: "Cotação das principais ações da B3 por setor: variação do dia e de 12 meses, dividendos e mínima e máxima de 52 semanas.",
  alternates: { canonical: "/investimentos/acoes" },
};

/* Sai pronta e é remontada no máximo a cada 30 min (o mesmo prazo do cache das cotações). */
export const revalidate = 1800;

export default function Page() {
  return <PaginaClasse classe="acoes" />;
}
