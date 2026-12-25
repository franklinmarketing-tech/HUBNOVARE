import type { Metadata } from "next";

/**
 * A PRÉVIA DO LINK (o cartão que aparece ao colar o link no WhatsApp).
 *
 * ⚠️ No Next o `openGraph` do layout raiz vale para toda página que NÃO declara
 * o seu — e ele não é mesclado com o `title` da página. Até 18/12/2026 umas 20
 * páginas públicas (Investimentos, cada ativo, Indicadores, Íris...) iam para o
 * WhatsApp com o título e a imagem da home. Toda página pública declara a sua
 * prévia por aqui.
 *
 * Sem `imagem`, o cartão é desenhado na hora por `/api/og` com o título da página.
 */
export function compartilhar({
  titulo,
  descricao,
  rota,
  chapeu,
  sub,
  imagem,
  selo = true,
}: {
  /** Título curto do cartão e da prévia (sem "· Novare"). */
  titulo: string;
  /** O texto que aparece embaixo do título na prévia. */
  descricao: string;
  rota: string;
  /** A etiqueta acima do título no cartão (ex.: "Investimentos"). */
  chapeu?: string;
  /** A linha de apoio no cartão; sem ela, vai a 1ª frase da descrição. */
  sub?: string;
  /** Imagem pronta (caminho ou URL, ex.: `capa("iris")`); sem ela, o cartão é gerado. */
  imagem?: string;
  /** `false` tira o selo "Grátis · sem cadastro" do cartão (Privacidade, Termos...). */
  selo?: boolean;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const img = imagem ?? urlCartao({ titulo, sub: sub ?? primeiraFrase(descricao), chapeu, selo });
  const imagens = [{ url: img, width: 1200, height: 630, alt: titulo }];
  return {
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: "Novare Hub",
      url: rota,
      title: `${titulo} · Novare`,
      description: descricao,
      images: imagens,
    },
    twitter: {
      card: "summary_large_image",
      title: `${titulo} · Novare`,
      description: descricao,
      images: [img],
    },
  };
}

/**
 * Versão das imagens de prévia. O WhatsApp guarda a imagem PELO ENDEREÇO: ao
 * redesenhar capas ou cartões, suba este número e todo link passa a buscar a nova.
 */
export const VERSAO_PREVIA = "2512";

/** A capa pronta de uma página, gerada por `scripts/gerar-capas.mjs` em `public/og/`. */
export function capa(nome: string) {
  return `/og/${nome}.jpg?v=${VERSAO_PREVIA}`;
}

export function urlCartao({ titulo, sub, chapeu, selo = true }: { titulo: string; sub?: string; chapeu?: string; selo?: boolean }) {
  const p = new URLSearchParams({ t: titulo });
  if (sub) p.set("s", sub);
  if (chapeu) p.set("c", chapeu);
  if (!selo) p.set("g", "0");
  p.set("v", VERSAO_PREVIA);
  return `/api/og?${p.toString()}`;
}

function primeiraFrase(texto: string) {
  const f = texto.split(/(?<=[.!?:])\s/)[0] ?? texto;
  return f.length > 110 ? `${f.slice(0, 107).trimEnd()}…` : f;
}
