import { ImageResponse } from "next/og";
import { acharLinha, CLASSES, formatarPct, formatarPreco } from "@/lib/investimentos";
import { fontesDoCartao } from "@/lib/og-fonte";

/**
 * A prévia do link de UM ativo: logo, código, nome, preço e o dia.
 * Quem recebe "hub.novareapp.com.br/investimentos/ativo/PETR4" no WhatsApp já vê
 * a cotação antes de clicar. Os números são os da lista (cache de 15 min).
 *
 * Roda no Node (não no edge) porque lê o mesmo cache da B3 que as páginas.
 */
export const revalidate = 900;

const NAVY = "#1d3a5f";
const NAVY_FUNDO = "#0e1b2e";
const LARANJA = "#e8703a";
const CIANO = "#38bdf8";
const ALTA = "#34d399";
const QUEDA = "#f87171";

/** O logo vira data URL aqui: se a fonte falhar, o cartão sai com as iniciais em vez de quebrar. */
async function logoComoDataUrl(url: string | null) {
  if (!url) return null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(4000), next: { revalidate: 86400 } });
    if (!r.ok) return null;
    const tipo = r.headers.get("content-type") ?? "";
    if (!/image\/(png|jpe?g|svg\+xml)/.test(tipo)) return null;
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length > 300_000) return null; // logo gigante deixaria o cartão lento
    return `data:${tipo.split(";")[0]};base64,${b.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ ticker: string }> }) {
  const { ticker } = await params;
  const l = await acharLinha(ticker.replace(/\.png$/i, ""));
  if (!l) return new Response("não encontrado", { status: 404 });

  const c = CLASSES[l.classe];
  const [logo, marca] = await Promise.all([
    logoComoDataUrl(l.logo),
    logoComoDataUrl(`${new URL(req.url).origin}/marca/logo-novare-branca.png`),
  ]);
  // O gráfico de 12 meses (só para os mais negociados, que têm histórico).
  const h = l.historico ?? [];
  let linha: string | null = null;
  if (h.length >= 5) {
    const min = Math.min(...h), max = Math.max(...h), amp = max - min || 1;
    linha = h.map((v, i) => `${i ? "L" : "M"}${((i / (h.length - 1)) * 380).toFixed(1)} ${(150 - ((v - min) / amp) * 140 - 5).toFixed(1)}`).join(" ");
  }
  const preco = formatarPreco(l.preco, c.moeda);
  const dia = `${formatarPct(l.variacaoDiaPct)} hoje`;
  const etiqueta = `${c.curto} · ${l.grupo}`.slice(0, 44);
  const fontes = await fontesDoCartao(
    `${l.ticker}${preco}${dia}NOVARE${l.ticker.slice(0, 2)}`,
    `${l.nome}${etiqueta.toUpperCase()}12 meses: Dividendos 12m:0123456789+-,%·hub.novareapp.com.brúltimos 12 meses`,
  );
  const corLinha = (l.variacao12mPct ?? l.variacaoDiaPct) >= 0 ? ALTA : QUEDA;
  const sobe = l.variacaoDiaPct >= 0;
  const nome = l.nome.length > 42 ? `${l.nome.slice(0, 40).trimEnd()}…` : l.nome;
  const extras = [
    l.variacao12mPct !== null ? `12 meses: ${formatarPct(l.variacao12mPct)}` : null,
    l.dy12mPct !== null && l.dy12mPct > 0 ? `Dividendos 12m: ${formatarPct(l.dy12mPct, false)}` : null,
  ].filter(Boolean) as string[];

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: `linear-gradient(140deg, ${NAVY} 0%, ${NAVY_FUNDO} 100%)`,
          padding: 72,
          fontFamily: fontes.length ? "Jakarta" : "sans-serif",
          fontWeight: 500,
          color: "#ffffff",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -120,
            width: 620,
            height: 620,
            borderRadius: 999,
            background: `radial-gradient(circle, ${(sobe ? ALTA : QUEDA)}40, transparent 70%)`,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {marca ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={marca} height={46} style={{ height: 46 }} alt="" />
          ) : (
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 6, display: "flex" }}>NOVARE</div>
          )}
          <div
            style={{
              display: "flex",
              padding: "8px 20px",
              borderRadius: 999,
              border: `2px solid ${LARANJA}`,
              color: LARANJA,
              fontSize: 22,
              fontWeight: 500,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            {etiqueta}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <div
            style={{
              width: 150,
              height: 150,
              borderRadius: 32,
              background: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} width={150} height={150} style={{ objectFit: "contain" }} alt="" />
            ) : (
              <div style={{ fontSize: 56, fontWeight: 800, color: NAVY, display: "flex" }}>{l.ticker.slice(0, 2)}</div>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1, display: "flex" }}>{l.ticker}</div>
            {nome !== l.ticker && (
              <div style={{ marginTop: 12, fontSize: 34, color: "#ffffffb0", display: "flex" }}>{nome}</div>
            )}
          </div>
          {linha && (
            <div style={{ marginLeft: "auto", display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <svg width="380" height="150" viewBox="0 0 380 150">
                <path d={`${linha} L380 150 L0 150 Z`} fill={`${corLinha}22`} />
                <path d={linha} fill="none" stroke={corLinha} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              <div style={{ marginTop: 6, fontSize: 20, color: "#ffffff80", display: "flex" }}>últimos 12 meses</div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ fontSize: 72, fontWeight: 800, display: "flex" }}>{preco}</div>
            <div
              style={{
                display: "flex",
                padding: "10px 24px",
                borderRadius: 18,
                background: sobe ? "#34d39926" : "#f8717126",
                color: sobe ? ALTA : QUEDA,
                fontSize: 44,
                fontWeight: 800,
              }}
            >
              {dia}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 26 }}>
            <div style={{ fontSize: 28, color: "#ffffffc0", display: "flex" }}>{extras.join("   ·   ")}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{ height: 6, width: 70, borderRadius: 999, background: `linear-gradient(90deg, ${CIANO}, ${LARANJA})`, display: "flex" }}
              />
              <div style={{ fontSize: 24, color: "#ffffff90", display: "flex" }}>hub.novareapp.com.br</div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: fontes,
      // O padrão do ImageResponse é guardar por 1 ano; aqui o preço muda, então 15 min.
      headers: { "cache-control": "public, max-age=900, s-maxage=900, stale-while-revalidate=3600" },
    },
  );
}
