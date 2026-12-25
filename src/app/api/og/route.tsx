import { ImageResponse } from "next/og";
import { fontesDoCartao } from "@/lib/og-fonte";

/**
 * A imagem de compartilhamento, desenhada na hora, para toda página que não tem
 * capa própria em `public/og/` (as calculadoras, Ações, FIIs, Indicadores...).
 *
 * As 57 ferramentas dividiam um `/og.png` só; aqui o cartão sai do próprio título
 * da rota, então ferramenta nova nasce com a sua sem ninguém desenhar nada.
 *
 * 25/12/2026: redesenhado no visual das capas novas (`scripts/gerar-capas.mjs`) —
 * noite, grade, luzes, logo, título com degradê e selo de grátis —, a pedido do
 * Jefferson ("mais dinâmico e futurista").
 *
 * Uso: `/api/og?t=Salário Líquido&s=Quanto cai na conta&c=Ferramenta&g=0`
 *   t = título · s = linha de apoio · c = etiqueta (opcional) · g=0 tira o selo "Grátis".
 * Montado por `lib/compartilhar.ts` (`urlCartao`).
 */
export const runtime = "edge";

const FUNDO = "#06101d";
const LARANJA = "#e8703a";
const CIANO = "#38bdf8";

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const titulo = (searchParams.get("t") ?? "Novare Workspace").slice(0, 80);
  const sub = (searchParams.get("s") ?? "Ferramenta gratuita, sem cadastro").slice(0, 120);
  const chapeu = (searchParams.get("c") ?? "Ferramenta grátis").slice(0, 40);
  const comSelo = searchParams.get("g") !== "0";

  // O logo vem do próprio site; se falhar, o nome em texto entra no lugar.
  let logo: string | null = null;
  try {
    const r = await fetch(`${origin}/marca/logo-novare-branca.png`);
    if (r.ok) {
      const b = new Uint8Array(await r.arrayBuffer());
      let s = "";
      for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
      logo = `data:image/png;base64,${btoa(s)}`;
    }
  } catch {}

  // A última palavra do título ganha o degradê, como nas capas grandes.
  const partes = titulo.split(" ");
  const fim = partes.length > 1 ? partes.pop()! : "";
  const comeco = partes.join(" ");
  const tamanho = titulo.length > 30 ? 62 : 76;

  // O "painel de vidro" à direita: barras e linha de tendência só de enfeite.
  const barras = [38, 52, 44, 66, 58, 80, 72, 96];
  const selo = "Grátis · sem cadastro";
  const fontes = await fontesDoCartao(
    `${titulo}${selo}R$ 0NOVARE`,
    `${sub}${chapeu.toUpperCase()}hub.novareapp.com.brNovare`,
  );

  return new ImageResponse(
    (
      <div style={{ height: "100%", width: "100%", display: "flex", background: FUNDO, fontFamily: fontes.length ? "Jakarta" : "sans-serif", fontWeight: 500, color: "#fff", position: "relative" }}>
        <div style={{ position: "absolute", top: -220, right: -160, width: 760, height: 760, borderRadius: 999, background: `radial-gradient(circle, ${LARANJA}40, transparent 65%)` }} />
        <div style={{ position: "absolute", bottom: -300, left: -200, width: 760, height: 760, borderRadius: 999, background: `radial-gradient(circle, ${CIANO}2e, transparent 65%)` }} />

        {/* Painel de vidro, inclinado */}
        <div style={{ position: "absolute", right: 60, top: 150, width: 330, height: 330, borderRadius: 28, border: "1px solid #ffffff30", background: "linear-gradient(160deg, #ffffff1c, #ffffff06)", display: "flex", flexDirection: "column", padding: 30, transform: "rotate(-6deg)" }}>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#ffffff40" }} />
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#ffffff40" }} />
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#ffffff40" }} />
          </div>
          <div style={{ marginTop: 26, display: "flex", alignItems: "flex-end", gap: 12, height: 170 }}>
            {barras.map((h, i) => (
              <div key={i} style={{ width: 24, height: `${h}%`, borderRadius: 8, background: i === barras.length - 1 ? `linear-gradient(180deg, ${LARANJA}, #f59e0b)` : `linear-gradient(180deg, ${CIANO}, ${CIANO}33)` }} />
            ))}
          </div>
          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ width: "80%", height: 12, borderRadius: 99, background: "#ffffff38" }} />
            <div style={{ width: "55%", height: 12, borderRadius: 99, background: "#ffffff22" }} />
          </div>
        </div>
        <div style={{ position: "absolute", right: 300, top: 96, padding: "12px 22px", borderRadius: 16, border: "1px solid #ffffff30", background: "#ffffff14", fontSize: 24, fontWeight: 800, display: "flex" }}>
          {comSelo ? "R$ 0" : "Novare"}
        </div>

        {/* Texto */}
        <div style={{ position: "absolute", left: 64, top: 56, bottom: 56, width: 700, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} height={46} style={{ height: 46 }} alt="" />
          ) : (
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 6, display: "flex" }}>NOVARE</div>
          )}

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, border: `1.5px solid ${CIANO}66`, background: `${CIANO}14`, color: "#7dd3fc", fontSize: 18, fontWeight: 500, letterSpacing: 3, textTransform: "uppercase" }}>
                <div style={{ width: 9, height: 9, borderRadius: 99, background: CIANO }} />
                {chapeu}
              </div>
            </div>
            <div style={{ marginTop: 22, display: "flex", flexWrap: "wrap", fontSize: tamanho, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2 }}>
              {comeco && <span style={{ marginRight: 18 }}>{comeco}</span>}
              <span style={{ backgroundImage: `linear-gradient(90deg, ${CIANO}, ${LARANJA})`, backgroundClip: "text", color: "transparent" }}>{fim || titulo}</span>
            </div>
            <div style={{ marginTop: 20, fontSize: 28, lineHeight: 1.3, color: "#ffffffb8", display: "flex", maxWidth: 640 }}>{sub}</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {comSelo && (
              <div style={{ display: "flex", padding: "13px 24px", borderRadius: 14, background: `linear-gradient(90deg, ${LARANJA}, #f59e0b)`, color: "#1b0d03", fontSize: 24, fontWeight: 800 }}>
                {selo}
              </div>
            )}
            <div style={{ fontSize: 22, color: "#ffffff8c", display: "flex" }}>hub.novareapp.com.br</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: fontes },
  );
}
