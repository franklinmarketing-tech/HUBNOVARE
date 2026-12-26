"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Copiar uma mensagem pronta do WhatsApp (aba Links do painel).
 * Irmão do `CopiarLink` das Iscas: o mesmo aviso quando o navegador recusa,
 * porque falhar calado deixaria alguém colando a mensagem anterior.
 */
export function CopiarTexto({ texto, rotulo }: { texto: string; rotulo: string }) {
  const [estado, setEstado] = useState<"parado" | "copiado" | "falhou">("parado");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setEstado("copiado");
      setTimeout(() => setEstado("parado"), 2200);
    } catch {
      setEstado("falhou");
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      aria-label={`Copiar a mensagem: ${rotulo}`}
      className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
        estado === "copiado"
          ? "border-success/40 bg-success/10 text-success"
          : estado === "falhou"
            ? "border-destructive/40 bg-destructive/8 text-destructive"
            : "border-primary/20 bg-primary text-white hover:bg-primary/90"
      }`}
    >
      {estado === "copiado" ? (
        <>
          <Check className="h-4 w-4" strokeWidth={2.4} /> Copiada
        </>
      ) : estado === "falhou" ? (
        <>Abra e copie à mão</>
      ) : (
        <>
          <Copy className="h-4 w-4" strokeWidth={2} /> Copiar mensagem
        </>
      )}
    </button>
  );
}
