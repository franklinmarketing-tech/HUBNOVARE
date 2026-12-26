import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getPerfil } from "@/lib/perfil";
import { ARQUIVO_PDF } from "@/lib/links-novare";

/**
 * /admin/links/pdf — o PDF "Links, acessos e ferramentas" (26/12/2026).
 *
 * ⚠️ NÃO MORA EM /public. O PDF tem os e-mails de login dos sócios e o
 * endereço de todos os painéis; em /public qualquer um com o link baixaria.
 * Fica em `conteudo/interno/` e só sai daqui para o papel admin. Quem não é
 * admin recebe 404, a mesma regra do layout do painel (não confirmar que
 * existe nada aqui).
 *
 * O arquivo é gerado por `node scripts/gerar-pdf-links.mjs` a partir de
 * `lib/links-novare.ts`. A linha em `outputFileTracingIncludes` (next.config)
 * é o que faz ele subir para a Vercel.
 */
export async function GET() {
  const perfil = await getPerfil();
  if (!perfil || perfil.role !== "admin") return new NextResponse("Não encontrado.", { status: 404 });

  const pdf = await readFile(path.join(process.cwd(), "conteudo", "interno", ARQUIVO_PDF));
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${ARQUIVO_PDF}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
