import type { Metadata } from "next";
import { PaginaClasse } from "@/components/investimentos/PaginaClasse";
import { compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "Todas as ações da B3 por setor: cotação, variação do dia e de 12 meses, volume, valor de mercado e dividendos. Atualizado automaticamente.";

export const metadata: Metadata = {
  title: "Ações da B3 hoje: cotações, dividendos e ranking de todas as ações",
  description: DESCRICAO,
  alternates: { canonical: "/investimentos/acoes" },
  ...compartilhar({ titulo: "Ações da B3 hoje", descricao: DESCRICAO, rota: "/investimentos/acoes", chapeu: "Investimentos", sub: "Todas as ações por setor, com cotação, dividendos e ranking" }),
};

/* Sai pronta e é remontada no máximo a cada 15 min (o prazo do cache da lista). */
export const revalidate = 900;

export default function Page() {
  return <PaginaClasse classe="acoes" />;
}
