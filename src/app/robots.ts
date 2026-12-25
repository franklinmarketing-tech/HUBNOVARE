import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** As ferramentas são públicas; área logada e login ficam fora do índice. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // /api/og É EXCEÇÃO (25/12/2026): são as imagens da prévia do link.
      // X (Twitter) e LinkedIn obedecem o robots.txt — com /api fechado, a
      // prévia saía sem imagem lá. A regra mais longa vence, então
      // "Allow: /api/og" ganha de "Disallow: /api" só nesse caminho.
      allow: ["/", "/api/og"],
      // Área logada, administração e dados de gente não entram em busca.
      // /finplan/testar cria conta e entra sozinho, sem passar pela
      // assinatura — é só para teste interno, não pode ser indexado nem
      // achado por quem não tem o endereço de cor.
      //
      // /api entrou junto: são rotas que respondem JSON, não páginas. Não
      // rendem resultado de busca e só gastam orçamento de rastreio.
      disallow: [
        "/hub",
        "/login",
        "/perfil",
        "/admin",
        "/api",
        "/finplan/testar",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
