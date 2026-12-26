/**
 * GERA O PDF "LINKS, ACESSOS E FERRAMENTAS" (26/12/2026).
 *
 *   node scripts/gerar-pdf-links.mjs
 *
 * Lê o conteúdo de `src/lib/links-novare.ts` (a mesma fonte da aba Links do
 * painel) e grava `conteudo/interno/<ARQUIVO_PDF>`, que o painel entrega em
 * `/admin/links/pdf`. Também deixa uma cópia em `../docs/`. Depois: publicar.
 * Roda da pasta `hub` (o Playwright e o lucide vêm do node_modules daqui).
 * Precisa de internet para as fontes (Inter e Playfair, do Google Fonts).
 */
import fs from "node:fs";
import path from "node:path";
import * as L from "lucide-react";
import * as dados from "../src/lib/links-novare.ts";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import QRCode from "qrcode";
import { chromium } from "playwright";

const SAIDA_PDF = path.resolve("conteudo/interno", dados.ARQUIVO_PDF);
const PASTA_PREVIA = process.argv[2] || null; /* opcional: pasta para as prévias em PNG */
const MARCA = path.resolve("public/marca");
const b64 = (f, tipo) => `data:${tipo};base64,${fs.readFileSync(path.join(MARCA, f)).toString("base64")}`;
const LOGO = b64("logo-novare.png", "image/png");
const LOGO_BRANCA = b64("logo-novare-branca.png", "image/png");
const ONDAS = b64("ondas-noite.webp", "image/webp");

const ic = (nome, tam = 18) => {
  const C = typeof nome === "string" ? L[nome] : nome;
  if (!C) throw new Error(`ícone não existe: ${nome}`);
  return renderToStaticMarkup(createElement(C, { size: tam, strokeWidth: 1.9, "aria-hidden": true }));
};
const qr = (url, cor = "#1d3658") =>
  QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: cor, light: "#0000" } });
const curto = dados.curto;

/* ── Conteúdo: vem de src/lib/links-novare.ts, a mesma fonte da aba Links do painel ── */
const D = "https://diagnostico.novareapp.com.br";
const S = "https://novareapp.com.br";
const H = "https://hub.novareapp.com.br";
const conv = (i) => ({ ico: i.Icone, nome: i.nome, url: i.url, txt: i.texto });
const SITES = dados.SITES.map((s) => ({ ...conv(s), tem: s.tem }));
const PAINEIS = dados.PAINEIS.map(conv);
const grupos_ = (gs) => gs.map((g) => ({ grupo: g.grupo, itens: g.itens.map(conv) }));
const PUBLICOS_A = grupos_(dados.LINKS_PUBLICOS.slice(0, 2));
const PUBLICOS_B = grupos_(dados.LINKS_PUBLICOS.slice(2));
const FERRAMENTAS = dados.FERRAMENTAS_HUB.map((g) => ({ grupo: g.grupo, ico: g.Icone, itens: g.itens.map((i) => [i.nome, i.texto, i.url]) }));
const FERRAMENTAS_SITE = dados.FERRAMENTAS_SITE.map(conv);
const NUM_PUBLICOS = dados.NUM_LINKS_PUBLICOS;
const NUM_FERR = dados.NUM_FERRAMENTAS;

/* ── Peças ────────────────────────────────────────────────────────────── */
const link = (u, cls = "url") => `<a class="${cls}" href="${u}">${curto(u)}</a>`;
const topo = () => `<header class="topo"><img src="${LOGO}" alt="Novare"><span>Links, acessos e ferramentas · dezembro de 2026</span></header>`;
const rodape = (n, interno = true) => `<footer class="rodape"><span>Novare Consultoria de Investimentos</span><span>${interno ? "Uso interno" : "Pode compartilhar"}</span><span class="pg">${n}</span></footer>`;
const secao = (num, titulo, sub) => `<div class="secao"><span class="num">${num}</span><div><h2>${titulo}</h2>${sub ? `<p>${sub}</p>` : ""}</div></div>`;
const cartao = (i) => `<div class="cartao"><span class="ico">${ic(i.ico)}</span><div class="cartao-txt"><b>${i.nome}</b><p>${i.txt}</p>${link(i.url)}</div></div>`;
const grupos = (gs) => gs.map((g) => `<div class="grupo"><h3>${g.grupo}</h3><div class="grade">${g.itens.map(cartao).join("")}</div></div>`).join("");

async function montar() {
  const qrSites = await Promise.all(SITES.map((s) => qr(s.url)));
  const qrComeco = await Promise.all([`${D}/gratuito`, H, `${H}/fincash`].map((u) => qr(u)));
  const qrApps = await qr(`${H}/aplicativos`);
  const qrFim = await qr(H, "#ffffff");

  const capa = `
<section class="page capa">
  <img class="ondas" src="${ONDAS}" alt="">
  <div class="capa-topo"><img src="${LOGO_BRANCA}" alt="Novare"><span class="tag">${ic("Lock", 13)} Uso interno</span></div>
  <div class="capa-meio">
    <p class="sobre">Guia da Novare</p>
    <h1>Links, acessos<br>e ferramentas</h1>
    <span class="traco"></span>
    <p class="lead">Tudo o que a Novare tem no ar, em um só lugar: os sites, os acessos da equipe, os links para mandar a clientes e as ferramentas grátis.</p>
    <div class="chips">
      <div><b>3</b><span>sites no ar</span></div>
      <div><b>${PAINEIS.length}</b><span>acessos da equipe</span></div>
      <div><b>${NUM_PUBLICOS}</b><span>links públicos</span></div>
      <div><b>${NUM_FERR}</b><span>ferramentas grátis</span></div>
    </div>
  </div>
  <ol class="sumario">
    <li><span>01</span>Seus acessos<em>2</em></li>
    <li><span>02</span>Os sites<em>2</em></li>
    <li><span>03</span>Painéis da equipe<em>3</em></li>
    <li><span>04</span>Links públicos<em>4</em></li>
    <li><span>05</span>Ferramentas grátis<em>6</em></li>
  </ol>
  <div class="capa-rodape">${ic("BadgeCheck", 14)} Todos os links conferidos no ar em 26 de dezembro de 2026</div>
</section>`;

  const p2 = `
<section class="page">
  ${topo()}
  ${secao("01", "Seus acessos", "Um login só vale para todos os painéis da Novare.")}
  <div class="contas">
    ${dados.CONTAS.map((c) => `
    <div class="conta">
      <div class="conta-topo"><span class="ico ico-cheio">${ic(c.Icone)}</span><div><b>${c.titulo}</b><small>${c.sub}</small></div></div>
      <div class="email">${ic("Mail", 15)} ${c.email}</div>
      <div class="pills">${c.entra.map((e) => `<span>${e}</span>`).join("")}</div>
    </div>`).join("")}
  </div>
  <div class="painel painel-azul">
    <span class="ico ico-cheio">${ic("KeyRound")}</span>
    <div>
      <b>Senha</b>
      <p>É a que você cadastrou. Por segurança, ninguém da equipe consegue ver a sua senha, nem quem cuida do sistema.</p>
      <ol class="passos">
        <li><span>1</span><div>Abra ${link(`${H}/login`)}</div></li>
        <li><span>2</span><div>Toque em <b>Esqueci minha senha</b></div></li>
        <li><span>3</span><div>Abra o e-mail e crie a senha nova</div></li>
      </ol>
      <p class="nota">A senha nova vale para todos os painéis.</p>
    </div>
  </div>
  <div class="painel painel-laranja">
    <span class="ico">${ic("MailCheck")}</span>
    <div>
      <b>E-mail de teste em 26/12</b>
      <p>Chegou na caixa do novareadmapp um e-mail <i>“Crie a sua nova senha · Novare”</i>. Foi um teste nosso para confirmar que o envio está funcionando. Use para criar uma senha nova, se quiser, ou ignore: a senha atual continua valendo.</p>
    </div>
  </div>
  ${secao("02", "Os sites", "Aponte a câmera do celular para o QR code para abrir.")}
  <div class="sites">
    ${SITES.map((s, i) => `
    <div class="site">
      <div class="site-topo"><span class="ico">${ic(s.ico)}</span><div class="qr">${qrSites[i]}</div></div>
      <b>${s.nome}</b>
      ${link(s.url)}
      <p>${s.txt}</p>
      <ul>${s.tem.map((t) => `<li>${ic("Check", 12)}${t}</li>`).join("")}</ul>
    </div>`).join("")}
  </div>
  <p class="selo">${ic("LockKeyhole", 13)} Os três sites estão no ar, com cadeado de segurança ativo.</p>
  ${rodape(2)}
</section>`;

  const p3 = `
<section class="page">
  ${topo()}
  ${secao("03", "Painéis da equipe", "Uso interno. Todos pedem login, com a conta da página anterior.")}
  <div class="linhas">
    ${PAINEIS.map((p) => `
    <div class="linha">
      <span class="ico">${ic(p.ico)}</span>
      <div class="linha-txt"><b>${p.nome}</b><p>${p.txt}</p></div>
      ${link(p.url, "url url-pilula")}
    </div>`).join("")}
  </div>
  <div class="painel painel-cinza">
    <span class="ico">${ic("Info")}</span>
    <div><p>O acesso de administrador está confirmado no <b>Painel do Hub</b>, no <b>NovareCash</b> e no <b>Diagnóstico</b>. Se algum painel do site principal não abrir com a sua conta, fale com o Franklin para liberar.</p></div>
  </div>
  ${rodape(3)}
</section>`;

  const p4 = `
<section class="page">
  ${topo()}
  ${secao("04", "Links públicos", "Estes podem ser mandados para clientes.")}
  ${grupos(PUBLICOS_A)}
  ${rodape(4, false)}
</section>`;

  const p5 = `
<section class="page">
  ${topo()}
  <p class="continua">04 · Links públicos <span>(continuação)</span></p>
  ${grupos(PUBLICOS_B)}
  <div class="comeco">
    <div class="comeco-tit"><b>Para um cliente novo, comece por aqui</b><p>Três portas de entrada, prontas para mostrar no celular.</p></div>
    <div class="comeco-qrs">
      ${[["Diagnóstico gratuito", `${D}/gratuito`], ["Novare Hub", H], ["FINCASH", `${H}/fincash`]].map(([n, u], i) => `
      <a class="comeco-item" href="${u}"><div class="qr">${qrComeco[i]}</div><b>${n}</b><span>${curto(u).split("/")[0]}</span><span>${curto(u).includes("/") ? "/" + curto(u).split("/").slice(1).join("/") : "&nbsp;"}</span></a>`).join("")}
    </div>
  </div>
  ${rodape(5, false)}
</section>`;

  const p6 = `
<section class="page">
  ${topo()}
  ${secao("05", "Ferramentas grátis", "Calculadoras do Novare Hub, sem cadastro.")}
  <div class="colunas">
    ${FERRAMENTAS.map((g) => `
    <div class="cat">
      <h3><span class="ico ico-p">${ic(g.ico, 15)}</span>${g.grupo}</h3>
      ${g.itens.map(([n, t, u]) => `<a class="ferr" href="${u}"><b>${n}</b><p>${t}</p><span>${curto(u).replace("hub.novareapp.com.br", "hub…")}</span></a>`).join("")}
    </div>`).join("")}
  </div>
  ${rodape(6, false)}
</section>`;

  const p7 = `
<section class="page">
  ${topo()}
  <p class="continua">05 · Ferramentas grátis <span>(continuação)</span></p>
  <a class="todas" href="${H}/aplicativos">
    <div class="qr">${qrApps}</div>
    <div><b>Todas as ferramentas do Hub em um lugar</b><span>${curto(`${H}/aplicativos`)}</span></div>
  </a>
  <div class="grupo"><h3>No site principal</h3></div>
  <div class="linhas linhas-justas">
    ${FERRAMENTAS_SITE.map((p) => `
    <div class="linha">
      <span class="ico">${ic(p.ico)}</span>
      <div class="linha-txt"><b>${p.nome}</b><p>${p.txt}</p></div>
      ${link(p.url, "url url-pilula")}
    </div>`).join("")}
  </div>
  <div class="painel painel-azul fecho">
    <span class="ico ico-cheio">${ic("Sparkles")}</span>
    <div>
      <b>Toda ferramenta leva ao próximo passo</b>
      <p>Toda calculadora termina com o convite para falar com a consultoria da Novare. As ferramentas trazem as pessoas, e a consultoria fecha o ciclo.</p>
    </div>
  </div>
  ${rodape(7, false)}
</section>`;

  const fim = `
<section class="page capa fim">
  <img class="ondas" src="${ONDAS}" alt="">
  <div class="fim-meio">
    <img class="fim-logo" src="${LOGO_BRANCA}" alt="Novare">
    <p class="fim-frase">Consultoria de investimentos independente, sem vender produto.</p>
    <div class="fim-qr">${qrFim}</div>
    <p class="fim-qr-leg">hub.novareapp.com.br</p>
    <div class="fim-contatos">
      <a href="https://novareinvestimentos.com">${ic("Globe", 14)} novareinvestimentos.com</a>
      <a href="https://www.instagram.com/novare.invest/">${ic("Camera", 14)} @novare.invest</a>
      <a href="${S}">${ic("House", 14)} novareapp.com.br</a>
    </div>
  </div>
  <div class="capa-rodape">${ic("Lock", 13)} Documento interno: as páginas 2 e 3 têm os acessos da equipe. Para clientes, use as páginas 4 a 7.</div>
</section>`;

  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body>${capa}${p2}${p3}${p4}${p5}${p6}${p7}${fim}</body></html>`;
}

const CSS = `
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
:root { --navy:#1d3658; --navy-esc:#132741; --laranja:#e86130; --laranja-forte:#a73911; --azul:#1f7fc0;
  --tinta:#191e26; --cinza:#5b6472; --cinza-claro:#8a93a1; --linha:#e3e7ee; --fundo:#fcfcfc; --azul-claro:#eef3f9;
  --sombra: 0 1px 2px rgba(16,24,40,.05), 0 2px 6px rgba(16,24,40,.06) }
body { font-family: Inter, system-ui, sans-serif; color: var(--tinta); font-size: 9pt; line-height: 1.42; background:#fff }
a { color: inherit; text-decoration: none }
svg { display:block; flex-shrink:0 }
.page { width:210mm; height:297mm; position:relative; overflow:hidden; page-break-after:always; background:var(--fundo); padding:13mm 15mm 18mm }
.page:last-child { page-break-after:auto }

/* topo e rodapé */
.topo { display:flex; align-items:center; justify-content:space-between; padding-bottom:4mm; border-bottom:1px solid var(--linha); margin-bottom:7mm }
.topo img { height:8.5mm }
.topo span { font-size:7.5pt; color:var(--cinza-claro); letter-spacing:.02em }
.rodape { position:absolute; left:15mm; right:15mm; bottom:9mm; display:flex; justify-content:space-between; align-items:center; font-size:7pt; color:var(--cinza-claro); border-top:1px solid var(--linha); padding-top:3mm }
.rodape .pg { font-weight:700; color:var(--navy); font-size:8pt }

/* seções */
.secao { display:flex; gap:4mm; align-items:flex-start; margin:0 0 5mm }
.secao .num { font-family:'Playfair Display', serif; font-weight:700; font-size:22pt; line-height:1; color:var(--laranja) }
.secao h2 { font-family:'Playfair Display', serif; font-weight:700; font-size:19pt; line-height:1.1; color:var(--navy) }
.secao p { color:var(--cinza); font-size:9pt; margin-top:1mm }
.continua { font-family:'Playfair Display', serif; font-weight:700; font-size:13pt; color:var(--navy); margin-bottom:5mm }
.continua span { font-family:Inter; font-weight:400; font-size:8.5pt; color:var(--cinza-claro) }

/* ícones */
.ico { width:9mm; height:9mm; border-radius:2.6mm; background:var(--azul-claro); color:var(--navy); display:flex; align-items:center; justify-content:center; flex-shrink:0 }
.ico-cheio { background:var(--navy); color:#fff }
.ico-p { width:6.5mm; height:6.5mm; border-radius:2mm }

/* contas */
.contas { display:grid; grid-template-columns:1fr 1fr; gap:4mm; margin-bottom:4mm }
.conta { background:#fff; border:1px solid var(--linha); border-radius:4mm; padding:4.5mm; box-shadow:var(--sombra) }
.conta-topo { display:flex; gap:3mm; align-items:center; margin-bottom:3.5mm }
.conta-topo b { display:block; font-size:10.5pt; color:var(--navy) }
.conta-topo small { color:var(--cinza); font-size:8pt }
.email { display:flex; align-items:center; gap:2mm; font-weight:600; font-size:10pt; background:var(--azul-claro); border-radius:2.5mm; padding:2.6mm 3mm; color:var(--navy-esc); margin-bottom:3mm }
.pills { display:flex; flex-wrap:wrap; gap:1.5mm }
.pills span { font-size:7.5pt; font-weight:600; color:var(--navy); border:1px solid #cdd7e5; border-radius:99px; padding:.8mm 2.6mm }

/* painéis */
.painel { display:flex; gap:3.5mm; border-radius:4mm; padding:4.2mm 4.5mm; margin-bottom:4mm }
.painel > div > b:first-child { display:block; font-size:10pt; color:var(--navy); margin-bottom:.8mm }
.painel p b { color:var(--navy) }
.painel p { color:#38404d }
.painel-azul { background:var(--azul-claro); border:1px solid #d9e3f0 }
.painel-laranja { background:#fdf1ea; border:1px solid #f6d5c3 }
.painel-laranja .ico { background:#fff; color:var(--laranja-forte) }
.painel-laranja > div > b:first-child { color:var(--laranja-forte) }
.painel-cinza { background:#f4f5f7; border:1px solid var(--linha); margin-top:2mm }
.painel-cinza .ico { background:#fff }
.passos { list-style:none; display:grid; grid-template-columns:1.55fr 1fr 1fr; gap:2mm; margin:2.5mm 0 1.5mm }
.passos li { flex:1; display:flex; gap:1.8mm; align-items:center; background:#fff; border-radius:2.5mm; padding:2mm 2.5mm; font-size:8pt; line-height:1.3 }
.passos li > span { width:5mm; height:5mm; border-radius:99px; background:var(--laranja); color:#fff; font-weight:700; font-size:7.5pt; display:flex; align-items:center; justify-content:center; flex-shrink:0 }
.passos .url { font-size:7.8pt; white-space:nowrap; word-break:normal; margin-left:1mm }
.nota { font-size:8pt; color:var(--cinza) !important }

/* sites */
.sites { display:grid; grid-template-columns:repeat(3,1fr); gap:3.5mm }
.site { background:#fff; border:1px solid var(--linha); border-radius:4mm; padding:4mm; box-shadow:var(--sombra) }
.site-topo { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:2.5mm }
.site .qr { width:17mm; height:17mm }
.site .qr svg { width:100%; height:100% }
.site b { display:block; font-size:10.5pt; color:var(--navy) }
.site p { font-size:8pt; color:var(--cinza); margin:1.5mm 0 2mm; min-height:10mm }
.site ul { list-style:none; display:grid; gap:1mm }
.site li { display:flex; gap:1.5mm; align-items:center; font-size:7.8pt; font-weight:500 }
.site li svg { color:var(--laranja) }
.url { font-size:7.8pt; font-weight:600; color:var(--azul); word-break:break-all }
.selo { display:flex; gap:1.8mm; align-items:center; justify-content:center; margin-top:4mm; font-size:8pt; color:var(--cinza); font-weight:500 }
.selo svg { color:var(--navy) }

/* linhas (painéis da equipe) */
.linhas { display:grid; gap:2.6mm; margin-bottom:3mm }
.linha { display:flex; align-items:center; gap:3.5mm; background:#fff; border:1px solid var(--linha); border-radius:3.5mm; padding:3.3mm 4mm; box-shadow:var(--sombra) }
.linha-txt { flex:1 }
.linha-txt b { font-size:10pt; color:var(--navy) }
.linha-txt p { font-size:8pt; color:var(--cinza); margin-top:.4mm }
.url-pilula { background:var(--azul-claro); border-radius:99px; padding:1.4mm 3mm; white-space:nowrap; word-break:normal; font-size:7.6pt }

/* cartões de link */
.grupo { margin-bottom:4.5mm }
.grupo h3 { font-size:7.8pt; font-weight:700; text-transform:uppercase; letter-spacing:.09em; color:var(--laranja-forte); margin-bottom:2.2mm; display:flex; align-items:center; gap:2mm }
.grupo h3::after { content:""; flex:1; height:1px; background:var(--linha) }
.grade { display:grid; grid-template-columns:1fr 1fr; gap:2.6mm }
.cartao { display:flex; gap:3mm; background:#fff; border:1px solid var(--linha); border-radius:3.5mm; padding:3.2mm 3.5mm; box-shadow:var(--sombra) }
.cartao-txt b { display:block; font-size:9.3pt; color:var(--navy) }
.cartao-txt p { font-size:7.8pt; color:var(--cinza); margin:.6mm 0 1.2mm; line-height:1.35 }

/* comece por aqui */
.comeco { margin-top:5mm; background:var(--navy); color:#fff; border-radius:5mm; padding:6mm; display:flex; gap:6mm; align-items:center }
.comeco-tit { width:46mm }
.comeco-tit b { font-family:'Playfair Display', serif; font-size:14pt; line-height:1.15; display:block; margin-bottom:2mm }
.comeco-tit p { font-size:8.2pt; color:#c7d3e4 }
.comeco-qrs { flex:1; display:grid; grid-template-columns:repeat(3,1fr); gap:3.5mm }
.comeco-item { background:#fff; color:var(--navy); border-radius:3.5mm; padding:3.5mm; text-align:center }
.comeco-item .qr { width:24mm; height:24mm; margin:0 auto 2mm }
.comeco-item .qr svg { width:100%; height:100% }
.comeco-item b { display:block; font-size:8.6pt }
.comeco-item span { display:block; font-size:6.4pt; color:var(--cinza); line-height:1.35 }

/* ferramentas */
.todas { display:flex; gap:4mm; align-items:center; background:var(--navy); color:#fff; border-radius:4mm; padding:3.5mm 4.5mm; margin-bottom:5mm }
.todas .qr { width:15mm; height:15mm; background:#fff; border-radius:2mm; padding:1.3mm }
.todas .qr svg { width:100%; height:100% }
.todas b { display:block; font-size:11pt; font-family:'Playfair Display', serif }
.todas span { font-size:8.5pt; color:#c7d3e4 }
.colunas { column-count:2; column-gap:6mm }
.cat { break-inside:avoid; margin-bottom:4mm }
.cat h3 { display:flex; align-items:center; gap:2mm; font-size:9.5pt; color:var(--navy); margin-bottom:1.8mm; padding-bottom:1.5mm; border-bottom:1.5px solid var(--laranja) }
.ferr { display:block; padding:1.25mm 0 1.3mm; border-bottom:1px dashed var(--linha) }
.ferr:last-child { border-bottom:0 }
.ferr b { font-size:8.8pt; color:var(--tinta) }
.ferr p { font-size:7.7pt; color:var(--cinza); line-height:1.3 }
.ferr span { font-size:7pt; color:var(--azul); font-weight:600 }
.fecho { margin-top:4mm }
.linhas-justas { gap:2mm }
.linhas-justas .linha { padding:2.4mm 3.5mm }
.linhas-justas .url-pilula { font-size:7.1pt }

/* capa e contracapa */
.capa { background:linear-gradient(160deg, #0f2038 0%, #1d3658 55%, #23466f 100%); color:#fff; padding:16mm 17mm }
.ondas { position:absolute; left:0; right:0; bottom:0; width:100%; height:68%; object-fit:cover; opacity:.5; -webkit-mask-image:linear-gradient(to bottom, transparent 0%, rgba(0,0,0,.55) 28%, #000 60%); mask-image:linear-gradient(to bottom, transparent 0%, rgba(0,0,0,.55) 28%, #000 60%) }
.capa > *:not(.ondas) { position:relative }
.capa-topo { display:flex; justify-content:space-between; align-items:center }
.capa-topo img { height:13mm }
.tag { display:flex; align-items:center; gap:1.5mm; font-size:7.5pt; font-weight:600; letter-spacing:.06em; text-transform:uppercase; border:1px solid rgba(255,255,255,.35); border-radius:99px; padding:1.4mm 3mm; color:#dbe4f1 }
.capa-meio { margin-top:40mm }
.sobre { font-size:9pt; font-weight:600; letter-spacing:.16em; text-transform:uppercase; color:#f1a27f; margin-bottom:4mm }
.capa h1 { font-family:'Playfair Display', serif; font-weight:700; font-size:44pt; line-height:1.04 }
.traco { display:block; width:22mm; height:1.6mm; background:var(--laranja); border-radius:99px; margin:7mm 0 6mm }
.lead { font-size:12pt; line-height:1.5; color:#d3dceb; max-width:140mm }
.chips { display:grid; grid-template-columns:repeat(4,1fr); gap:3mm; margin-top:11mm; max-width:160mm }
.chips div { background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.16); border-radius:3.5mm; padding:3.5mm }
.chips b { display:block; font-family:'Playfair Display', serif; font-size:21pt; line-height:1 }
.chips span { font-size:8pt; color:#c7d3e4 }
.sumario { list-style:none; position:absolute !important; left:17mm; right:17mm; bottom:28mm; display:grid; grid-template-columns:repeat(5,1fr); gap:3mm }
.sumario li { border-top:1.5px solid rgba(255,255,255,.35); padding-top:2.5mm; font-size:8.5pt; font-weight:600; display:flex; flex-direction:column; gap:.6mm }
.sumario span { color:#f1a27f; font-size:8pt }
.sumario em { font-style:normal; font-weight:400; font-size:7.5pt; color:#aebcd1 }
.capa-rodape { position:absolute !important; left:17mm; right:17mm; bottom:12mm; display:flex; gap:2mm; align-items:center; font-size:8pt; color:#c7d3e4 }
.fim { display:flex; align-items:center; justify-content:center }
.fim-meio { text-align:center; display:flex; flex-direction:column; align-items:center; margin-top:-10mm }
.fim-logo { height:22mm; margin-bottom:7mm }
.fim-frase { font-family:'Playfair Display', serif; font-size:16pt; color:#e4ebf5; max-width:120mm; line-height:1.3; margin-bottom:12mm }
.fim-qr { width:36mm; height:36mm; padding:3mm; border:1px solid rgba(255,255,255,.3); border-radius:4mm }
.fim-qr svg { width:100%; height:100% }
.fim-qr-leg { font-size:8.5pt; color:#c7d3e4; margin:2.5mm 0 12mm }
.fim-contatos { display:flex; gap:7mm }
.fim-contatos a { display:flex; align-items:center; gap:1.8mm; font-size:9pt; color:#fff }
`;

const html = await montar();
if (PASTA_PREVIA) fs.writeFileSync(path.join(PASTA_PREVIA, "novare-links.html"), html);
const nav = await chromium.launch();
const pg = await nav.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.4 });
await pg.setContent(html, { waitUntil: "networkidle" });
await pg.evaluate(() => document.fonts.ready);
const fontes = await pg.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family + " " + f.weight));
console.log("fontes carregadas:", [...new Set(fontes)].join(", "));
/* confere estouro: algum conteúdo passando do rodapé? */
const estouro = await pg.evaluate(() => [...document.querySelectorAll(".page")].map((p, i) => {
  const lim = p.getBoundingClientRect().bottom - 18 * 3.78;
  const piores = [...p.querySelectorAll(".grupo, .linhas, .comeco, .colunas, .sites, .painel, .contas, .selo, .todas")]
    .filter((el) => el.getBoundingClientRect().bottom > lim + 1).length;
  return `p${i + 1}:${piores ? "ESTOURA(" + piores + ")" : "ok"}`;
}).join(" "));
console.log(estouro);
const paginas = await pg.$$(".page");
if (PASTA_PREVIA) for (let i = 0; i < paginas.length; i++) await paginas[i].screenshot({ path: path.join(PASTA_PREVIA, `previa-${i + 1}.png`) });
await pg.pdf({ path: SAIDA_PDF, format: "A4", printBackground: true, preferCSSPageSize: true });
await nav.close();
const copiaDocs = path.resolve("..", "docs", dados.ARQUIVO_PDF);
if (fs.existsSync(path.dirname(copiaDocs))) {
  try { fs.copyFileSync(SAIDA_PDF, copiaDocs); }
  catch (e) { console.log("⚠️ cópia em docs NÃO atualizada (o PDF está aberto num leitor?):", e.code); }
}
console.log("PDF:", SAIDA_PDF, (fs.statSync(SAIDA_PDF).size / 1024).toFixed(0) + " KB", "páginas:", paginas.length);
