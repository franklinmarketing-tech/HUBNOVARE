import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";

export const metadata: Metadata = {
  title: "Ações da B3 hoje: cotações, dividendos e ranking de todas as ações",
  description: "Todas as ações da B3 por setor: cotação, variação do dia e de 12 meses, volume, valor de mercado e dividendos. Atualizado automaticamente.",
  alternates: { canonical: "/investimentos/acoes" },
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="acoes" />;
}
