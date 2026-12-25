"use client";

import { usePathname } from "next/navigation";

/**
 * O ENDEREÇO DA PÁGINA, COM A RAIZ SEMPRE "/" (25/12/2026).
 *
 * Quando o Next 15 REGERA a home no servidor (ISR, `revalidate` da page.tsx),
 * o `usePathname()` devolve "/index" em vez de "/" — o próprio HTML no ar
 * trazia `"c":["","index"]`. O navegador lê "/", então o "Início" do menu saía
 * apagado no servidor e aceso no cliente: o React acusava a diferença
 * (erro #418), jogava fora a página pronta e montava tudo de novo. Era a maior
 * causa da home lenta no celular (6 s até aparecer, 3,9 s travada).
 *
 * Todo componente compartilhado lê o endereço por aqui, nunca direto do
 * `next/navigation`.
 */
export function useCaminhoAtual(): string {
  const caminho = usePathname() ?? "/";
  return caminho === "/index" ? "/" : caminho;
}
