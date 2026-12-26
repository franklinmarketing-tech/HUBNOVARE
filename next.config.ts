import type { NextConfig } from "next";
import { EBOOKS, rotaDoPdf } from "./src/lib/ebooks";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: __dirname,

  /**
   * Permite rodar o servidor de desenvolvimento sem destruir o build de
   * produção. Os dois usam `.next` por padrão: subir o dev enquanto o
   * `npm start` roda reescreve os artefatos e o servidor de produção passa
   * a devolver 400 em todos os chunks — parece bug do site e não é.
   *
   *   NEXT_DIST_DIR=.next-dev npm run dev
   */
  distDir: process.env.NEXT_DIST_DIR || ".next",

  /**
   * ⚠️ IMAGENS: MENOS TRABALHO DE SERVIDOR (21/11/2026).
   *
   * A otimização de imagem da Vercel é cobrada à parte, e cada "encolher
   * esta imagem para este tamanho" conta. Com o padrão do Next a cópia
   * otimizada valia só 60 segundos — a mesma imagem era refeita o dia todo.
   *
   *   • `minimumCacheTTL` de 7 dias: cada tamanho é feito uma vez por semana.
   *     ⚠️ TROCOU UMA IMAGEM? TROQUE O NOME DO ARQUIVO (ou ponha `?v=2` no
   *     src): com o mesmo nome, a versão antiga pode aparecer por até 7 dias.
   *   • `deviceSizes` sem 750, 2048 e 3840: três tamanhos a menos por foto,
   *     sem perda visível (tela 4K recebe a de 1920).
   *
   * NÃO é `unoptimized`: os ícones 3D em PNG têm 400–650 KB e o celular
   * passaria a baixar o arquivo inteiro para desenhar 48px.
   */
  images: {
    minimumCacheTTL: 60 * 60 * 24 * 7,
    deviceSizes: [640, 828, 1080, 1200, 1920],
  },

  /**
   * O App Novare Planejamento Financeiro passou a ser construído aqui dentro,
   * em `/finplan`. Antes o Workspace apenas reescrevia `/vidaplan` para o
   * SPA publicado pelo Lovable — junto com `/assets/*`, `/icons/*` e
   * `/~flock.js`, que o SPA referenciava a partir da raiz.
   *
   * Esses rewrites saíram: `/assets` e `/icons` deixaram de ser rotas
   * reservadas e voltaram a ser do Next. Os endereços antigos continuam
   * funcionando como redirect permanente, para link salvo, e-mail antigo e
   * resultado de busca não caírem em 404.
   */
  async redirects() {
    return [
      /* ── O PRODUTO GANHOU NOME PRÓPRIO: FINPLAN (13/09/2026) ────────────
         A rota `/planejamento` foi renomeada para `/finplan`, e estes dois
         redirects são o que torna a renomeação segura. Sem eles quebram, de
         uma vez: os links dos e-mails já enviados (`lib/email.ts` mandava
         para `/planejamento/app`), o que o Google já indexou (a rota estava
         no sitemap desde sempre) e qualquer marcador salvo por cliente.

         ⚠️ SÃO DOIS, E O SEGUNDO NÃO COBRE O PRIMEIRO: `:caminho*` casa o que
         vem DEPOIS da barra, então `/planejamento` puro passaria batido e
         cairia em 404 — que é justamente o endereço mais divulgado.

         ⚠️ O CURINGA PRESERVA O CAMINHO INTEIRO, de propósito. Mandar tudo
         para a raiz do produto (o que os redirects do `/vidaplan` fazem logo
         abaixo, porque lá o SPA antigo não tinha rota equivalente) jogaria
         quem clicou em "abrir meu mês" na porta da frente. Aqui existe rota
         equivalente para cada uma: `/planejamento/app/mes` → `/finplan/app/mes`. */
      { source: "/planejamento", destination: "/finplan", permanent: true },
      {
        source: "/planejamento/:caminho*",
        destination: "/finplan/:caminho*",
        permanent: true,
      },

      { source: "/vidaplan", destination: "/finplan", permanent: true },
      { source: "/vidaplan/:caminho*", destination: "/finplan", permanent: true },
      { source: "/vida-plan", destination: "/finplan", permanent: true },

      /* ── O FINPLAN SAIU DE CENA EM 18/10/2026 ───────────────────────────
         Decisão do dono: a casa passou a ter um app só, o FINCASH.

         ⚠️ `permanent: false` (307), e isto não é descuido. Um 301 fica
         gravado no navegador de quem visitou e no índice do Google, e
         desfazê-lo depois exige esperar cada cache expirar — o que
         transformaria uma decisão de produto em dívida técnica. O código do
         FINPLAN e os dados dos clientes continuam inteiros; se ele voltar,
         é só apagar estas duas linhas.

         ⚠️ OS REDIRECTS DE `/planejamento` E `/vidaplan` ACIMA CONTINUAM
         apontando para cá e passam a encadear até o FINCASH. Mantê-los
         assim é de propósito: no dia em que o FINPLAN voltar, eles voltam a
         funcionar sozinhos, sem ninguém precisar lembrar deles. */
      { source: "/finplan", destination: "/fincash", permanent: false },
      { source: "/finplan/:caminho*", destination: "/fincash", permanent: false },

      /* ── A LISTA DE ESPERA DA ASSINATURA SAIU EM 18/10/2026 ─────────────
         `/assinar/em-breve` mostrava os dois planos, o preço e a garantia
         para quem clicasse em assinar antes de a oferta da Hotmart existir.
         Não existe mais oferta nenhuma, então a página virou uma vitrine de
         preço sem produto — e continuava pública e indexável, porque rota
         sem link ainda responde.

         O redirect fica porque o endereço já foi publicado: quem tiver o
         link salvo, ou chegar por um resultado de busca antigo, cai na
         página que explica que é de graça, em vez de num 404. */
      { source: "/assinar/em-breve", destination: "/fincash", permanent: false },
      /* ── A /assinar VIRA O FINCASH EM 20/10/2026 ────────────────────────
         Pedido do dono: "não existe essa de assinar". Tudo é gratuito, e a
         página ainda se vendia como "Assine o FINCASH" (com a frase
         "empurrar produto"). O endereço já foi divulgado, então ele continua
         respondendo — só que leva à página do app gratuito.
         ⚠️ 307, não 301, pelo mesmo motivo do FINPLAN acima: o código da
         página continua em app/assinar; se um dia voltar, é apagar esta linha. */
      { source: "/assinar", destination: "/fincash", permanent: false },
      // A página existia só para descrever uma ideia sem preço e mandar a
      // pessoa falar com a Novare — e o próprio botão dela já apontava
      // para /consultoria. Cortamos o meio de campo.
      { source: "/acompanhamento", destination: "/consultoria", permanent: true },
      /* O endereço antigo do Diagnóstico. Enquanto `/consultoria/[slug]`
         aceitava qualquer slug, ele respondia 200 servindo a página de
         erro — então pode haver link e resultado de busca apontando para
         cá. Agora vai para a página certa em vez de virar 404. */
      {
        source: "/consultoria/diagnostico-gratuito",
        // /consultoria/diagnostico não existe (404): o diagnóstico gratuito é o Exame.
        destination: "/exame-saude-financeira",
        permanent: true,
      },

      /* ── AS TRÊS FERRAMENTAS APOSENTADAS EM 13/09/2026 ──────────────────
         Elas estavam no ar sem estar no catálogo nem no sitemap, e saíram
         por decisão do dono depois da auditoria das 41 rotas órfãs. O
         redirect existe porque endereço já publicado não deixa de existir
         quando o arquivo some: quem tiver o link salvo, ou quem chegar por
         um print antigo, cai na ferramenta equivalente em vez de num 404.

         ⚠️ `/ferramentas/open-finance` É O CASO SÉRIO, e o destino não é
         acidental. A página prometia "conexão automática pelo Open Finance"
         e atribuía à Íris um recurso que ela não tem — enquanto a landing do
         FINCASH vende NÃO ter Open Finance como escolha, e `api/iris/route.ts`
         diz por extenso que o extrato é colado pela pessoa. Ela ia para o
         FINCASH porque é lá que a promessa verdadeira está escrita. */
      {
        source: "/ferramentas/open-finance",
        destination: "/fincash",
        permanent: true,
      },
      /* Sobrepunha o Inventário Digital, que faz o mesmo e ainda alimenta o
         Dashboard Patrimonial. */
      {
        source: "/ferramentas/documentos",
        destination: "/ferramentas/inventario",
        permanent: true,
      },
      /* Repetia as contas do Raio-X de Previdência, que o catálogo já vende. */
      {
        source: "/ferramentas/previdencia",
        destination: "/ferramentas/raio-x-previdencia",
        permanent: true,
      },

      /* ── AS 32 FERRAMENTAS APOSENTADAS EM 13/09/2026 ────────────────────
         A auditoria das 41 rotas órfãs (existiam no ar, fora do catálogo e
         fora do sitemap) terminou com decisão do dono: limpar o Workspace.
         Saíram as que duplicavam o FINCASH, o FINPLAN ou a Íris, e as que
         repetiam uma conta que outra ferramenta já fazia melhor.

         ⚠️ CADA UMA GANHA DESTINO PENSADO, e nenhuma cai em /aplicativos por
         preguiça: quem salvou "a calculadora de cartões" quer o lugar onde
         cartões são resolvidos hoje, que é o FINCASH. Mandar tudo para o
         catálogo transformaria 32 links salvos em 32 buscas manuais.

         ⚠️ QUATRO NÃO SAÍRAM, e a trava do script foi quem impediu:
         `patrimonio`, `patrimonio-imobiliario`, `inventario` e `seguros`
         gravam as chaves que o Dashboard Patrimonial, a Central e o FINPLAN
         (`planejamento/app/meus-dados`, `montarPlano.ts`) LEEM. Apagá-las
         deixaria produto pago mostrando zero. `rebalanceador` ficou pelo
         mesmo motivo. */
      ...Object.entries({
        // Duplicavam módulos do FINCASH: cartões, metas, fluxo do mês.
        cartoes: "/fincash",
        metas: "/fincash",
        "fluxo-pessoal": "/fincash",
        "fluxo-familiar": "/fincash",
        // Era a Íris com outra casca: chamava a mesma rota de API.
        consultor: "/iris",
        // O Simulador de Financiamento já faz SAC, Price e capacidade.
        "sac-price": "/ferramentas/financiamento?tipo=casa",
        capacidade: "/ferramentas/financiamento?tipo=casa",
        "potencial-compra": "/ferramentas/financiamento?tipo=casa",
        emprestimos: "/ferramentas/financiamento?tipo=carro",
        entrada: "/ferramentas/financiamento?tipo=casa",
        "custos-compra": "/ferramentas/financiamento?tipo=casa",
        "comparador-bancos": "/ferramentas/financiamento?tipo=casa",
        "comprar-ou-alugar": "/ferramentas/financiamento?tipo=casa",
        "home-equity": "/ferramentas/financiamento?tipo=casa",
        // Contas de dívida: a Amortização e o Financiamento respondem.
        quitacao: "/ferramentas/amortizacao",
        cet: "/ferramentas/amortizacao",
        "pix-parcelado": "/ferramentas/amortizacao",
        renegociacao: "/ferramentas/amortizacao",
        portabilidade: "/ferramentas/amortizacao",
        consignado: "/ferramentas/amortizacao",
        consorcio: "/ferramentas/amortizacao",
        // Patrimônio e investimento: o Dashboard e o Raio-X ficaram.
        aportes: "/ferramentas/juros-compostos",
        dividendos: "/ferramentas/patrimonio", // o dashboard-patrimonial não existe mais
        radar: "/ferramentas/reserva",
        "rentabilidade-aluguel": "/ferramentas/patrimonio-imobiliario",
        valorizacao: "/ferramentas/patrimonio-imobiliario",
        sucessorio: "/ferramentas/inventario",
        // Trabalho e impostos: o que ficou no catálogo.
        ir: "/ferramentas/salario-liquido",
        fgts: "/ferramentas/rescisao",
        tributario: "/ferramentas/raio-x-previdencia",
        // Sem equivalente direto: vão para o catálogo.
        score: "/aplicativos",
        "leitor-contratos": "/aplicativos",
      }).map(([de, para]) => ({
        source: `/ferramentas/${de}`,
        destination: para,
        permanent: true,
      })),

      /* ── O FILTRO DO NEWS GANHOU ENDEREÇO PRÓPRIO (21/11/2026) ──────────
         `/novare-news?categoria=x` obrigava o News a ser montado a cada
         visita; agora cada área é uma página pronta. O link antigo segue
         funcionando por aqui. */
      {
        source: "/novare-news",
        has: [{ type: "query", key: "categoria", value: "(?<categoria>[a-z-]+)" }],
        destination: "/novare-news/categoria/:categoria",
        permanent: true,
      },

      /* ── A PRÉVIA DA BLACK GANHOU ENDEREÇO PRÓPRIO (21/11/2026) ─────────
         `/novarecash?simular=AAAA-MM-DD` obrigava a página de venda a ser
         montada a cada visita; a prévia (só equipe) foi para
         `/novarecash/previa`. 307: é ferramenta interna, não endereço público. */
      {
        source: "/novarecash",
        has: [{ type: "query", key: "simular" }],
        destination: "/novarecash/previa",
        permanent: false,
      },

      /* ── OS PDFs DOS eBOOKS SAÍRAM DE /public (21/10/2026) ──────────────
         O link antigo (`/novare-….pdf`), que já circulou em grupo e e-mail,
         vai para a rota que confere a trava (`src/lib/ebooks.ts`). 307 e não
         301: o endereço antigo não deve ficar gravado como definitivo. */
      ...EBOOKS.map((e) => ({ source: e.href, destination: rotaDoPdf(e), permanent: false })),
    ];
  },

  /* Os PDFs dos eBooks são lidos do disco pela rota de download, com o
     caminho montado em tempo de execução — o rastreador do Next não os vê e
     eles não subiriam para a Vercel sem esta linha. */
  outputFileTracingIncludes: {
    "/ebooks/baixar/*": ["./conteudo/ebooks/*.pdf"],
    /* O PDF de links e acessos do painel (só admin) — `app/admin/links/pdf/route.ts`. */
    "/admin/links/pdf": ["./conteudo/interno/*.pdf"],
  },

  /**
   * Fora de produção, o site inteiro sai do índice.
   *
   * Toda branch e todo deploy da Vercel ganha uma URL própria e pública
   * (`novare-workspace-git-*.vercel.app`). Sem este cabeçalho, o Google
   * indexa esses endereços como se fossem o site: aparecem cópias do Hub
   * em domínios de rascunho, competindo com o domínio real pela mesma
   * página.
   *
   * `VERCEL_ENV` vale "production" só no deploy de produção — preview e
   * development caem no noindex. Localhost não é alcançável por robô, mas
   * o cabeçalho não atrapalha nada ali.
   */
  async headers() {
    /*
     * PROTEÇÕES DE TODA PÁGINA (25/12/2026). Nenhuma muda o visual:
     * - frame-ancestors: o Hub só abre dentro de uma moldura (iframe) da
     *   própria Novare. Impede que alguém o coloque dentro de um site falso
     *   e faça a pessoa clicar achando que está aqui.
     * - nosniff: o navegador não "adivinha" o tipo de um arquivo.
     * - Referrer-Policy: o endereço completo (com o que vai depois do "?")
     *   não vaza para os sites de fora que a página abre.
     * - Permissions-Policy: câmera e microfone só para o próprio Hub (foto da
     *   nota e áudio do NovareCash); localização, ninguém.
     * O HSTS a Vercel já manda sozinha.
     */
    const protecoes = [
      {
        key: "Content-Security-Policy",
        value:
          "frame-ancestors 'self' https://novareapp.com.br https://*.novareapp.com.br https://novareinvestimentos.com https://*.novareinvestimentos.com",
      },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), browsing-topics=()" },
    ];
    const producao = process.env.VERCEL_ENV === "production";
    return [
      {
        source: "/:caminho*",
        headers: producao ? protecoes : [...protecoes, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
