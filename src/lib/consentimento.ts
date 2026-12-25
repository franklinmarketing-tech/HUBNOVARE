/**
 * O aceite dos cookies (LGPD) — a chave e o script que roda antes do primeiro
 * desenho (25/12/2026). Mora fora do `BannerConsentimento` ("use client")
 * porque o layout raiz, que é do servidor, precisa do TEXTO do script: um
 * valor exportado de arquivo "use client" chega ao servidor como referência,
 * não como string.
 */
export const CHAVE_CONSENTIMENTO = "novare:consent";

/** Vai no <head> do layout raiz: marca o <html> com `data-consentiu` e o CSS esconde o banner. */
export const SCRIPT_CONSENTIU = `try{if(localStorage.getItem(${JSON.stringify(CHAVE_CONSENTIMENTO)}))document.documentElement.setAttribute("data-consentiu","")}catch(e){}`;
