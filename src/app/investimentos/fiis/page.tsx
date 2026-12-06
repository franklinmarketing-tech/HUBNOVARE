import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";

export const metadata: Metadata = {
  title: "Fundos imobiliários hoje: cotação e dividendos de todos os FIIs",
  description: "Todos os FIIs da B3 por segmento, com cotação, variação, volume e rendimentos (dividend yield) dos últimos 12 meses. Atualizado automaticamente.",
  alternates: { canonical: "/investimentos/fiis" },
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="fiis" />;
}
