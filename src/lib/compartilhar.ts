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
  /** Imagem pronta (caminho ou URL); sem ela, o cartão é gerado. */
  imagem?: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const img = imagem ?? urlCartao({ titulo, sub: sub ?? primeiraFrase(descricao), chapeu });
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

export function urlCartao({ titulo, sub, chapeu }: { titulo: string; sub?: string; chapeu?: string }) {
  const p = new URLSearchParams({ t: titulo });
  if (sub) p.set("s", sub);
  if (chapeu) p.set("c", chapeu);
  return `/api/og?${p.toString()}`;
}

function primeiraFrase(texto: string) {
  const f = texto.split(/(?<=[.!?:])\s/)[0] ?? texto;
  return f.length > 110 ? `${f.slice(0, 107).trimEnd()}…` : f;
}
