import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { dataFocusPorExtenso, formatarFocus, getFocus, type ChaveFocus, type ValorFocus } from "@/lib/focus";

/**
 * O QUADRO DO FOCUS, SEMPRE DO BOLETIM MAIS RECENTE (25/12/2026).
 *
 * Server component: os números chegam prontos de `getFocus()` (API do BC,
 * renovada a cada 6 h). Vai na matéria do Focus (bloco `{ tipo: "focus" }`)
 * e em /indicadores. Se a API falhar, não aparece nada — a página segue.
 *
 * A seta compara com a semana anterior, como o boletim faz ("era X"). As
 * cores são NEUTRAS de propósito: inflação ou dólar subindo não é "lucro"
 * nem "prejuízo" de ninguém, é só a aposta do mercado mudando.
 */
export async function FocusAoVivo({ titulo = true }: { titulo?: boolean }) {
  const focus = await getFocus();
  if (!focus) return null;
  const faltaAlgum = focus.linhas.some((l) => focus.anos.some((a) => !l.valores[a]));

  return (
    <figure className="cartao-cp overflow-hidden">
      {titulo && (
        <figcaption className="border-b border-border px-5 py-4 sm:px-6">
          <p className="chapeu chapeu-ciano">Boletim Focus · Banco Central</p>
          <p className="titulo-cp mt-1 text-xl">O que o mercado espera</p>
        </figcaption>
      )}
      <div className="-mx-px overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-[0.08em] text-muted-foreground">
              <th scope="col" className="px-5 py-3 font-semibold sm:px-6">
                <span className="sr-only">Indicador</span>
              </th>
              {focus.anos.map((a) => (
                <th key={a} scope="col" className="px-3 py-3 text-right font-semibold tabular-nums">
                  {a}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {focus.linhas.map((l) => (
              <tr key={l.chave} className="border-t border-border/70">
                <th scope="row" className="px-5 py-3 text-left font-semibold text-foreground sm:px-6">
                  {l.nome}
                </th>
                {focus.anos.map((a) => (
                  <td key={a} className="px-3 py-3 text-right align-top">
                    <Celula chave={l.chave} v={l.valores[a]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-border px-5 py-3 text-xs leading-relaxed text-muted-foreground sm:px-6">
        Mediana das projeções coletadas pelo Banco Central até {dataFocusPorExtenso(focus.data)}, comparada com a semana
        anterior. Atualiza sozinho a cada boletim.
        {faltaAlgum && " Traço: o Banco Central já não pergunta (ex.: a Selic do ano depois do último Copom)."}
      </p>
    </figure>
  );
}

function Celula({ chave, v }: { chave: ChaveFocus; v?: ValorFocus }) {
  if (!v) return <span className="text-muted-foreground">—</span>;
  const agora = Math.round(v.mediana * 100);
  const antes = v.semanaAntes === null ? null : Math.round(v.semanaAntes * 100);
  const Icone = antes === null || antes === agora ? Minus : agora > antes ? ArrowUp : ArrowDown;
  const comparacao =
    antes === null ? null : antes === agora ? "estável" : `era ${formatarFocus(chave, v.semanaAntes as number)}`;
  return (
    <span className="inline-flex flex-col items-end">
      <span className="font-semibold tabular-nums text-foreground">{formatarFocus(chave, v.mediana)}</span>
      {comparacao && (
        <span className="mt-0.5 inline-flex items-center gap-1 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
          <Icone className="h-3 w-3" aria-hidden />
          {comparacao}
        </span>
      )}
    </span>
  );
}
