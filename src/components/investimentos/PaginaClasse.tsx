import { CascaInvestimentos } from "@/components/investimentos/Casca";
import { TabelaAtivos } from "@/components/investimentos/TabelaAtivos";
import { CLASSES, getAtivos, type Classe } from "@/lib/investimentos";

const TEXTOS: Record<Classe, { titulo: string; destaque: string; texto: string }> = {
  acoes: {
    titulo: "Ações da B3,",
    destaque: "por setor e ranking.",
    texto: "As ações mais negociadas da bolsa brasileira: cotação, variação do dia e de 12 meses, dividendos e a faixa de preço do último ano.",
  },
  fiis: {
    titulo: "Fundos imobiliários,",
    destaque: "com os rendimentos.",
    texto: "Os FIIs mais negociados por segmento: logística, shoppings, lajes, renda urbana e papel. Quanto cada um pagou em 12 meses sobre o preço de hoje.",
  },
  stocks: {
    titulo: "Stocks americanas,",
    destaque: "em dólar.",
    texto: "As maiores empresas da NASDAQ e da NYSE: cotação, variação e dividendos. Para investir nelas do Brasil, existem BDRs ou conta no exterior.",
  },
};

export async function PaginaClasse({ classe }: { classe: Classe }) {
  const ativos = await getAtivos(classe);
  const c = CLASSES[classe];
  const t = TEXTOS[classe];
  return (
    <CascaInvestimentos chapeu="Investimentos" titulo={t.titulo} destaque={t.destaque} texto={t.texto}
      atual={`/investimentos/${classe}`}>
      <section className="mt-10" aria-label={c.titulo}>
        {ativos.length ? (
          <TabelaAtivos ativos={ativos} moeda={c.moeda} grupoRotulo={c.grupoRotulo} />
        ) : (
          <p className="cartao-cp p-6 text-sm text-muted-foreground">
            As cotações não carregaram agora. Tente de novo em alguns minutos.
          </p>
        )}
      </section>
    </CascaInvestimentos>
  );
}
