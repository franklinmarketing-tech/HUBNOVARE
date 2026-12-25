// Desenha as capas do Novare News: a arte da IA de fundo + chamada + título + logo da Novare.
// O texto NÃO vem da IA de imagem (ela embaralha letras): é HTML na fonte da marca (DM Sans),
// fotografado pelo Chromium e salvo em public/news/<slug>.webp (1600×900).
//
// As artes originais, sem texto, ficam em scripts/capas-news/arte/ — para trocar uma chamada ou
// um título basta editar CAPAS e rodar de novo, sem gastar crédito de imagem.
//
//   node scripts/capas-news/desenhar.mjs            → todas
//   node scripts/capas-news/desenhar.mjs <slug>...  → só essas
//
// Layout: o texto ocupa a coluna da esquerda e a arte fica à direita. É de propósito: a miniatura
// quadrada da lista do News usa `object-right`, então mostra a arte, não meia frase cortada.
// `*palavra*` no título sai em laranja. `x` empurra a arte para a direita quando o objeto dela
// está no centro e ficaria embaixo do texto. `baixo` desce o texto quando a arte cruza o meio da capa.
// `arte` reaproveita a arte de outro slug, para matéria nova sem gastar crédito de imagem.
// `arquivo` troca o NOME do arquivo de saída: capa refeita precisa de nome novo, porque o cache de
// imagens do site guarda cada endereço por 7 dias (next.config). O `capa` da matéria segue o nome.
import { chromium } from "playwright";
import sharp from "sharp";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, "..", "..");

const CAPAS = {
  // A leva de 21/11/2026: artes novas (Magnific), uma por matéria.
  "nvidia-sem-o-fundador-o-que-o-preco-ja-embute": { chamada: "Sem Jensen Huang", titulo: "Nvidia: o que o preço *já embute*", x: 0 },
  "acao-barata-pode-ser-armadilha-itau-e-banco-do-brasil": { chamada: "P/L de 8 vezes", titulo: "Quando a ação barata é *armadilha*", x: 40 },
  "vendas-no-varejo-o-que-o-consumo-diz-sobre-os-juros": { chamada: "Varejo +0,2%", titulo: "O que o consumo diz sobre os *juros*", x: 40 },
  "consultoria-de-investimentos-em-sumare": { chamada: "Como escolher", titulo: "Consultoria de investimentos em *Sumaré*", x: 240 },
  "consultoria-de-investimentos-em-hortolandia": { chamada: "Antes de assinar", titulo: "Consultoria de investimentos em *Hortolândia*", x: 220 },
  "o-que-faz-um-consultor-de-investimentos-independente": { chamada: "Sem comissão", titulo: "O que faz um consultor *independente*", x: 0 },
  "gestao-patrimonial-o-que-e-quem-precisa": { chamada: "As 4 frentes", titulo: "Gestão patrimonial *não é só investir*", x: 160 },
  "investir-pelo-btg-o-que-olhar-antes": { chamada: "Antes de abrir a conta", titulo: "Investir pelo BTG: *o que olhar*", x: 60 },
  // A quarta leva (03/11/2026) reaproveita artes já guardadas: ver `arte`.
  "bolsa-depois-da-eleicao-o-que-2014-ensina": { chamada: "Ibovespa −13,88% num dia", titulo: "O que *2014* ensina sobre a queda", x: 260, arte: "copom-pode-parar-de-cortar-a-selic" },
  "renda-fixa-depois-da-eleicao-juros-futuros-tesouro-e-cdi": { chamada: "Prefixado a 15,4%", titulo: "Renda fixa *depois da eleição*", x: 120, arte: "cdi-ganhou-de-tudo-desde-2021-e-agora" },
  "pnad-continua-desemprego-renda-e-juros": { chamada: "Desemprego 5,2%", titulo: "O emprego que *segura os juros*", x: 160, arte: "payroll-o-emprego-americano-e-o-seu-dinheiro" },
  "pib-dos-eua-3-trimestre-2026-economia-forte-fed-dividido": { chamada: "EUA crescem 3,4%", titulo: "Economia forte, *Fed dividido*", x: 140, arte: "divida-americana-por-que-os-juros-de-la-mexem-com-o-brasil" },
  "divida-americana-por-que-os-juros-de-la-mexem-com-o-brasil": { chamada: "Dívida dos EUA: 120% do PIB", titulo: "Os juros de lá mexem com a *Selic daqui*", x: 140 },
  "credito-privado-com-desagio-vender-ou-esperar": { chamada: "Crédito privado", titulo: "Deságio: *vender* ou *esperar*?", x: 160 },
  "cdi-ganhou-de-tudo-desde-2021-e-agora": { chamada: "5 anos invicto", titulo: "O CDI ganhou *de tudo*. E agora?", x: 120 },
  "payroll-o-emprego-americano-e-o-seu-dinheiro": { chamada: "Emprego nos EUA", titulo: "O número americano que mexe com o *seu dólar*", x: 160 },
  "producao-industrial-o-que-as-fabricas-dizem-sobre-os-juros": { chamada: "Indústria −0,6%", titulo: "O que as fábricas dizem sobre a *Selic*", x: 200 },
  "pib-dos-eua-por-que-a-maior-economia-mexe-com-o-seu-bolso": { chamada: "EUA crescem 2,2%", titulo: "A economia que *move o dólar*", x: 120 },
  "eleicao-e-bolsa-por-que-algumas-acoes-reagem-mais": { chamada: "2º turno", titulo: "Eleição e bolsa: *quem reage mais*", x: 260 },
  "depois-do-primeiro-turno-renda-fixa-dolar-e-bolsa-americana": { chamada: "Dólar −4% num dia", titulo: "Mexer ou não na carteira depois do *1º turno*?", x: 240 },
  "prefixado-ou-ipca-em-ano-de-eleicao": { chamada: "Ano de eleição", titulo: "*Prefixado* ou *IPCA+*?", x: 300 },
  "voce-investe-ou-torce-politica-e-carteira": { chamada: "Política x carteira", titulo: "Você *investe* ou *torce*?", x: 200 },
  "copom-pode-parar-de-cortar-a-selic": { chamada: "IPCA 0,82% em setembro", titulo: "A Selic pode *parar de cair*", x: 260 },
  // Refeita com o Focus de 16/11 (era "Inflação 5,22%" / "...para *2026*"), por isso o `arquivo` novo.
  // Refeita com o Focus de 21/12/2026 (antes: 16/11, "Selic 2027: 12,75%" / "...para os *juros*").
  "relatorio-focus-o-que-o-mercado-espera": { chamada: "PIB 2027: 0,6%", titulo: "O que o mercado espera para *2027*", x: 220, arquivo: "relatorio-focus-o-que-o-mercado-espera-2026-12-21" },
  "bolha-dos-mares-do-sul-o-erro-de-newton": { chamada: "Até Newton perdeu", titulo: "A bolha que enganou *um gênio*", x: 320 },
  "a-ia-vai-substituir-o-planejador-financeiro": { chamada: "IA x planejador", titulo: "A IA vai cuidar do *seu dinheiro*?", x: 160, baixo: true },
  // A leva de 05/12/2026 (temas pedidos pelo Jefferson; texto próprio). Artes reaproveitadas.
  "novo-ministro-da-fazenda-o-que-fazer-com-a-carteira": { chamada: "Troca na Fazenda", titulo: "O que fazer com *a carteira*", x: 120, arte: "voce-investe-ou-torce-politica-e-carteira" },
  "quem-e-luiz-trabuco": { chamada: "Ministro em 2027", titulo: "Quem é *Luiz Trabuco*", x: 120, arte: "investir-pelo-btg-o-que-olhar-antes" },
  "quanto-vale-um-nome-para-o-mercado": { chamada: "Expectativa vira preço", titulo: "Quanto vale *um nome*", x: 160, arte: "eleicao-e-bolsa-por-que-algumas-acoes-reagem-mais" },
  "ajuste-fiscal-aprovado-resolve-a-divida-publica": { chamada: "LC 239/2026", titulo: "O ajuste resolve *a dívida*?", x: 160, arte: "divida-americana-por-que-os-juros-de-la-mexem-com-o-brasil" },
  "pib-do-brasil-o-que-e-como-ler": { chamada: "Indicadores", titulo: "Como ler *o PIB*", x: 160, arte: "producao-industrial-o-que-as-fabricas-dizem-sobre-os-juros" },
  "banco-central-o-que-e-funcoes": { chamada: "Selic, Pix e bancos", titulo: "O que faz *o Banco Central*", x: 160, arte: "copom-pode-parar-de-cortar-a-selic" },
  "irrf-o-que-e-como-calcular": { chamada: "Retido na fonte", titulo: "IRRF: *como calcular*", x: 160, arte: "a-ia-vai-substituir-o-planejador-financeiro" },
  "fmi-o-que-e-relacao-com-o-brasil": { chamada: "Fundo Monetário", titulo: "O FMI e *o Brasil*", x: 160, arte: "pib-dos-eua-por-que-a-maior-economia-mexe-com-o-seu-bolso" },
  "caged-o-que-e-como-ler": { chamada: "Emprego formal", titulo: "Caged e *os juros*", x: 160, arte: "payroll-o-emprego-americano-e-o-seu-dinheiro" },
  "como-investidores-de-alta-renda-pagam-menos-impostos": { chamada: "Dentro da lei", titulo: "Pagar *menos imposto*", x: 160, arte: "gestao-patrimonial-o-que-e-quem-precisa" },
  "empresa-offshore-o-que-e-como-e-tributada": { chamada: "Lei 14.754", titulo: "Offshore: *como é tributada*", x: 160, arte: "depois-do-primeiro-turno-renda-fixa-dolar-e-bolsa-americana" },
  "saida-fiscal-do-brasil-como-funciona": { chamada: "Morar fora", titulo: "Saída fiscal *do Brasil*", x: 160, arte: "bolha-dos-mares-do-sul-o-erro-de-newton" },
  "sucessao-patrimonial-o-que-e": { chamada: "Herança planejada", titulo: "Sucessão *patrimonial*", x: 160, arte: "gestao-patrimonial-o-que-e-quem-precisa" },
  "heranca-do-conjuge-e-o-novo-codigo-civil": { chamada: "Reforma do Código Civil", titulo: "A herança *do cônjuge*", x: 160, arte: "o-que-faz-um-consultor-de-investimentos-independente" },
  "carteira-previdenciaria-como-montar": { chamada: "PGBL ou VGBL", titulo: "Previdência que *trabalha*", x: 160, arte: "prefixado-ou-ipca-em-ano-de-eleicao" },
  "pce-eua-o-que-e-como-mexe-com-o-dolar": { chamada: "Inflação do Fed", titulo: "PCE e *o dólar*", x: 160, arte: "divida-americana-por-que-os-juros-de-la-mexem-com-o-brasil" },
  // A leva de 25/12/2026 (temas do Jefferson; texto próprio). Artes reaproveitadas.
  "fii-com-dividend-yield-alto-o-que-olhar-antes": { chamada: "DY de 14%?", titulo: "FII com dividendo alto: *o que olhar*", x: 240, arte: "consultoria-de-investimentos-em-sumare" },
  "estagflacao-no-brasil-o-que-e": { chamada: "PIB fraco, preço alto", titulo: "Estagflação: *o que é*", x: 160, arte: "vendas-no-varejo-o-que-o-consumo-diz-sobre-os-juros" },
  "erros-que-destroem-o-patrimonio": { chamada: "7 erros", titulo: "O que *destrói* o patrimônio", x: 320, arte: "bolha-dos-mares-do-sul-o-erro-de-newton" },
  "cdi-pode-perder-para-a-inflacao": { chamada: "Juro real", titulo: "O CDI pode *perder*?", x: 160, arte: "cdi-ganhou-de-tudo-desde-2021-e-agora" },
};

const W = 1600, H = 900;
const b64 = (f) => readFileSync(f).toString("base64");
const FONTE = b64(join(AQUI, "fonte", "dm-sans-latin.woff2"));
const FONTE_EXT = b64(join(AQUI, "fonte", "dm-sans-latin-ext.woff2"));
const LOGO = b64(join(RAIZ, "public", "marca", "logo-novare-branca.png"));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const realce = (s) => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");

function html({ chamada, titulo, x = 0, baixo = false }, arte) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:D;font-weight:100 1000;src:url(data:font/woff2;base64,${FONTE}) format("woff2");unicode-range:u+00??,u+2000-206f,u+2212}
@font-face{font-family:D;font-weight:100 1000;src:url(data:font/woff2;base64,${FONTE_EXT}) format("woff2");unicode-range:u+0100-02ba}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;background:#06121c;font-family:D,Arial,sans-serif}
#arte{position:absolute;top:0;left:${x}px;width:${W}px;height:${H}px;object-fit:cover}
/* escurece a coluna do texto e esconde a borda da arte empurrada */
#veu{position:absolute;inset:0;background:
  linear-gradient(90deg,#06121c 0,#06121c ${Math.max(0, x - 40)}px,rgba(6,18,28,.94) ${x + 160}px,rgba(6,18,28,.55) ${x + 560}px,rgba(6,18,28,0) ${x + 900}px),
  linear-gradient(0deg,rgba(6,18,28,.75) 0,rgba(6,18,28,0) 35%)}
#txt{position:absolute;left:92px;top:0;bottom:0;width:780px;display:flex;flex-direction:column;justify-content:${baixo ? "flex-end;padding-bottom:96px" : "center"};gap:34px}
#chamada{align-self:flex-start;background:#EC6B3A;color:#fff;font-weight:800;font-size:34px;letter-spacing:.06em;
  text-transform:uppercase;padding:12px 26px 13px;border-radius:999px;box-shadow:0 10px 40px rgba(236,107,58,.45)}
h1{color:#fff;font-weight:800;font-size:92px;line-height:1.02;letter-spacing:-.03em;text-wrap:balance;text-shadow:0 4px 30px rgba(0,0,0,.5)}
h1 em{font-style:normal;color:#FF9B6B}
#logo{position:absolute;left:92px;top:66px;height:46px}
#faixa{position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,#EC6B3A,#FF9B6B 40%,rgba(236,107,58,0))}
</style></head><body>
<img id="arte" src="data:image/webp;base64,${arte}">
<div id="veu"></div>
<img id="logo" src="data:image/png;base64,${LOGO}">
<div id="txt"><div id="chamada">${esc(chamada)}</div><h1>${realce(titulo)}</h1></div>
<div id="faixa"></div>
</body></html>`;
}

const pedidas = process.argv.slice(2);
const slugs = pedidas.length ? pedidas : Object.keys(CAPAS);
const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: W, height: H } });
for (const slug of slugs) {
  const capa = CAPAS[slug];
  const arte = join(AQUI, "arte", `${capa?.arte ?? slug}.webp`);
  if (!capa || !existsSync(arte)) throw new Error(`Sem texto ou sem arte para "${slug}"`);
  await pagina.setContent(html(capa, b64(arte)));
  await pagina.evaluate(() => document.fonts.ready);
  // o título não pode passar de 4 linhas nem invadir a faixa de baixo
  const altura = await pagina.evaluate(() => document.querySelector("#txt h1").getBoundingClientRect().height);
  if (altura > 92 * 1.02 * 4 + 4) throw new Error(`Título longo demais em "${slug}" (${Math.round(altura)}px)`);
  const png = await pagina.screenshot({ type: "png" });
  const saida = capa.arquivo ?? slug;
  await sharp(png).webp({ quality: 84 }).toFile(join(RAIZ, "public", "news", `${saida}.webp`));
  console.log("ok", saida);
}
await navegador.close();
