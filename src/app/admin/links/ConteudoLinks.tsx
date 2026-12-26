import { Check, Download, KeyRound, Mail, MessageCircle } from "lucide-react";
import {
  CONFERIDO_EM,
  CONTAS,
  FERRAMENTAS_HUB,
  FERRAMENTAS_SITE,
  LINKS_PUBLICOS,
  NUM_FERRAMENTAS,
  NUM_LINKS_PUBLICOS,
  PAINEIS,
  SITES,
  TODAS_AS_FERRAMENTAS,
  curto,
  mensagensWhatsApp,
  type ItemLink,
} from "@/lib/links-novare";
import { Hero } from "../pecas";
import { CopiarLink } from "../iscas/CopiarLink";
import { CopiarTexto } from "./CopiarTexto";

/**
 * O CONTEÚDO DA ABA LINKS (`/admin/links`) — sem a guarda, que fica no page.tsx.
 *
 * /admin/links — LINKS, ACESSOS E FERRAMENTAS (26/12/2026).
 *
 * O PDF "Links, acessos e ferramentas" dentro do painel: o mesmo conteúdo
 * (vem de `lib/links-novare.ts`, a fonte única dos dois), com botão de copiar
 * em cada link, as quatro mensagens prontas do WhatsApp e o PDF para baixar.
 *
 * ⚠️ SÓ O PAPEL ADMIN. A página mostra os e-mails de login dos sócios e o
 * endereço de todos os painéis — `equipe` recebe 404, como no Suporte.
 */

const SECOES = [
  { id: "acessos", rotulo: "Acessos" },
  { id: "sites", rotulo: "Sites" },
  { id: "paineis", rotulo: "Painéis" },
  { id: "links", rotulo: "Links públicos" },
  { id: "ferramentas", rotulo: "Ferramentas" },
  { id: "whatsapp", rotulo: "WhatsApp" },
];

function Titulo({ id, num, titulo, sub }: { id: string; num: string; titulo: string; sub: string }) {
  return (
    <div id={id} className="flex scroll-mt-28 items-start gap-3">
      <span className="font-display text-2xl font-bold leading-none text-accent">{num}</span>
      <div>
        <h2 className="font-display text-xl font-semibold leading-tight text-primary">{titulo}</h2>
        <p className="mt-0.5 text-sm text-slate-500">{sub}</p>
      </div>
    </div>
  );
}

function Icone({ item, cheio = false }: { item: Pick<ItemLink, "Icone">; cheio?: boolean }) {
  const { Icone: I } = item;
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cheio ? "bg-primary text-white" : "bg-primary/[0.07] text-primary"}`}>
      <I className="h-[18px] w-[18px]" strokeWidth={1.9} />
    </span>
  );
}

function CartaoLink({ item }: { item: ItemLink }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-border bg-white p-4 shadow-[0_1px_2px_rgb(16_24_40/0.05)]">
      <Icone item={item} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-primary">{item.nome}</p>
        <p className="mt-0.5 text-sm leading-snug text-slate-500">{item.texto}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="break-all text-xs font-semibold text-accent-strong hover:underline">
            {curto(item.url)}
          </a>
        </div>
      </div>
      <CopiarLink url={item.url} nome={item.nome} />
    </div>
  );
}

export function ConteudoLinks() {
  const mensagens = mensagensWhatsApp();

  return (
    <div className="space-y-8">
      <Hero
        etiqueta="Painel da Novare"
        titulo="Links e acessos"
        metricas={[
          { valor: SITES.length, rotulo: "sites no ar" },
          { valor: PAINEIS.length, rotulo: "acessos da equipe" },
          { valor: NUM_LINKS_PUBLICOS, rotulo: "links públicos" },
          { valor: NUM_FERRAMENTAS, rotulo: "ferramentas grátis" },
        ]}
        acao={
          <a href="/admin/links/pdf" target="_blank" rel="noopener" className="btn-claro shrink-0">
            <Download className="h-4 w-4" strokeWidth={2.2} /> Baixar o PDF
          </a>
        }
      >
        Tudo o que a Novare tem no ar, o mesmo conteúdo do PDF: os sites, os acessos da equipe, os links para mandar a clientes e as ferramentas grátis. Conferido no ar em {CONFERIDO_EM}.
      </Hero>

      {/* Atalhos no topo: a página é longa e quem abre quase sempre vem atrás de uma parte só. */}
      <nav aria-label="Partes da página" className="flex flex-wrap gap-2">
        {SECOES.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-primary/40">
            {s.rotulo}
          </a>
        ))}
      </nav>

      {/* 01 · ACESSOS */}
      <section className="space-y-4">
        <Titulo id="acessos" num="01" titulo="Seus acessos" sub="Um login só vale para todos os painéis da Novare." />
        <div className="grid gap-3 md:grid-cols-2">
          {CONTAS.map((c) => (
            <div key={c.email} className="cartao-cp p-5">
              <div className="flex items-center gap-3">
                <Icone item={c} cheio />
                <div>
                  <p className="font-semibold text-primary">{c.titulo}</p>
                  <p className="text-xs text-slate-500">{c.sub}</p>
                </div>
              </div>
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-primary/[0.06] px-3.5 py-2.5 font-semibold text-primary">
                <Mail className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span className="break-all">{c.email}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.entra.map((e) => (
                  <span key={e} className="rounded-full border border-primary/15 px-2.5 py-0.5 text-2xs font-semibold text-primary">
                    {e}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 rounded-2xl border border-primary/10 bg-primary/[0.04] p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <KeyRound className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </span>
          <div className="text-sm leading-relaxed text-slate-700">
            <p className="font-semibold text-primary">Senha</p>
            <p>É a que cada um cadastrou. Por segurança, ninguém da equipe consegue ver a senha de ninguém, nem quem cuida do sistema.</p>
            <ol className="mt-3 grid gap-2 sm:grid-cols-3">
              {[
                <>Abra <a href="/login" className="font-semibold text-accent-strong hover:underline">hub.novareapp.com.br/login</a></>,
                <>Toque em <b>Esqueci minha senha</b></>,
                <>Abra o e-mail e crie a senha nova</>,
              ].map((passo, i) => (
                <li key={i} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-2xs font-bold text-white">{i + 1}</span>
                  <span>{passo}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-slate-500">A senha nova vale para todos os painéis. O e-mail de recuperação foi testado em {CONFERIDO_EM} e chegou.</p>
          </div>
        </div>
      </section>

      {/* 02 · SITES */}
      <section className="space-y-4">
        <Titulo id="sites" num="02" titulo="Os sites" sub="Os três estão no ar, com cadeado de segurança ativo." />
        <div className="grid gap-3 md:grid-cols-3">
          {SITES.map((s) => (
            <div key={s.url} className="cartao-cp flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <Icone item={s} />
                <CopiarLink url={s.url} nome={s.nome} />
              </div>
              <p className="mt-3 font-semibold text-primary">{s.nome}</p>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-accent-strong hover:underline">
                {curto(s.url)}
              </a>
              <p className="mt-2 text-sm leading-snug text-slate-500">{s.texto}</p>
              <ul className="mt-3 space-y-1">
                {s.tem.map((t) => (
                  <li key={t} className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Check className="h-3.5 w-3.5 text-accent" strokeWidth={2.4} /> {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 03 · PAINÉIS */}
      <section className="space-y-4">
        <Titulo id="paineis" num="03" titulo="Painéis da equipe" sub="Uso interno. Todos pedem login, com a conta de administrador." />
        <div className="grid gap-2.5">
          {PAINEIS.map((p) => (
            <CartaoLink key={p.url} item={p} />
          ))}
        </div>
        <p className="text-xs text-slate-500">
          O acesso de administrador está confirmado no Painel do Hub, no NovareCash e no Diagnóstico. Se algum painel do site principal não abrir, o Franklin libera.
        </p>
      </section>

      {/* 04 · LINKS PÚBLICOS */}
      <section className="space-y-5">
        <Titulo id="links" num="04" titulo="Links públicos" sub="Estes podem ser mandados para clientes." />
        {LINKS_PUBLICOS.map((g) => (
          <div key={g.grupo} className="space-y-2.5">
            <h3 className="text-2xs font-bold uppercase tracking-[0.14em] text-accent-strong">{g.grupo}</h3>
            <div className="grid gap-2.5 md:grid-cols-2">
              {g.itens.map((i) => (
                <CartaoLink key={i.url} item={i} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* 05 · FERRAMENTAS */}
      <section className="space-y-5">
        <Titulo id="ferramentas" num="05" titulo="Ferramentas grátis" sub={`${NUM_FERRAMENTAS} calculadoras, sem cadastro.`} />
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary px-5 py-4 text-white">
          <div>
            <p className="font-display text-lg font-semibold">Todas as ferramentas do Hub em um lugar</p>
            <a href={TODAS_AS_FERRAMENTAS} target="_blank" rel="noopener noreferrer" className="text-sm text-white/70 hover:underline">
              {curto(TODAS_AS_FERRAMENTAS)}
            </a>
          </div>
          <CopiarLink url={TODAS_AS_FERRAMENTAS} nome="todas as ferramentas" />
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {[...FERRAMENTAS_HUB, { grupo: "No site principal", Icone: FERRAMENTAS_SITE[0].Icone, itens: FERRAMENTAS_SITE }].map((g) => (
            <div key={g.grupo} className="cartao-cp p-5">
              <h3 className="flex items-center gap-2 border-b-2 border-accent/70 pb-2 font-semibold text-primary">
                {g.Icone && <g.Icone className="h-4 w-4" strokeWidth={2} />} {g.grupo}
              </h3>
              <ul className="divide-y divide-dashed divide-border">
                {g.itens.map((i) => (
                  <li key={i.url} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <a href={i.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-slate-800 hover:text-primary hover:underline">
                        {i.nome}
                      </a>
                      <p className="text-xs leading-snug text-slate-500">{i.texto}</p>
                    </div>
                    <CopiarLink url={i.url} nome={i.nome} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 06 · WHATSAPP */}
      <section className="space-y-4">
        <Titulo id="whatsapp" num="06" titulo="Mensagens prontas para o WhatsApp" sub="Quatro blocos, um de cada vez. Os dois primeiros são só para a equipe." />
        <div className="grid gap-3 md:grid-cols-2">
          {mensagens.map((m) => (
            <div key={m.titulo} className="cartao-cp p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 font-semibold text-primary">
                  <MessageCircle className="h-4 w-4" strokeWidth={2} /> {m.titulo}
                </p>
                <CopiarTexto texto={m.texto} rotulo={m.titulo} />
              </div>
              <details className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5">
                <summary className="cursor-pointer text-xs font-semibold text-slate-600">Ver a mensagem</summary>
                <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-slate-700">{m.texto}</pre>
              </details>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
