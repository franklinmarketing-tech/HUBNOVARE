import Link from "next/link";
import { portais } from "@/lib/categorias";
import { BarraLateral } from "@/components/BarraLateral";
import { BarraInferior } from "@/components/BarraInferior";
import { PaletaComandosSessao, TopoAppSessao } from "@/components/SessaoNoNavegador";
import { Rodape } from "@/components/Rodape";
import { FitaMercado } from "@/components/FitaMercado";
import { BuscaAtivos } from "@/components/investimentos/Pecas";

/** As abas do módulo, na ordem do menu do TradeMap que o Jefferson mandou. */
export const ABAS_INVESTIMENTOS = [
  { href: "/investimentos/acoes", rotulo: "Ações", texto: "Ações da B3 por setor e ranking" },
  { href: "/investimentos/fiis", rotulo: "Fundos Imobiliários", texto: "Dividendos e segmentos dos FIIs" },
  { href: "/investimentos/etfs", rotulo: "ETFs", texto: "Fundos de índice da B3: Brasil, exterior, renda fixa e cripto" },
  { href: "/investimentos/bdrs", rotulo: "BDRs", texto: "Empresas de fora negociadas na B3, em reais" },
  { href: "/investimentos/stocks", rotulo: "Stocks", texto: "Ações da NASDAQ e NYSE, em dólar" },
  { href: "/investimentos/renda-fixa", rotulo: "Renda Fixa", texto: "Tesouro Direto e juros futuros" },
  { href: "/novarecash", rotulo: "Carteira", texto: "Seus investimentos em um só lugar" },
];

/** A moldura de todas as páginas de /investimentos: trilho, topo, fita e o cabeçalho noite. */
export function CascaInvestimentos({
  chapeu,
  titulo,
  destaque,
  texto,
  atual,
  acao,
  children,
}: {
  chapeu: string;
  titulo: string;
  destaque: string;
  texto: string;
  atual?: string;
  /** Um botão no cabeçalho (ex.: "Adicionar à minha lista" na página do ativo). */
  acao?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="aurora-clara flex min-h-dvh flex-col bg-background pb-14 md:pb-0">
      <PaletaComandosSessao />
      <BarraLateral />
      <BarraInferior />
      <div className="flex flex-1 flex-col md:pl-[72px]">
        <TopoAppSessao portais={portais("cliente")} />
        <FitaMercado />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-6">
          <header className="topo-ferramenta secao-noite !mt-0">
            <p className="chapeu chapeu-claro">{chapeu}</p>
            <h1 className="mt-3 max-w-3xl font-display text-[2rem] font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
              {titulo} <span className="text-accent-claro">{destaque}</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">{texto}</p>
            {acao && <div className="mt-5">{acao}</div>}
            <nav aria-label="Investimentos" className="mt-7 flex flex-wrap gap-2.5">
              {ABAS_INVESTIMENTOS.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  aria-current={atual === a.href ? "page" : undefined}
                  className={`pilula-vidro text-sm font-semibold transition-transform hover:-translate-y-0.5 ${atual === a.href ? "!bg-white !text-primary" : ""}`}
                >
                  {a.rotulo}
                </Link>
              ))}
            </nav>
          </header>
          {/* A busca fica FORA do cabeçalho noite: lá dentro a lista de resultados era cortada. */}
          <div className="relative z-30 mt-6"><BuscaAtivos /></div>
          {children}
          <p className="mt-12 text-2xs leading-relaxed text-muted-foreground">
            Cotações com atraso, atualizadas automaticamente. Fontes: brapi (lista e cotações da B3), Yahoo Finance (histórico e proventos), B3, Tesouro Direto e Banco Central.
            Dividendos somados pela data de pagamento informada pela fonte. Conteúdo
            educativo: os dados não são recomendação de compra ou venda de nenhum ativo.
          </p>
        </main>
        <Rodape />
      </div>
    </div>
  );
}
