/**
 * AS CAPAS DE COMPARTILHAMENTO das páginas principais (o cartão que aparece ao
 * colar o link no WhatsApp). Pedido do Jefferson em 25/12/2026: "mais dinâmico
 * e futurista", "mais comercial e chamativo", "enfatizar o gratuito".
 *
 * Cada capa é uma página HTML (cenas 3D da marca + telas REAIS do Hub) fotografada
 * em 1200×630. Saem em `public/og/<nome>.jpg`, e cada página aponta para a sua
 * via `compartilhar({ imagem })`.
 *
 * ⚠️ Nada de número escrito à mão aqui (quantidade de ferramentas, de ativos):
 * contagem envelhece e a capa fica mentindo. Rodar de novo quando o Hub mudar de cara.
 *
 * Uso: node scripts/gerar-capas.mjs   (com o servidor de pé; BASE=http://localhost:3457)
 *      node scripts/gerar-capas.mjs iris fincash   (só algumas)
 */
import { chromium } from "playwright";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3000";
const PUB = new URL("../public/", import.meta.url);
const SAIDA = new URL("../public/og/", import.meta.url);
mkdirSync(SAIDA, { recursive: true });

const arquivo = (rel) => {
  const ext = rel.split(".").pop();
  const tipo = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" }[ext];
  return `data:${tipo};base64,${readFileSync(new URL(rel, PUB)).toString("base64")}`;
};
const LOGO = arquivo("marca/logo-novare-branca.png");

const navegador = await chromium.launch();

async function foto(rota, { largura = 1440, altura = 860, rolar = 0, seletor } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: largura, height: altura }, deviceScaleFactor: 1.5 });
  const p = await ctx.newPage();
  await p.goto(BASE + rota, { waitUntil: "load" });
  await p.waitForTimeout(2500);
  let img;
  if (seletor) {
    const el = p.locator(seletor).first();
    await el.scrollIntoViewIfNeeded();
    await p.waitForTimeout(1200);
    img = await el.screenshot();
  } else {
    if (rolar) { await p.evaluate((y) => window.scrollTo(0, y), rolar); await p.waitForTimeout(1200); }
    img = await p.screenshot();
  }
  await ctx.close();
  return `data:image/png;base64,${img.toString("base64")}`;
}

/* --------------------------------------------------------- a moldura comum */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#fff;background:#06101d;position:relative}
.cena{position:absolute;inset:0;background-size:cover;background-position:center}
.veu{position:absolute;inset:0;background:linear-gradient(90deg,#06101df2 0%,#06101dd9 38%,#06101d66 62%,#06101d1a 100%)}
.grade{position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:48px 48px;mask-image:linear-gradient(90deg,#000 0%,transparent 70%)}
.texto{position:absolute;left:64px;top:56px;bottom:56px;width:540px;display:flex;flex-direction:column;justify-content:space-between;z-index:5}
.logo{height:46px;width:auto;align-self:flex-start}
.chapeu{display:inline-flex;align-items:center;gap:10px;padding:8px 18px;border-radius:999px;border:1.5px solid #38bdf866;background:#38bdf814;color:#7dd3fc;font-size:17px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;align-self:flex-start}
.chapeu i{width:9px;height:9px;border-radius:50%;background:#38bdf8;box-shadow:0 0 12px #38bdf8}
h1{margin-top:20px;font-size:54px;line-height:1.02;font-weight:800;letter-spacing:-2px}
h1 em{font-style:normal;background:linear-gradient(90deg,#38bdf8,#e8703a);-webkit-background-clip:text;color:transparent}
.sub{margin-top:18px;font-size:24px;line-height:1.35;color:#ffffffb8;font-weight:500;max-width:520px}
.rodape{display:flex;align-items:center;gap:14px}
.selo{white-space:nowrap;display:inline-flex;align-items:center;gap:10px;padding:13px 24px;border-radius:14px;background:linear-gradient(90deg,#e8703a,#f59e0b);color:#1b0d03;font-size:24px;font-weight:800}
.url{font-size:21px;color:#ffffff8c;font-weight:600}
.vidro{background:linear-gradient(160deg,#ffffff1f,#ffffff08);border:1px solid #ffffff2e;border-radius:20px;backdrop-filter:blur(14px);box-shadow:0 30px 80px -20px #000c}
.brilho{position:absolute;border-radius:50%;filter:blur(80px)}
.navegador{position:absolute;border-radius:16px;overflow:hidden;border:1px solid #ffffff30;box-shadow:0 40px 100px -20px #000,0 0 0 8px #ffffff0a,0 0 80px #38bdf833;background:#0b1220}
.navegador .barra{height:28px;background:#111c2e;display:flex;align-items:center;gap:7px;padding:0 12px}
.navegador .barra b{width:10px;height:10px;border-radius:50%;background:#ffffff30;display:block}
.navegador img{display:block;width:100%}
`;

function pagina({ cena, chapeu, titulo, sub, selo = "Grátis · sem cadastro", direita = "", extraCss = "", veu = true }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}${extraCss}</style></head><body>
  ${cena ? `<div class="cena" style="background-image:url(${cena})"></div>` : ""}
  ${veu ? `<div class="veu"></div>` : ""}<div class="grade"></div>
  ${direita}
  <div class="texto">
    <img class="logo" src="${LOGO}">
    <div><div class="chapeu"><i></i>${chapeu}</div><h1>${titulo}</h1><p class="sub">${sub}</p></div>
    <div class="rodape">${selo ? `<span class="selo">${selo}</span>` : ""}<span class="url">hub.novareapp.com.br</span></div>
  </div></body></html>`;
}

/* --------------------------------------------------------------- as capas */
const CAPAS = {
  async home() {
    const tela = await foto("/");
    return pagina({
      cena: arquivo("cenas/cena-holo.webp"),
      chapeu: "Ecossistema Novare",
      titulo: "Seu dinheiro,<br><em>num lugar só.</em>",
      sub: "IA financeira, controle de gastos, investimentos ao vivo e calculadoras.",
      direita: `
        <div class="brilho" style="width:520px;height:520px;right:-80px;top:40px;background:#38bdf838"></div>
        <div class="navegador" style="width:640px;right:-70px;top:120px;transform:perspective(1400px) rotateY(-16deg) rotateX(4deg)">
          <div class="barra"><b></b><b></b><b></b></div><img src="${tela}"></div>
        <div class="vidro" style="position:absolute;right:430px;top:70px;padding:12px 18px;font-size:17px;font-weight:700;z-index:4">✦ Íris IA</div>
        <div class="vidro" style="position:absolute;right:60px;top:64px;padding:12px 18px;font-size:17px;font-weight:700;z-index:4">FINCASH grátis</div>
        <div class="vidro" style="position:absolute;right:300px;bottom:54px;padding:12px 18px;font-size:17px;font-weight:700;z-index:4">📈 Mercado ao vivo</div>`,
    });
  },

  async "meu-dia"() {
    const linha = (t, v, c) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:13px 0;border-top:1px solid #ffffff1a;font-size:18px"><span style="color:#ffffffcc">${t}</span><b style="color:${c}">${v}</b></div>`;
    return pagina({
      cena: arquivo("cenas/cena-painel-3d.webp"),
      chapeu: "Meu dia",
      titulo: "Seu dia financeiro,<br><em>em um painel.</em>",
      sub: "Saúde financeira, plano de vida, reserva e o que fazer hoje.",
      selo: "Seu painel pessoal",
      direita: `
        <div class="brilho" style="width:460px;height:460px;right:40px;top:60px;background:#38bdf830"></div>
        <div class="vidro" style="position:absolute;right:70px;top:70px;width:440px;padding:28px 30px;z-index:3">
          <div style="font-size:16px;color:#7dd3fc;font-weight:700;letter-spacing:2px">BOM DIA ☀</div>
          <div style="display:flex;align-items:center;gap:22px;margin-top:16px">
            <div style="width:108px;height:108px;border-radius:50%;background:conic-gradient(#38bdf8 0 82%,#ffffff1f 82%);display:flex;align-items:center;justify-content:center">
              <div style="width:84px;height:84px;border-radius:50%;background:#0b1626;display:flex;flex-direction:column;align-items:center;justify-content:center"><b style="font-size:32px">82</b><span style="font-size:12px;color:#ffffff99">de 100</span></div></div>
            <div><div style="font-size:22px;font-weight:800">Saúde financeira</div><div style="font-size:16px;color:#ffffffa8;margin-top:4px">Melhorou 6 pontos no mês</div></div>
          </div>
          <div style="margin-top:18px">${linha("Reserva de emergência", "4,2 meses", "#7dd3fc")}${linha("Plano de vida", "No ritmo", "#34d399")}${linha("Próxima ação", "Revisar seguro", "#fbbf24")}</div>
          <div style="margin-top:10px;font-size:12px;color:#ffffff70">Ilustração com dados de exemplo</div>
        </div>`,
    });
  },

  async investimentos() {
    const mapa = await foto("/investimentos", { seletor: "section[aria-labelledby=mapa]" });
    const chip = (t, v, cor, pos) => `<div class="vidro" style="position:absolute;${pos};padding:12px 18px;display:flex;gap:12px;align-items:center;font-size:19px;font-weight:800;z-index:4"><span>${t}</span><span style="color:${cor}">${v}</span></div>`;
    return pagina({
      cena: arquivo("cenas/cena-holo.webp"),
      chapeu: "Investimentos",
      titulo: "O mercado inteiro,<br><em>ao vivo.</em>",
      sub: "Ações, FIIs, ETFs, BDRs e renda fixa, com mapa de calor, rankings e dividendos.",
      selo: "Grátis · atualiza sozinho",
      direita: `
        <div class="brilho" style="width:520px;height:520px;right:-40px;top:60px;background:#34d39926"></div>
        <div class="navegador" style="width:560px;right:-40px;top:150px;transform:perspective(1400px) rotateY(-14deg) rotateX(5deg)">
          <div class="barra"><b></b><b></b><b></b></div><img src="${mapa}" style="background:#fff"></div>
        ${chip("Ações", "B3", "#7dd3fc", "right:430px;top:76px")}
        ${chip("FIIs", "Dividendos", "#fbbf24", "right:190px;top:64px")}
        ${chip("ETFs · BDRs", "Stocks", "#7dd3fc", "right:70px;bottom:48px")}`,
    });
  },

  async aplicativos() {
    const ferramentas = ["Salário líquido", "Rescisão", "Férias", "13º salário", "Financiamento", "Juros compostos", "Seguro-desemprego", "Aposentadoria", "Reserva", "Tesouro Direto"];
    const chips = ferramentas.map((f, i) => `<div class="vidro" style="padding:14px 20px;font-size:19px;font-weight:700;border-radius:14px;${i % 3 === 0 ? "border-color:#e8703a88;background:#e8703a22" : ""}">${f}</div>`).join("");
    return pagina({
      cena: arquivo("cenas/cena-painel-3d.webp"),
      chapeu: "Ferramentas grátis",
      titulo: "Faça a conta<br><em>antes do banco.</em>",
      sub: "Salário, rescisão, financiamento, aposentadoria e muito mais. Na hora, com as tabelas oficiais.",
      selo: "100% grátis · sem cadastro",
      direita: `
        <div class="brilho" style="width:520px;height:520px;right:0;top:40px;background:#e8703a30"></div>
        <div style="position:absolute;right:56px;top:96px;width:480px;display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end;transform:perspective(1200px) rotateY(-10deg);z-index:3">${chips}</div>
        <div style="position:absolute;right:70px;bottom:52px;z-index:4;font-size:76px;font-weight:800;letter-spacing:-3px;background:linear-gradient(90deg,#fbbf24,#e8703a);-webkit-background-clip:text;color:transparent">R$ 0</div>`,
    });
  },

  async "novare-news"() {
    // As 3 matérias mais recentes que têm capa em /public/news.
    const { artigos } = await (await fetch(`${BASE}/api/news-indice`)).json();
    const capas = artigos
      .filter((a) => existsSync(new URL(`news/${a.slug}.webp`, PUB)))
      .slice(0, 3)
      .map((a) => ({ titulo: a.titulo, capa: arquivo(`news/${a.slug}.webp`) }));
    const card = (c, i) => `<div class="vidro" style="position:absolute;right:${40 + i * 50}px;top:${90 + i * 70}px;width:360px;padding:12px;z-index:${5 - i};transform:rotate(${-4 + i * 4}deg)">
        <img src="${c.capa}" style="width:100%;height:200px;object-fit:cover;border-radius:12px;display:block">
        <div style="margin-top:10px;font-size:17px;font-weight:700;line-height:1.25;padding:0 4px 4px">${c.titulo}</div></div>`;
    return pagina({
      cena: arquivo("cenas/cena-luz.webp"),
      chapeu: "Novare News",
      titulo: "Dinheiro explicado,<br><em>sem letra miúda.</em>",
      sub: "Economia, impostos, investimentos e o dia a dia do dinheiro, em linguagem simples.",
      selo: "Leia grátis",
      direita: capas.map(card).reverse().join(""),
    });
  },

  async "novare-videos"() {
    // As miniaturas dos 3 vídeos mais recentes do canal (o mesmo feed da página).
    const xml = await (await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=UCtfpNaHW_Jx7T7U91lXpJhQ")).text();
    const ids = [...xml.matchAll(/<yt:videoId>([^<]+)</g)].map((m) => m[1]).slice(0, 3);
    const [v1, v2, v3] = ids.map((id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    const mini = (v, pos) => v ? `<div class="vidro" style="position:absolute;${pos};width:240px;padding:8px;z-index:3"><img src="${v}" style="width:100%;border-radius:10px;display:block"></div>` : "";
    return pagina({
      cena: arquivo("cenas/cena-luz.webp"),
      chapeu: "Novare Vídeos",
      titulo: "Dinheiro explicado<br><em>em vídeo.</em>",
      sub: "Aposentadoria, INSS, sucessão patrimonial e controle financeiro, direto do canal da Novare.",
      selo: "▶ Assista grátis",
      direita: `
        <div class="brilho" style="width:520px;height:520px;right:20px;top:50px;background:#ef444430"></div>
        ${mini(v2, "right:40px;top:60px;transform:rotate(5deg)")}${mini(v3, "right:380px;bottom:30px;transform:rotate(-5deg)")}
        <div class="vidro" style="position:absolute;right:50px;top:160px;width:470px;padding:12px;z-index:4">
          <div style="position:relative">${v1 ? `<img src="${v1}" style="width:100%;border-radius:12px;display:block">` : `<div style="height:290px;border-radius:12px;background:#111"></div>`}
          <div style="position:absolute;left:50%;top:50%;width:96px;height:68px;margin:-34px 0 0 -48px;border-radius:20px;background:#ff0033;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 40px #ff003399">
            <div style="width:0;height:0;border-left:30px solid #fff;border-top:18px solid transparent;border-bottom:18px solid transparent;margin-left:6px"></div></div></div></div>`,
    });
  },

  async iris() {
    const bolha = (t, eu, pos) => `<div style="position:absolute;${pos};max-width:400px;padding:16px 20px;border-radius:20px;font-size:19px;line-height:1.35;font-weight:600;z-index:4;${eu ? "background:#1d4ed8;border-bottom-right-radius:6px" : "background:linear-gradient(160deg,#ffffff26,#ffffff0d);border:1px solid #ffffff33;backdrop-filter:blur(12px);border-bottom-left-radius:6px"}">${t}</div>`;
    return pagina({
      cena: arquivo("cenas/cena-iris-hero.webp"),
      veu: true,
      chapeu: "Inteligência artificial",
      titulo: "Íris, a IA que<br><em>lê o seu extrato.</em>",
      sub: "Cole o extrato do banco e veja tarifa, juro e assinatura esquecida.",
      selo: "✦ Grátis · sem cadastro",
      extraCss: `.cena{background-size:auto 100%;background-position:330px center;background-repeat:no-repeat}.veu{background:linear-gradient(90deg,#06101df5 0%,#06101de0 36%,#06101d30 58%,transparent 72%)}`,
      direita: `
        ${bolha("📋 Colei o extrato de novembro", true, "right:70px;top:90px")}
        ${bolha("✦ Achei R$ 89/mês em tarifas e 2 assinaturas que você não usa.", false, "right:150px;top:200px")}
        ${bolha("✦ Quer que eu mostre quanto isso vira em 1 ano?", false, "right:90px;top:330px")}
        <div style="position:absolute;right:70px;bottom:52px;font-size:13px;color:#ffffff70;z-index:4">Ilustração com dados de exemplo</div>`,
    });
  },

  async fincash() {
    return pagina({
      cena: arquivo("cenas/cena-mesa-fincash.webp"),
      chapeu: "FINCASH",
      titulo: "Controle financeiro<br><em>100% grátis.</em>",
      sub: "Quanto ainda dá para gastar até o fim do mês, contando o que ainda vai sair.",
      selo: "R$ 0 · sem cartão",
      extraCss: `.cena{filter:blur(2px) brightness(.7)}`,
      direita: `
        <div class="brilho" style="width:520px;height:520px;right:0;top:40px;background:#34d39928"></div>
        <div class="navegador" style="width:600px;right:-20px;top:120px;transform:perspective(1400px) rotateY(-14deg) rotateX(4deg)">
          <div class="barra"><b></b><b></b><b></b></div><img src="${arquivo("fincash/telas/painel-desktop.webp")}"></div>
        <div style="position:absolute;right:420px;top:420px;width:170px;border-radius:26px;overflow:hidden;border:6px solid #0b1220;box-shadow:0 30px 80px #000;z-index:4;transform:rotate(-6deg)"><img src="${arquivo("fincash/telas/painel-celular.webp")}" style="width:100%;display:block"></div>
        <div style="position:absolute;right:60px;top:54px;z-index:5;padding:12px 26px;border-radius:999px;background:#34d399;color:#03271a;font-size:28px;font-weight:800;box-shadow:0 0 40px #34d39988">GRÁTIS</div>`,
    });
  },

  async ebooks() {
    const livros = ["reserva-de-emergencia", "controle-de-gastos", "previdencia", "saude-financeira", "dividendos-sem-ir"];
    const pilha = livros.map((l, i) => `<img src="${arquivo(`ebooks/${l}.jpg`)}" style="position:absolute;right:${30 + i * 78}px;top:${120 + Math.abs(i - 2) * 22}px;width:190px;border-radius:10px;box-shadow:0 30px 60px #000c,0 0 0 1px #ffffff26;transform:rotate(${(i - 2) * -6}deg);z-index:${10 - Math.abs(i - 2)}">`).reverse().join("");
    return pagina({
      cena: arquivo("cenas/cena-luz.webp"),
      chapeu: "eBooks Novare",
      titulo: "Guias de dinheiro<br><em>para baixar grátis.</em>",
      sub: "Reserva, controle de gastos, previdência e investimentos, com as contas feitas.",
      selo: "⬇ Baixe grátis em PDF",
      direita: `<div class="brilho" style="width:560px;height:560px;right:20px;top:40px;background:#e8703a2e"></div>${pilha}`,
    });
  },
};

/* ------------------------------------------------------------- a fotografia */
const pedidas = process.argv.slice(2);
const ctx = await navegador.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const [nome, montar] of Object.entries(CAPAS)) {
  if (pedidas.length && !pedidas.includes(nome)) continue;
  const html = await montar();
  const p = await ctx.newPage();
  await p.setContent(html, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  // JPG ~100–200 KB: acima de ~300 KB o WhatsApp costuma mostrar o link SEM imagem.
  writeFileSync(new URL(`${nome}.jpg`, SAIDA), await p.screenshot({ type: "jpeg", quality: 82 }));
  await p.close();
  console.log("capa", nome);
}
await navegador.close();
