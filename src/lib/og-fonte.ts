/**
 * A fonte das capas (Plus Jakarta Sans, a mesma de `scripts/gerar-capas.mjs`) para
 * os cartões desenhados na hora por `next/og`.
 *
 * Sem isto o cartão usa a fonte padrão do gerador, que só tem peso normal: o título
 * "800" saía fino ao lado das capas grandes. Baixa só as letras usadas (`text=`),
 * então são poucos KB. Se o Google Fonts falhar, devolve lista vazia e o cartão sai
 * com a fonte padrão em vez de quebrar.
 */
type Fonte = { name: string; data: ArrayBuffer; weight: 500 | 800; style: "normal" };

async function umPeso(peso: 500 | 800, texto: string): Promise<Fonte | null> {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@${peso}&text=${encodeURIComponent(texto)}`,
        { signal: AbortSignal.timeout(3000) },
      )
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!r.ok) return null;
    return { name: "Jakarta", data: await r.arrayBuffer(), weight: peso, style: "normal" };
  } catch {
    return null;
  }
}

/** `forte` = textos em 800 (título, selo, código); `normal` = o resto, em 500. */
export async function fontesDoCartao(forte: string, normal: string): Promise<Fonte[]> {
  const unicos = (t: string) => [...new Set(t)].join("");
  const r = await Promise.all([umPeso(800, unicos(forte)), umPeso(500, unicos(normal))]);
  return r.filter((f): f is Fonte => f !== null);
}
