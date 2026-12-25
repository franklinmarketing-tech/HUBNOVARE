"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CHAVE_CONSENTIMENTO } from "@/lib/consentimento";

/**
 * Banner de consentimento LGPD.
 *
 * Discreto, fixo na base da tela. Informa o uso de cookies/armazenamento e o
 * tratamento de dados, com link para a política. O botão "Entendi" grava o
 * aceite em localStorage (chave 'novare:consent') e o banner some — não volta
 * a aparecer depois de aceito.
 *
 * 25/12/2026: O BANNER JÁ VEM NO HTML. Antes ele só aparecia depois que o
 * JavaScript carregava (~5 s num celular lento) e, sendo o maior texto da
 * tela, virava o "maior conteúdo" que o Lighthouse/Google mede (LCP de 6 s).
 * Agora ele sai pronto do servidor, e quem JÁ ACEITOU nunca o vê: o script
 * `SCRIPT_CONSENTIU` (lib/consentimento.ts) roda no <head>, antes do primeiro desenho, e marca o
 * <html> com `data-consentiu` — o CSS (`globals.css`) esconde o banner. Depois
 * de montar, o componente confere de novo e sai do DOM.
 */

export function BannerConsentimento() {
  // Começa VISÍVEL (é o que o servidor desenha); quem já aceitou está escondido pelo CSS.
  const [visivel, setVisivel] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(CHAVE_CONSENTIMENTO)) setVisivel(false);
    } catch {
      // localStorage indisponível (modo privado/bloqueado): continua mostrando.
    }
  }, []);

  function aceitar() {
    try {
      localStorage.setItem(CHAVE_CONSENTIMENTO, new Date().toISOString());
    } catch {
      // Sem armazenamento, ao menos some nesta sessão.
    }
    setVisivel(false);
  }

  if (!visivel) return null;

  return (
    /* `region`, não `dialog`.
       Um `dialog` promete comportamento modal: prende o foco e bloqueia o
       resto da página. Este banner não faz nem uma coisa nem outra — a pessoa
       continua navegando com ele na tela —, e prometer modal sem entregar
       confunde leitor de tela. Também deixava de ser possível saber, no
       código, se havia um modal DE VERDADE aberto. */
    <div
      role="region"
      aria-live="polite"
      aria-label="Aviso de privacidade e cookies"
      /* `pointer-events-none` na faixa: ela vai de ponta a ponta da tela, e
         sem isso as laterais e a margem TRANSPARENTES engoliam o clique em
         quem estivesse atrás (pego pelo testar-navegacao, 07/11/2026). Só o
         cartão recebe clique. */
      className="banner-consentimento pointer-events-none fixed inset-x-0 bottom-0 z-50 print:hidden"
    >
      <div className="pointer-events-auto mx-auto mb-3 w-[min(100%-1.5rem,42rem)]">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/95 p-4 text-foreground shadow-elevated backdrop-blur-md sm:flex-row sm:items-center sm:gap-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Usamos cookies e armazenamento no seu navegador para manter você
            conectado, lembrar preferências e operar as ferramentas, além de
            tratar dados conforme a LGPD. Saiba mais na nossa{" "}
            <Link
              href="/privacidade"
              className="font-medium text-primary underline underline-offset-2 hover:text-accent-strong transition-colors"
            >
              Política de Privacidade
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={aceitar}
            /* min-h-11 = 44px: media 38, e é o botão que toda visita toca uma vez. */
            className="min-h-11 shrink-0 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
