/**
 * O BOLETIM FOCUS, DIRETO DO BANCO CENTRAL (25/12/2026).
 *
 * Antes a matéria do Focus era atualizada à mão toda vez que alguém lembrava.
 * Agora os números saem da API de Expectativas do BC (Olinda, grátis, sem
 * chave) e se renovam sozinhos a cada 6 horas.
 *
 * COMO O BOLETIM É MONTADO: o BC publica a mediana de cada dia de coleta. O
 * boletim de segunda-feira usa a coleta da sexta anterior — por isso aqui a
 * data de referência é a SEXTA mais recente da série, e a comparação é com a
 * sexta da semana anterior (o "era X" do boletim). Sem sexta na janela (a API
 * mudou?), cai na coleta mais recente.
 *
 * Falhou? `getFocus()` devolve `null` e quem mostra some sem deixar buraco.
 */

const API = "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais";

export type ChaveFocus = "ipca" | "selic" | "pib" | "cambio";

/** Nome na API → nome na casa. A ordem é a das linhas da tabela. */
const INDICADORES: { chave: ChaveFocus; api: string; nome: string; nomeCurto: string }[] = [
  { chave: "ipca", api: "IPCA", nome: "Inflação (IPCA)", nomeCurto: "IPCA" },
  { chave: "selic", api: "Selic", nome: "Selic no fim do ano", nomeCurto: "Selic" },
  { chave: "pib", api: "PIB Total", nome: "Crescimento (PIB)", nomeCurto: "PIB" },
  { chave: "cambio", api: "Câmbio", nome: "Dólar no fim do ano", nomeCurto: "Dólar" },
];

export type ValorFocus = { mediana: number; semanaAntes: number | null };

export type Focus = {
  /** Dia da coleta usada (AAAA-MM-DD), a sexta-feira do boletim. */
  data: string;
  /** Até três anos, a partir do ano da coleta. */
  anos: number[];
  linhas: {
    chave: ChaveFocus;
    nome: string;
    nomeCurto: string;
    /** Por ano; ausente quando o BC já não pergunta (ex.: Selic do ano depois do último Copom). */
    valores: Partial<Record<number, ValorFocus>>;
  }[];
};

type Registro = { Indicador: string; Data: string; DataReferencia: string; Mediana: number };

const sexta = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay() === 5;

export async function getFocus(): Promise<Focus | null> {
  const desde = new Date(Date.now() - 40 * 86_400_000).toISOString().slice(0, 10);
  const filtro =
    "(" +
    INDICADORES.map((i) => `Indicador eq '${i.api}'`).join(" or ") +
    `) and baseCalculo eq 0 and Data ge '${desde}'`;
  const url =
    `${API}?$format=json&$top=5000&$orderby=Data%20desc` +
    `&$select=Indicador,Data,DataReferencia,Mediana&$filter=${encodeURIComponent(filtro)}`;

  try {
    const r = await fetch(url, {
      next: { revalidate: 60 * 60 * 6 },
      signal: AbortSignal.timeout(8000),
      headers: { accept: "application/json" },
    });
    if (!r.ok) return null;
    const dados = ((await r.json()) as { value?: Registro[] }).value ?? [];
    if (!dados.length) return null;

    const datas = [...new Set(dados.map((d) => d.Data))].sort().reverse();
    const data = datas.find(sexta) ?? datas[0];
    const umaSemanaAntes = new Date(Date.parse(`${data}T12:00:00Z`) - 7 * 86_400_000).toISOString().slice(0, 10);
    const anterior = datas.find((d) => d <= umaSemanaAntes) ?? null;

    const ano = Number(data.slice(0, 4));
    const anos = [ano, ano + 1, ano + 2];
    const valor = (api: string, dia: string | null, ref: number) =>
      dia ? dados.find((d) => d.Indicador === api && d.Data === dia && Number(d.DataReferencia) === ref)?.Mediana ?? null : null;

    const linhas = INDICADORES.map((i) => {
      const valores: Partial<Record<number, ValorFocus>> = {};
      for (const a of anos) {
        const mediana = valor(i.api, data, a);
        if (mediana === null) continue;
        valores[a] = { mediana, semanaAntes: valor(i.api, anterior, a) };
      }
      return { chave: i.chave, nome: i.nome, nomeCurto: i.nomeCurto, valores };
    });

    // Sem nenhum número, não é boletim: melhor não mostrar.
    if (!linhas.some((l) => Object.keys(l.valores).length)) return null;
    return { data, anos, linhas };
  } catch {
    return null;
  }
}

/** "5,20%" / "R$ 5,68" — como o boletim escreve. */
export function formatarFocus(chave: ChaveFocus, v: number): string {
  return chave === "cambio"
    ? `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

/** "18 de dezembro de 2026", no fuso de Brasília. */
export function dataFocusPorExtenso(iso: string): string {
  return new Date(`${iso}T12:00:00-03:00`).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}
