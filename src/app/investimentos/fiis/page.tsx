import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";
import { compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "Todos os FIIs da B3 por segmento, com cotação, variação, volume e rendimentos (dividend yield) dos últimos 12 meses. Atualizado automaticamente.";

export const metadata: Metadata = {
  title: "Fundos imobiliários hoje: cotação e dividendos de todos os FIIs",
  description: DESCRICAO,
  alternates: { canonical: "/investimentos/fiis" },
  ...compartilhar({ titulo: "Fundos imobiliários hoje", descricao: DESCRICAO, rota: "/investimentos/fiis", chapeu: "Investimentos", sub: "Todos os FIIs, com cotação e dividendos de 12 meses" }),
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="fiis" />;
}
