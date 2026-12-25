"use client";

import { useEffect, useRef, useState } from "react";
import { useCaminhoAtual } from "@/lib/caminho";

/**
 * TOCOU NUM LINK, A BARRA ANDA (25/12/2026).
 *
 * Substitui o `app/loading.tsx` da raiz. Ele existia para o clique não ficar
 * "parado" em conexão lenta, mas cobrava caro: toda página saía primeiro com
 * "Carregando…" e o conteúdo escondido, revelado só por script. Por causa
 * dele, (1) a home sem JavaScript era só "Carregando…", (2) o maior bloco da
 * home demorava mais para aparecer no celular, e (3) página que não existe
 * (ex.: /investimentos/ativo/ZZZZ9) respondia 200 em vez de 404, porque a
 * resposta já tinha começado antes de a página descobrir que não existia.
 *
 * Agora o retorno do clique é esta barra fina no alto — o mesmo jeito do
 * `IndicadorCarregando` do NovareCash. Só aparece se a página nova demorar
 * mais que um instante (as já pré-carregadas abrem sem piscar nada) e some
 * sozinha em 15 s se nada mudar (link para fora, download etc.).
 */
export function BarraNavegando() {
  const caminho = useCaminhoAtual();
  const [indo, setIndo] = useState(false);
  const espera = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // A página nova chegou: some (e cancela a espera, se ela chegou antes dos 120 ms).
  useEffect(() => {
    clearTimeout(espera.current);
    setIndo(false);
  }, [caminho]);

  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      // Mesma página (âncora ou só o filtro do "?"): não há página nova para esperar.
      if (url.pathname === location.pathname) return;
      clearTimeout(espera.current);
      espera.current = setTimeout(() => setIndo(true), 120);
    };
    const cancelar = () => clearTimeout(espera.current);
    document.addEventListener("click", aoClicar, true);
    window.addEventListener("popstate", cancelar);
    return () => {
      clearTimeout(espera.current);
      document.removeEventListener("click", aoClicar, true);
      window.removeEventListener("popstate", cancelar);
    };
  }, []);

  useEffect(() => {
    if (!indo) return;
    const t = setTimeout(() => setIndo(false), 15_000);
    return () => clearTimeout(t);
  }, [indo]);

  if (!indo) return null;
  return (
    <div role="status" aria-label="Carregando a página" className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px] overflow-hidden">
      <span className="barra-navegando block h-full w-1/3 rounded-full bg-accent" />
    </div>
  );
}
