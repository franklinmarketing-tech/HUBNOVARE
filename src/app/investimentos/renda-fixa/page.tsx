import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CascaInvestimentos } from "@/components/investimentos/Casca";
import { JurosTesouro } from "@/components/JurosTesouro";
import { compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "As taxas do Tesouro Direto (Selic, Prefixado, IPCA+) e a curva de juros futuros da B3, atualizadas — com simuladores gratuitos de CDB, LCI, LCA e Tesouro.";

export const metadata: Metadata = {
  title: "Renda fixa hoje: taxas do Tesouro Direto e juros futuros",
  description: DESCRICAO,
  alternates: { canonical: "/investimentos/renda-fixa" },
  ...compartilhar({ titulo: "Renda fixa hoje", descricao: DESCRICAO, rota: "/investimentos/renda-fixa", chapeu: "Investimentos", sub: "Taxas do Tesouro Direto e juros futuros" }),
};

export const revalidate = 1800;

const FERRAMENTAS = [
  { href: "/ferramentas/renda-fixa", rotulo: "Comparador de Renda Fixa", texto: "CDB, LCI, LCA e Tesouro lado a lado, já com o imposto." },
  { href: "/ferramentas/tesouro-direto", rotulo: "Simulador do Tesouro Direto", texto: "Quanto rende cada título até o vencimento." },
  { href: "/ferramentas/rentabilidade-real", rotulo: "Rentabilidade Real", texto: "Quanto sobra depois da inflação e do imposto." },
];

export default function Page() {
  return (
    <CascaInvestimentos chapeu="Investimentos" titulo="Renda fixa," destaque="com as taxas de hoje."
      texto="As taxas do Tesouro Direto e a curva de juros futuros da B3, direto da fonte. E os simuladores para comparar com CDB, LCI e LCA."
      atual="/investimentos/renda-fixa">
      <JurosTesouro />
      <section className="mt-12" aria-labelledby="rf-ferr">
        <p className="chapeu chapeu-ciano">Simuladores gratuitos</p>
        <h2 id="rf-ferr" className="titulo-cp mt-2 text-2xl sm:text-[2rem]">Compare antes de investir</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {FERRAMENTAS.map((f) => (
            <li key={f.href}>
              <Link href={f.href} className="cartao-cp group flex h-full flex-col p-5">
                <span className="font-display text-lg font-semibold text-primary">{f.rotulo}</span>
                <span className="mt-1.5 text-sm text-slate-600">{f.texto}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-accent-strong">
                  Abrir <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </CascaInvestimentos>
  );
}
