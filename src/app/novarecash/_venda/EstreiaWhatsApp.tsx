import { BadgeCheck, Camera, CheckCheck, MessageCircle, Mic, type LucideIcon } from "lucide-react";
import { RECURSOS } from "@/lib/novarecash/config";
import { statusRecurso } from "@/lib/novarecash/oferta";
import { LegendaExemplo } from "./TelasExemplo";

/**
 * A ESTREIA DO WHATSAPP EM GRANDE DESTAQUE (03/12/2026, pedido do Jefferson:
 * "aqui acho que merece um grande destaque"). Era um cartão branco pequeno no
 * "Vem aí"; virou um palco escuro com a conversa de exemplo ao lado.
 *
 * Só aparece enquanto o WhatsApp NÃO está no ar (`noAr: false` em config.ts).
 * Título, texto e data saem de `RECURSOS` — nada de data escrita à mão aqui.
 * ⚠️ CDC: é "estreia", nunca "incluso hoje". A conversa é ilustração com dados
 * de EXEMPLO e diz isso na legenda.
 *
 * 25/12/2026: O PALCO É DO TELEGRAM enquanto ele estiver no ar. O robô
 * (@NovareCashBot) funciona desde 15/11 e faz o mesmo que o WhatsApp faria;
 * a página não dizia. Agora o palco mostra o que JÁ funciona (Telegram, azul)
 * e o WhatsApp vira uma linha com o status de `RECURSOS` ("Em preparação"
 * enquanto não houver data). Telegram fora do ar? Volta o palco antigo.
 */

export const ZAP = RECURSOS.find((r) => r.chave === "whatsapp");
const TELEGRAM = RECURSOS.find((r) => r.chave === "telegram");

const JEITOS: { Icone: LucideIcon; titulo: string; texto: string }[] = [
  { Icone: MessageCircle, titulo: "Escreva", texto: "\"gastei 45 no mercado\"" },
  { Icone: Mic, titulo: "Mande um áudio", texto: "Fale como falaria com alguém de casa" },
  { Icone: Camera, titulo: "Fotografe a nota", texto: "O valor e o lugar saem da foto" },
];

const atraso = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export function EstreiaWhatsApp({ extratoNoAr }: { extratoNoAr: boolean }) {
  if (TELEGRAM?.noAr) return <PalcoTelegram />;
  if (!ZAP || ZAP.noAr) return null;
  const data = ZAP.liberaEm;

  return (
    <section data-revela className="px-4 py-16 sm:px-6 sm:py-20">
      <div
        className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] text-white shadow-[0_40px_80px_-40px_hsl(203_100%_2%/0.6)]"
        style={{
          background: [
            "radial-gradient(38rem 26rem at 88% 10%, hsl(145 63% 42% / 0.28), transparent 62%)",
            "radial-gradient(30rem 20rem at 0% 100%, hsl(42 74% 50% / 0.16), transparent 60%)",
            "linear-gradient(155deg, hsl(200 55% 8%) 0%, hsl(203 100% 3%) 100%)",
          ].join(","),
        }}
      >
        <div className="grid items-center gap-12 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="inline-flex items-center gap-2.5 rounded-full bg-emerald-400/12 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] sm:px-4 sm:text-xs sm:tracking-[0.14em] text-emerald-300 ring-1 ring-emerald-300/30">
              <span className="ncv-zap-pulso h-2 w-2 rounded-full bg-emerald-400" />
              {data ? `Estreia em ${data}` : "Estreia em breve"}
            </p>
            <h2 className="mt-5 font-display text-[2.3rem] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-6xl">
              Lançou no WhatsApp,
              <span className="block text-emerald-300">está no app.</span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">{ZAP.texto}</p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {JEITOS.map(({ Icone, titulo, texto }) => (
                <li key={titulo} className="rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                    <Icone className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className="mt-3 block font-semibold text-white">{titulo}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-white/60">{texto}</span>
                </li>
              ))}
            </ul>

            <p className="mt-8 flex items-start gap-2.5 rounded-2xl border border-ouro/30 bg-ouro/10 px-4 py-3 text-sm leading-relaxed text-white/85">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-ouro" />
              <span>
                <strong className="text-white">Entra na mesma assinatura, sem pagar a mais.</strong>
                {extratoNoAr && " Até lá, você lança à mão, e o orçamento e a IA já trabalham com isso."}
              </span>
            </p>
          </div>

          <figure className="mx-auto w-full max-w-[20rem]">
            <ConversaExemplo />
            <LegendaExemplo className="mt-4" />
          </figure>
        </div>
      </div>
    </section>
  );
}

/** O palco quando o Telegram está no ar: o que já funciona, com o WhatsApp numa linha só. */
function PalcoTelegram() {
  const zap = ZAP && !ZAP.noAr ? statusRecurso(ZAP).rotulo.toLowerCase() : null;
  return (
    <section data-revela className="px-4 py-16 sm:px-6 sm:py-20">
      <div
        className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] text-white shadow-[0_40px_80px_-40px_hsl(203_100%_2%/0.6)]"
        style={{
          background: [
            "radial-gradient(38rem 26rem at 88% 10%, hsl(200 85% 55% / 0.26), transparent 62%)",
            "radial-gradient(30rem 20rem at 0% 100%, hsl(42 74% 50% / 0.16), transparent 60%)",
            "linear-gradient(155deg, hsl(200 55% 8%) 0%, hsl(203 100% 3%) 100%)",
          ].join(","),
        }}
      >
        <div className="grid items-center gap-12 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="inline-flex items-center gap-2.5 rounded-full bg-sky-400/12 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-sky-300 ring-1 ring-sky-300/30 sm:px-4 sm:text-xs sm:tracking-[0.14em]">
              <span className="ncv-zap-pulso h-2 w-2 rounded-full bg-sky-400" />
              Já funciona · Telegram
            </p>
            <h2 className="mt-5 font-display text-[2.3rem] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-6xl">
              Lançou no Telegram,
              <span className="block text-sky-300">está no app.</span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">{TELEGRAM?.texto}</p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {JEITOS.map(({ Icone, titulo, texto }) => (
                <li key={titulo} className="rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
                    <Icone className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className="mt-3 block font-semibold text-white">{titulo}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-white/60">{texto}</span>
                </li>
              ))}
            </ul>

            <p className="mt-8 flex items-start gap-2.5 rounded-2xl border border-ouro/30 bg-ouro/10 px-4 py-3 text-sm leading-relaxed text-white/85">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-ouro" />
              <span>
                <strong className="text-white">Vem na assinatura, sem pagar a mais.</strong> Você liga o Telegram dentro do app, com um
                toque.
                {zap && ` No WhatsApp: ${zap}; quando ligar, entra na mesma assinatura.`}
              </span>
            </p>
          </div>

          <figure className="mx-auto w-full max-w-[20rem]">
            <ConversaExemplo canal="telegram" />
            <LegendaExemplo className="mt-4" />
          </figure>
        </div>
      </div>
    </section>
  );
}

/** A conversa desenhada (não é print): texto, áudio e foto, cada um lançado. */
function ConversaExemplo({ canal = "whatsapp" }: { canal?: "whatsapp" | "telegram" }) {
  const tg = canal === "telegram";
  return (
    <div
      role="img"
      aria-label={`Ilustração de uma conversa no ${tg ? "Telegram" : "WhatsApp"} com o NovareCash: a pessoa manda um texto, um áudio e a foto de uma nota, e cada gasto volta confirmado com a categoria.`}
      className="rounded-[2.6rem] bg-[hsl(203_60%_5%)] p-[7px] shadow-[0_40px_70px_-30px_hsl(145_63%_42%/0.45)] ring-1 ring-white/10"
    >
      <div className="overflow-hidden rounded-[2.2rem] bg-[hsl(200_30%_9%)]">
        <div className="flex items-center gap-2.5 bg-[hsl(200_30%_13%)] px-4 pb-3 pt-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[linear-gradient(140deg,hsl(42_74%_62%),hsl(36_78%_40%))] font-display text-xs font-bold text-noite">
            N
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold">{tg ? "NovareCash · robô" : "NovareCash"}</span>
            <span className={`block text-[10.5px] ${tg ? "text-sky-300" : "text-emerald-300"}`}>{tg ? "@NovareCashBot" : "online"}</span>
          </span>
        </div>

        <div className="space-y-2.5 px-3 py-4 text-[12px] leading-snug">
          <Eu d={0} tg={tg}>gastei 45 no mercado</Eu>
          <Lancado d={350} tg={tg} nome="Mercado" categoria="Alimentação" valor="R$ 45,00" />

          <Eu d={800} tg={tg}>
            <span className="inline-flex items-center gap-2 align-middle">
              <Mic className={`h-3.5 w-3.5 ${tg ? "text-sky-100" : "text-emerald-200"}`} />
              <span aria-hidden className="flex h-4 items-center gap-[2px]">
                {[5, 9, 14, 8, 12, 16, 10, 6, 11, 15, 7, 10, 5].map((h, i) => (
                  <span key={i} className="w-[2px] rounded-full bg-white/70" style={{ height: h }} />
                ))}
              </span>
              <span className="text-[10.5px] text-white/70">0:04</span>
            </span>
          </Eu>
          <Lancado d={1150} tg={tg} nome="Uber" categoria="Transporte" valor="R$ 23,90" />

          <Eu d={1600} tg={tg}>
            <span className="inline-flex items-center gap-2 align-middle">
              <Camera className={`h-3.5 w-3.5 ${tg ? "text-sky-100" : "text-emerald-200"}`} />
              Foto da nota
            </span>
          </Eu>
          <Lancado d={1950} tg={tg} nome="Farmácia" categoria="Saúde" valor="R$ 62,30" />
        </div>
      </div>
    </div>
  );
}

function Eu({ d, tg = false, children }: { d: number; tg?: boolean; children: React.ReactNode }) {
  return (
    <p style={atraso(d)} className={`ncv-zap-msg ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md px-3 py-2 text-white ${tg ? "bg-[hsl(204_70%_38%)]" : "bg-[hsl(158_70%_22%)]"}`}>
      {children}
      <CheckCheck className="ml-1.5 inline h-3 w-3 text-sky-300" />
    </p>
  );
}

function Lancado({ d, tg = false, nome, categoria, valor }: { d: number; tg?: boolean; nome: string; categoria: string; valor: string }) {
  return (
    <p style={atraso(d)} className="ncv-zap-msg w-fit max-w-[88%] rounded-2xl rounded-bl-md bg-[hsl(200_25%_17%)] px-3 py-2 text-white/90">
      <span className={`flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] ${tg ? "text-sky-300" : "text-emerald-300"}`}>
        <BadgeCheck className="h-3.5 w-3.5" />
        Lançado
      </span>
      <span className="mt-0.5 block">
        <strong className="text-white">{nome}</strong> · {valor}
      </span>
      <span className="block text-[10.5px] text-white/55">{categoria}</span>
    </p>
  );
}
