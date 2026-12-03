import { Check, Download, Monitor, RefreshCw, ShieldCheck, Smartphone, Users, type LucideIcon } from "lucide-react";

/**
 * ONDE FUNCIONA + A GARANTIA (03/12/2026, pedido do Jefferson: "se possível
 * repaginar esta tela"). Eram quatro cartões brancos iguais e uma faixa bege;
 * agora os aparelhos aparecem desenhados (computador e celular com a MESMA
 * conta) e a garantia ganha um selo de verdade, com o que ela cobre.
 *
 * Os aparelhos são ilustração em HTML (nada de imagem) com dados de EXEMPLO.
 * Lucro/sobra em azul/ouro, nunca verde (padrão da casa).
 */

type Item = { Icone: LucideIcon; titulo: string; texto: string };

export function OndeFuncionaGarantia({
  compartilhadaNoAr,
  garantiaDias,
  peloWhatsApp,
}: {
  compartilhadaNoAr: boolean;
  garantiaDias: number;
  peloWhatsApp: boolean;
}) {
  const itens: Item[] = [
    { Icone: Smartphone, titulo: "No celular", texto: "Feito primeiro para a tela pequena: lançar um gasto leva segundos." },
    { Icone: Monitor, titulo: "No computador", texto: "A mesma conta, com espaço para ver o mês inteiro de uma vez." },
    {
      Icone: Download,
      titulo: "Instala como app",
      texto: "No navegador do celular, toque em \"Adicionar à tela inicial\". Abre como app, sem loja.",
    },
    ...(compartilhadaNoAr
      ? [
          {
            Icone: Users,
            titulo: "Para o casal ou a família",
            texto: "Quem divide as contas vê e lança no mesmo NovareCash, com uma assinatura só.",
          },
        ]
      : []),
  ];

  return (
    <section data-revela className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      {/* ── Onde funciona ── */}
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="order-2 lg:order-1">
          <Aparelhos />
          <p className="mt-4 text-center text-2xs font-medium text-muted-foreground">Ilustração com dados de exemplo</p>
        </div>

        <div className="order-1 lg:order-2">
          <p className="chapeu text-ouro-forte">Onde funciona</p>
          <h2 className="titulo-cp mt-3 text-3xl sm:text-[2.6rem]">
            Uma conta. <span className="block text-ouro-forte">No celular e no computador.</span>
          </h2>
          <ul className="mt-8 divide-y divide-border">
            {itens.map(({ Icone, titulo, texto }) => (
              <li key={titulo} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(140deg,hsl(42_74%_62%/0.22),hsl(42_74%_62%/0.08))] text-ouro-forte ring-1 ring-ouro/25">
                  <Icone className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span>
                  <span className="block font-display text-lg font-semibold text-primary">{titulo}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{texto}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── A garantia ── */}
      <div
        className="relative isolate mt-16 overflow-hidden rounded-[2rem] p-7 text-white sm:mt-20 sm:p-12"
        style={{
          background: [
            "radial-gradient(30rem 18rem at 0% 0%, hsl(42 74% 62% / 0.30), transparent 60%)",
            "linear-gradient(150deg, hsl(200 55% 9%) 0%, hsl(203 100% 3%) 100%)",
          ].join(","),
        }}
      >
        <div className="grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-12">
          <Selo dias={garantiaDias} />
          <div className="text-center md:text-left">
            <p className="chapeu text-ouro">Risco zero</p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-[2.6rem]">
              Você tem {garantiaDias} dias para decidir
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/75 md:mx-0">
              Assine e use à vontade. Não era para você? Peça o reembolso em até {garantiaDias} dias
              {peloWhatsApp ? " falando com a equipe no WhatsApp" : " pela Kiwify, onde a compra é feita"}, e o valor
              volta inteiro.
            </p>
            <ul className="mt-6 flex flex-col items-center gap-x-6 gap-y-2.5 text-sm font-medium text-white/90 sm:flex-row sm:flex-wrap md:items-start">
              {["O valor volta inteiro", "Sem precisar explicar o motivo", peloWhatsApp ? "Direto no WhatsApp" : "Pedido pela Kiwify"].map(
                (t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ouro text-noite">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {t}
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** O selo redondo da garantia, com o texto correndo em volta. */
function Selo({ dias }: { dias: number }) {
  return (
    <div className="relative mx-auto h-40 w-40 shrink-0 sm:h-44 sm:w-44" aria-hidden>
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
        <defs>
          <path id="ncv-selo-arco" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
          <linearGradient id="ncv-selo-ouro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="hsl(42 80% 70%)" />
            <stop offset="1" stopColor="hsl(36 78% 40%)" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="96" fill="url(#ncv-selo-ouro)" />
        <circle cx="100" cy="100" r="62" fill="hsl(203 100% 4%)" />
        <circle cx="100" cy="100" r="88" fill="none" stroke="hsl(203 100% 4% / 0.35)" strokeDasharray="2 4" />
        {/* `textLength` = a volta inteira (2π·78 ≈ 490): o texto fecha o círculo sem sobrepor. */}
        <text fontSize="13" fontWeight="700" fill="hsl(203 100% 4%)">
          <textPath href="#ncv-selo-arco" textLength="486" lengthAdjust="spacing">
            {`REEMBOLSO INTEGRAL · GARANTIA DE ${dias} DIAS · `}
          </textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <ShieldCheck className="h-6 w-6 text-ouro" />
        <span className="mt-1 font-display text-4xl font-bold leading-none text-white">{dias}</span>
        <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ouro">dias</span>
      </div>
    </div>
  );
}

/** Computador e celular com a mesma conta aberta (desenho em HTML). */
function Aparelhos() {
  const barras = [38, 52, 44, 70, 58, 82, 64];
  return (
    <div role="img" aria-label="Ilustração do NovareCash aberto no computador e no celular, com a mesma conta." className="relative mx-auto max-w-xl pb-10 pr-3 sm:pr-10">
      {/* computador */}
      <div className="rounded-t-2xl bg-[hsl(203_60%_5%)] p-2.5 pb-3 shadow-[0_30px_60px_-30px_hsl(203_100%_2%/0.55)] ring-1 ring-black/10">
        <div className="aspect-[16/10] overflow-hidden rounded-lg bg-noite-2 p-4 text-white">
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-semibold">
              Novare<span className="text-ouro">Cash</span>
            </p>
            <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] font-semibold text-white/70">Novembro</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { r: "Entrou", v: "R$ 6.200" },
              { r: "Saiu", v: "R$ 4.960" },
              { r: "Sobrou", v: "R$ 1.240", destaque: true },
            ].map(({ r, v, destaque }) => (
              <div key={r} className={`rounded-lg px-2.5 py-2 ring-1 ${destaque ? "bg-ouro/12 ring-ouro/30" : "bg-white/[0.04] ring-white/10"}`}>
                <p className="text-[9px] uppercase tracking-[0.1em] text-white/50">{r}</p>
                <p className={`mt-0.5 font-display text-[13px] font-semibold tabular-nums ${destaque ? "text-ouro" : ""}`}>{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex h-[38%] items-end gap-1.5 rounded-lg bg-white/[0.03] px-3 pb-2 pt-3 ring-1 ring-white/5">
            {barras.map((h, i) => (
              <span
                key={i}
                className={`flex-1 rounded-t ${i === barras.length - 1 ? "bg-ouro" : "bg-sky-400/45"}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mx-[-6%] h-3 rounded-b-xl bg-[linear-gradient(180deg,hsl(210_10%_78%),hsl(210_8%_62%))]" />

      {/* celular na frente */}
      <div className="absolute -bottom-2 right-0 w-[28%] min-w-[6.25rem] sm:w-[34%] sm:min-w-[7.5rem] rounded-[1.6rem] bg-[hsl(203_60%_5%)] p-[5px] shadow-[0_24px_50px_-18px_hsl(203_100%_2%/0.6)] ring-1 ring-ouro/25">
        <div className="rounded-[1.35rem] bg-noite-2 px-3 pb-4 pt-5 text-white">
          <span className="mx-auto block h-1 w-8 rounded-full bg-white/15" />
          <p className="mt-2 font-display text-[11px] font-semibold">
            Novare<span className="text-ouro">Cash</span>
          </p>
          <div className="mt-2 rounded-xl bg-ouro/12 px-2 py-1.5 ring-1 ring-ouro/25">
            <p className="text-[8px] uppercase tracking-[0.1em] text-white/55">Sobrou</p>
            <p className="font-display text-[13px] font-semibold tabular-nums text-ouro">R$ 1.240</p>
          </div>
          {[70, 45, 85].map((w, i) => (
            <span key={i} className="mt-2 block h-1.5 rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-sky-400/60" style={{ width: `${w}%` }} />
            </span>
          ))}
        </div>
      </div>

      {/* selo de sincronia */}
      <span className="absolute -top-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-primary shadow-md ring-1 ring-black/5">
        <RefreshCw className="h-3.5 w-3.5 text-ouro-forte" />
        A mesma conta nos dois
      </span>
    </div>
  );
}
