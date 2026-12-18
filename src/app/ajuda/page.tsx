import type { Metadata } from "next";
import { portais } from "@/lib/categorias";
import Link from "next/link";
import { BarraLateral } from "@/components/BarraLateral";
import { BarraInferior } from "@/components/BarraInferior";
import { CentralAjuda } from "@/components/CentralAjuda";
import { FitaMercado } from "@/components/FitaMercado";
import { PaletaComandosSessao, TopoAppSessao } from "@/components/SessaoNoNavegador";
import { Rodape } from "@/components/Rodape";
import { compartilhar } from "@/lib/compartilhar";

const DESCRICAO =
  "Vídeos curtos e manuais passo a passo de todas as ferramentas gratuitas da Novare e de cada tela do FINCASH. Busque pela sua dúvida.";

export const metadata: Metadata = {
  title: "Central de ajuda",
  description: DESCRICAO,
  alternates: { canonical: "/ajuda" },
  ...compartilhar({ titulo: "Central de ajuda", descricao: DESCRICAO, rota: "/ajuda", chapeu: "Ajuda", sub: "Vídeos curtos e manuais de todas as ferramentas" }),
};

/**
 * /ajuda — A CENTRAL DE AJUDA (25/10/2026). Os manuais vêm de `lib/manuais`;
 * a busca e a janela ficam em `CentralAjuda` (cliente). Moldura igual à do
 * /calendario-economico.
 */
export default function AjudaPage() {

  return (
    <div className="aurora-clara flex min-h-dvh flex-col bg-background pb-14 md:pb-0">
      <PaletaComandosSessao />
      <BarraLateral />
      <BarraInferior />

      <div className="flex flex-1 flex-col md:pl-[72px]">
        <TopoAppSessao
          portais={portais("cliente")}
        />
        <FitaMercado />

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-6">
          <header className="topo-ferramenta secao-noite !mt-0">
            <p className="chapeu chapeu-claro">Central de ajuda</p>
            <h1 className="mt-3 max-w-3xl font-display text-[2rem] font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
              Aprenda cada tela{" "}
              <span className="text-accent-claro">em 15 segundos.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
              Um vídeo curto e um manual passo a passo para cada ferramenta e cada tela do FINCASH. Digite
              sua dúvida e veja só o que importa.
            </p>
            <nav aria-label="Atalhos" className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/aplicativos" className="pilula-vidro text-sm font-semibold transition-transform hover:-translate-y-0.5">
                Ver as ferramentas
              </Link>
              <Link href="/fincash" className="pilula-vidro text-sm font-semibold transition-transform hover:-translate-y-0.5">
                Conhecer o FINCASH
              </Link>
            </nav>
          </header>

          <CentralAjuda />
        </main>

        <Rodape />
      </div>
    </div>
  );
}
