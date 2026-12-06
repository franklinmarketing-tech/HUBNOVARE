import { CascaInvestimentos } from "@/components/investimentos/Casca";
import { TabelaAtivos } from "@/components/investimentos/TabelaAtivos";
import { CLASSES, getLista, type Classe } from "@/lib/investimentos";

const TEXTOS: Record<Classe, { titulo: string; destaque: string; texto: string }> = {
  acoes: {
    titulo: "Todas as ações da B3,",
    destaque: "por setor e ranking.",
    texto: "Cada ação negociada na bolsa brasileira, atualizada sozinha: cotação, variação, volume, valor de mercado, retorno de 12 meses e dividendos.",
  },
  fiis: {
    titulo: "Fundos imobiliários,",
    destaque: "com os rendimentos.",
    texto: "Todos os FIIs negociados na B3, por segmento: logística, shoppings, lajes, renda urbana e papel. Quanto cada um pagou em 12 meses sobre o preço de hoje.",
  },
  etfs: {
    titulo: "ETFs da B3,",
    destaque: "de um jeito simples.",
    texto: "Fundos de índice negociados na bolsa: Ibovespa, dividendos, S&P 500, Nasdaq, renda fixa, ouro e cripto — separados por tipo.",
  },
  bdrs: {
    titulo: "BDRs:",
    destaque: "empresas de fora, em reais.",
    texto: "Recibos de ações estrangeiras negociados na B3. É o jeito de investir em Apple, Nvidia ou Amazon pela corretora brasileira, sem conta no exterior.",
  },
  stocks: {
    titulo: "Stocks americanas,",
    destaque: "em dólar.",
    texto: "As maiores empresas da NASDAQ e da NYSE: cotação, variação e dividendos. Do Brasil, dá para investir nelas por BDRs ou por conta no exterior.",
  },
};

export async function PaginaClasse({ classe }: { classe: Classe }) {
  const { linhas } = await getLista(classe);
  const c = CLASSES[classe];
  const t = TEXTOS[classe];
  return (
    <CascaInvestimentos chapeu="Investimentos" titulo={t.titulo} destaque={t.destaque} texto={t.texto}
      atual={`/investimentos/${classe}`}>
      <section className="mt-10" aria-label={c.titulo}>
        {linhas.length ? (
          <TabelaAtivos ativos={linhas} moeda={c.moeda} grupoRotulo={c.grupoRotulo} />
        ) : (
          <p className="cartao-cp p-6 text-sm text-muted-foreground">
            As cotações não carregaram agora. Tente de novo em alguns minutos.
          </p>
        )}
      </section>
    </CascaInvestimentos>
  );
}
