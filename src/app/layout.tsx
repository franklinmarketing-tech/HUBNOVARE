import type { Metadata, Viewport } from "next";
import { capa } from "@/lib/compartilhar";
import { DM_Sans } from "next/font/google";
import { LuzDoCursor } from "@/components/LuzDoCursor";
import { InclinaAoCursor } from "@/components/InclinaAoCursor";
import { FitaProgresso } from "@/components/FitaProgresso";
import { BarraNavegando } from "@/components/BarraNavegando";
import { BannerConsentimento } from "@/components/BannerConsentimento";
import { SCRIPT_CONSENTIU } from "@/lib/consentimento";
import { BotaoMensagem } from "@/components/BotaoMensagem";
import { ClarityAnonimo } from "@/components/ClarityAnonimo";
import { RastroDeUso } from "@/components/RastroDeUso";
import { ConviteDeSaida } from "@/components/ConviteDeSaida";
import { PopupBlack } from "@/components/PopupBlack";
import { GuardarOrigem } from "@/components/GuardarOrigem";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

/**
 * DM Sans, uma família só, corpo e display.
 *
 * O Hub vinha de Inter (corpo) + Sora (display) — Sora herdada do Nord
 * Liberta, uma referência de UX que não é da casa. Só que o site oficial da
 * Novare (diagnostico.novareapp.com.br) usa DM Sans em tudo e NÃO tem fonte
 * de display separada. Quem saía do site e entrava no Hub trocava de
 * tipografia duas vezes; agora nenhuma.
 *
 * Manter Sora só no display era defensável — os 436 `font-display` do Hub
 * foram ajustados a olho com o tracking dela. Mas isso preservaria
 * justamente a fonte que não é da marca no lugar mais visível da página: o
 * título. Fidelidade ganha, e o custo se paga em duas linhas de ajuste de
 * tracking no `globals.css`.
 *
 * Sem `weight`: é fonte variável (wght 100–1000), então o eixo inteiro vem
 * num arquivo só — o que importa porque o Hub usa de 400 a 800, e uma lista
 * fixa de pesos arredondaria os 100 `font-extrabold` para 700. Itálico fica
 * de fora de propósito: seriam dois arquivos para zero ocorrência no código.
 */
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

/* Vem de `lib/site`: era aqui que o fallback caía em localhost enquanto
   robots e sitemap caíam no domínio da Vercel. Um lugar só agora. */
const siteUrl = SITE_URL;

/**
 * ⚠️ A BARRA DE STATUS E A ÁREA SEGURA DO APP INSTALADO — 14/09/2026.
 *
 * `viewport` é export próprio no App Router (não vai dentro de `metadata`, e
 * o Next avisa no build se alguém tentar). Três coisas aqui:
 *
 *   • `themeColor` pinta a barra de status do Android quando o app está
 *     instalado. Sem ela a barra fica branca sobre o navy da página, e o app
 *     parece uma aba de navegador em vez de app.
 *   • `viewportFit: "cover"` faz o conteúdo ir até a borda em telas com
 *     entalhe — e é o que habilita as variáveis `env(safe-area-inset-*)`, sem
 *     as quais a barra de polegar do FINCASH ficaria embaixo do risco do
 *     iPhone.
 *   • ⚠️ `maximumScale` e `userScalable` NÃO são declarados de propósito.
 *     Travar o zoom é o atalho clássico para "parecer app nativo" e quebra a
 *     acessibilidade de quem precisa aumentar o texto.
 */
export const viewport: Viewport = {
  themeColor: "#0a3346",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // 15/11/2026: com o teclado do celular aberto, a página ENCOLHE (em vez de o teclado cobrir os
  // botões de "Salvar" das janelas do NovareCash). Android/Chrome; o iOS ignora sem efeito colateral.
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  /* ⚠️ O NOME QUE O iOS MOSTRA NO ATALHO sai daqui, não do manifesto — o
     Safari ignora o `short_name` do manifest. Sem `appleWebApp.title` o
     iPhone usa o `<title>` da página, que é longo e sai cortado embaixo do
     ícone. */
  appleWebApp: {
    capable: true,
    title: "Novare",
    statusBarStyle: "default",
  },
  title: {
    // 25/12/2026: o sufixo virou "· Novare". Com "· Novare Workspace", 914
    // das 1.102 páginas passavam do tamanho que o Google mostra e saíam
    // cortadas no resultado; e a prévia do link já dizia "· Novare". O nome
    // "Novare Workspace" continua no manifest e no `alternateName` da marca.
    default: "Novare · Consultoria de Investimentos e Ferramentas Financeiras",
    template: "%s · Novare",
  },
  description:
    "O ponto de entrada da Novare: todos os seus planos, simuladores e ferramentas em um lugar só.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "Novare Hub",
    // O texto embaixo da capa no WhatsApp conversa com a capa (25/12/2026).
    title: "Novare · Seu dinheiro, num lugar só",
    description:
      "IA que lê o seu extrato, controle de gastos grátis, o mercado ao vivo e calculadoras com as tabelas oficiais. Tudo grátis e sem cadastro.",
    // O preview que aparece ao colar o link no WhatsApp. Gerado por
    // `node scripts/gerar-capas.mjs home` (25/12/2026). Trocar o `?v=` ao
    // gerar de novo: o WhatsApp guarda a imagem pelo endereço.
    images: [
      {
        url: capa("home"),
        width: 1200,
        height: 630,
        alt: "Novare: seu dinheiro, num lugar só",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Novare · Seu dinheiro, num lugar só",
    description:
      "IA que lê o seu extrato, controle de gastos grátis, o mercado ao vivo e calculadoras. Grátis e sem cadastro.",
    images: [capa("home")],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    /* suppressHydrationWarning só no <html>: o script do <head> põe `data-consentiu`
       nele antes de o React chegar (é de propósito — ver BannerConsentimento). */
    <html lang="pt-BR" className={dmSans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_CONSENTIU }} />
      </head>
      <body>
        {children}
        <LuzDoCursor />
        <InclinaAoCursor />
        <FitaProgresso />
        {/* Retorno do clique enquanto a página nova chega (no lugar do
            antigo app/loading.tsx — ver a nota no componente). */}
        <BarraNavegando />
        <BannerConsentimento />
        {/* "Fale com a gente" na lateral, em toda página pública (21/10/2026). */}
        <BotaoMensagem />
        {/* Mapa de cliques anônimo, só depois do aceite dos cookies (25/10/2026). */}
        <ClarityAnonimo />
        {/* Mede o uso a partir da rota — ver a nota longa no componente.
            Fica aqui para que tela nova seja medida sozinha, sem ninguem
            precisar lembrar de instrumentar. */}
        <RastroDeUso />
        {/* De onde a pessoa veio (UTMs + domínio do referrer), para ir junto
            do lead — só depois do aceite dos cookies (05/11/2026). */}
        <GuardarOrigem />
        <ConviteDeSaida />
        {/* A Black Novare (03/11/2026): some sozinho fora da campanha. */}
        <PopupBlack />
      </body>
    </html>
  );
}
