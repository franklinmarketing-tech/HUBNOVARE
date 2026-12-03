import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Ban,
  Banknote,
  CalendarClock,
  Landmark,
  MessageCircle,
  Receipt,
  Repeat,
  Sparkles,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { getPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";
import { brl } from "@/lib/calculos";
import { PLANOS } from "@/lib/novarecash/config";
import { planoPelosNomes, prazoPelosNomes } from "@/lib/novarecash/plano-pelo-nome";
import {
  alertas,
  completarDias,
  montarClientes,
  porMes,
  resumir,
  ROTULO_TIPO,
  separarDinheiro,
  tipoDoEvento,
  vendasPorDia,
  type Cliente,
  type PainelRaw,
} from "@/lib/novarecash/painel";
import { BarrasPorDia, FaltaRodarSql, Hero, Numero, PERIODOS, SeletorDePeriodo, variacaoPct } from "../pecas";
import { ComoLer, ListaAlerta, ListaClientes, NovoAcesso } from "./PainelCliente";

export const metadata = { title: "NovareCash · gestão" };
export const dynamic = "force-dynamic";

/**
 * /admin/novarecash — O PAINEL DE GESTÃO DO NOVARECASH (03/12/2026).
 *
 * Era só a lista de assinantes; virou o lugar de controlar o produto pago:
 *   • VISÃO GERAL — quanto entrou (bruto, taxa, coprodução, líquido, estornos),
 *     receita recorrente, ticket, vendas por mês, planos, origem das vendas;
 *   • CLIENTES — quem comprou, com busca, filtros, ficha e CSV;
 *   • USO — quem entra, quem conecta banco, IA e WhatsApp;
 *   • GESTÃO — o que pede ação (vai sair, pagou e não usa, reconquista…) e o
 *     registro das ações manuais;
 *   • DIÁRIO — os avisos crus da Kiwify/Hotmart, para conferir compra que não liberou.
 *
 * Tudo vem de UMA chamada: `ncash_painel()` (`supabase/novarecash_painel_admin.sql`).
 * As contas moram em `lib/novarecash/painel.ts` (testadas sem banco).
 *
 * ⚠️ R$ SÓ PARA O ADMIN: para a equipe o banco manda os valores nulos, e a
 * tela troca os cartões de dinheiro por contagens.
 */

const ABAS = [
  { chave: "visao", rotulo: "Visão geral" },
  { chave: "clientes", rotulo: "Clientes" },
  { chave: "uso", rotulo: "Uso" },
  { chave: "gestao", rotulo: "Gestão" },
  { chave: "diario", rotulo: "Diário" },
] as const;
type Aba = (typeof ABAS)[number]["chave"];

const LEITORES = { plano: planoPelosNomes, prazo: prazoPelosNomes };
const DIA = 86_400_000;
const data = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—";
const dinheiro = (n: number | null | undefined) => (n === null || n === undefined ? "—" : brl(n));
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");

export default async function AdminNovareCashPage({
  searchParams,
}: {
  searchParams: Promise<{ aba?: string; dias?: string }>;
}) {
  const perfil = await getPerfil();
  if (!perfil) redirect("/login?proximo=/admin/novarecash");
  if (perfil.role !== "admin" && perfil.role !== "equipe") notFound();

  const sp = await searchParams;
  const aba: Aba = (ABAS.find((a) => a.chave === sp.aba)?.chave ?? "visao") as Aba;
  const dias = PERIODOS.some((p) => p.dias === Number(sp.dias)) ? Number(sp.dias) : 30;

  const supabase = await createClient();
  const { data: bruto, error } = await supabase.rpc("ncash_painel", { p_dias: dias });

  if (error || !bruto) {
    return (
      <div className="space-y-6">
        <Hero etiqueta="Painel da Novare" titulo="NovareCash" />
        <FaltaRodarSql erro={error?.message ?? "sem resposta"} arquivo="novarecash_painel_admin.sql" />
      </div>
    );
  }

  const raw = bruto as PainelRaw;
  const souAdmin = raw.papel === "admin";
  const agora = new Date(raw.agora);
  const fim = agora.getTime() + 1;
  const inicio = fim - dias * DIA;
  const dinheiroTodo = separarDinheiro(raw.eventos, LEITORES);
  const clientes = montarClientes(raw, LEITORES, dinheiroTodo);
  const comAcesso = clientes.filter((c) => c.temAcesso);
  const mrr = comAcesso.reduce((s, c) => s + (c.mrr ?? 0), 0);
  const avisos = alertas(clientes, agora.getTime());
  const pendencias = avisos.pagouSemAcesso.length + avisos.vaoSair.length + avisos.garantiaSemUso.length;

  const href = (a: Aba) => `/admin/novarecash?aba=${a}&dias=${dias}`;

  return (
    <div className="space-y-6">
      <Hero
        etiqueta="Painel da Novare"
        titulo="NovareCash"
        destaque={{ valor: comAcesso.length, rotulo: "clientes com acesso hoje" }}
        metricas={[
          souAdmin
            ? { valor: dinheiro(mrr), rotulo: "Receita recorrente/mês" }
            : { valor: clientes.filter((c) => c.situacao === "ativa").length, rotulo: "Assinaturas ativas" },
          { valor: avisos.vaoSair.length, rotulo: "Vão sair" },
          { valor: avisos.semConta.length + avisos.garantiaSemUso.length, rotulo: "Pagaram e não usam" },
          { valor: clientes.length, rotulo: "Já passaram por aqui" },
        ]}
        acao={souAdmin ? <NovoAcesso /> : undefined}
      >
        Vendas pela Kiwify, uso do app e o que pede ação, num lugar só. O acesso abre e fecha sozinho com os avisos da
        Kiwify; o que for feito à mão aqui fica registrado.
      </Hero>

      {/* ⚠️ ABAS E PERÍODO NO TOPO, com a bolinha de escolha. */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Seções do NovareCash" className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-white p-1.5 shadow-sm">
          {ABAS.map((a) => {
            const ativa = a.chave === aba;
            return (
              <Link
                key={a.chave}
                href={href(a.chave)}
                aria-current={ativa ? "page" : undefined}
                className={`flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  ativa ? "bg-primary text-white" : "text-muted-foreground hover:bg-slate-100 hover:text-primary"
                }`}
              >
                <span
                  aria-hidden
                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 ${ativa ? "border-white" : "border-slate-300"}`}
                >
                  {ativa && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                {a.rotulo}
                {a.chave === "gestao" && pendencias > 0 && (
                  <span className={`rounded-full px-1.5 text-2xs tabular-nums ${ativa ? "bg-white/20" : "bg-destructive/10 text-destructive"}`}>
                    {pendencias}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        {(aba === "visao" || aba === "uso") && <SeletorDePeriodo base="/admin/novarecash" dias={dias} extra={`&aba=${aba}`} />}
      </div>

      {aba === "visao" && (
        <VisaoGeral
          raw={raw}
          souAdmin={souAdmin}
          dinheiroTodo={dinheiroTodo}
          clientes={clientes}
          inicio={inicio}
          fim={fim}
          dias={dias}
          agora={agora}
          mrr={mrr}
        />
      )}
      {aba === "clientes" && <ListaClientes clientes={clientes} souAdmin={souAdmin} />}
      {aba === "uso" && <Uso raw={raw} clientes={clientes} dias={dias} agora={agora} />}
      {aba === "gestao" && <Gestao raw={raw} souAdmin={souAdmin} avisos={avisos} />}
      {aba === "diario" && <Diario raw={raw} souAdmin={souAdmin} />}
    </div>
  );
}

/* ═══ VISÃO GERAL ═══════════════════════════════════════════════════════ */
function VisaoGeral({
  raw,
  souAdmin,
  dinheiroTodo,
  clientes,
  inicio,
  fim,
  dias,
  agora,
  mrr,
}: {
  raw: PainelRaw;
  souAdmin: boolean;
  dinheiroTodo: ReturnType<typeof separarDinheiro>;
  clientes: Cliente[];
  inicio: number;
  fim: number;
  dias: number;
  agora: Date;
  mrr: number;
}) {
  const r = resumir(dinheiroTodo, raw.eventos, inicio, fim);
  const antes = resumir(dinheiroTodo, raw.eventos, inicio - dias * DIA, inicio);
  const total = resumir(dinheiroTodo, raw.eventos, 0, fim);
  const meses = porMes(dinheiroTodo, agora, 12);
  const comAcesso = clientes.filter((c) => c.temAcesso);
  const periodo = PERIODOS.find((p) => p.dias === dias)?.rotulo ?? `${dias} dias`;

  // Planos × prazo de quem tem acesso hoje.
  const grade = PLANOS.map((p) => {
    const doPlano = comAcesso.filter((c) => c.planoChave === p.chave);
    return {
      nome: p.nome,
      mensal: doPlano.filter((c) => !c.cortesia && c.prazo === "mensal").length,
      anual: doPlano.filter((c) => !c.cortesia && c.prazo === "anual").length,
      cortesia: doPlano.filter((c) => c.cortesia).length,
      mrr: doPlano.reduce((s, c) => s + (c.mrr ?? 0), 0),
    };
  });

  // De onde vieram as vendas novas do período (utm_source) e como pagaram.
  const novas = dinheiroTodo.pagamentos.filter((p) => p.novo && Date.parse(p.quando) >= inicio && Date.parse(p.quando) < fim);
  const contar = (xs: string[]) =>
    [...xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const origens = contar(novas.map((p) => p.origem?.trim() || "Direto / sem UTM"));
  const metodos = contar(
    dinheiroTodo.pagamentos
      .filter((p) => Date.parse(p.quando) >= inicio && Date.parse(p.quando) < fim)
      .map((p) => (/pix/i.test(p.metodo ?? "") ? "Pix" : /boleto/i.test(p.metodo ?? "") ? "Boleto" : /card|cred|cart/i.test(p.metodo ?? "") ? "Cartão" : "Outro")),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Números de <strong className="text-foreground">{periodo}</strong>, comparados com o período anterior.
        </p>
        <ComoLer titulo="Como ler os números do NovareCash">
          <p><strong>Bruto</strong>: o que os clientes pagaram (o valor cobrado na Kiwify).</p>
          <p><strong>Taxa</strong>: o que a Kiwify fica. <strong>Coprodução</strong>: a parte do sócio coprodutor, que a Kiwify já separa.</p>
          <p><strong>Líquido</strong>: o que fica para a Novare. <strong>Estornos</strong> (reembolso e chargeback) saem do líquido no período em que aconteceram.</p>
          <p><strong>Receita recorrente/mês (MRR)</strong>: quanto entra por mês se todo mundo ativo renovar. O anual entra dividido por 12. Quem cancelou ainda usa até o fim, mas não conta.</p>
          <p><strong>Venda nova</strong> é o primeiro pagamento de cada e-mail; os seguintes são <strong>renovação</strong>.</p>
          <p><strong>Taxa de reembolso</strong>: reembolsos e chargebacks do período sobre as vendas novas do período.</p>
        </ComoLer>
      </div>

      {souAdmin ? (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Numero rotulo="Faturamento bruto" valor={dinheiro(r.bruto)} variacao={variacaoPct(r.bruto ?? 0, antes.bruto ?? 0)} Icone={Banknote} tom="destaque" />
            <Numero
              rotulo="Líquido Novare"
              valor={dinheiro(r.liquidoFinal)}
              detalhe="já sem taxa, coprodução e estornos"
              variacao={variacaoPct(r.liquidoFinal ?? 0, antes.liquidoFinal ?? 0)}
              Icone={Wallet}
              tom="destaque"
            />
            <Numero rotulo="Receita recorrente/mês" valor={dinheiro(mrr)} detalhe="se todos os ativos renovarem" Icone={Repeat} />
            <Numero rotulo="Ticket médio" valor={dinheiro(r.ticketMedio)} detalhe={`${r.pagamentos} pagamentos`} Icone={Receipt} />
          </section>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Numero rotulo="Vendas novas" valor={r.vendasNovas} variacao={variacaoPct(r.vendasNovas, antes.vendasNovas)} Icone={UserPlus} />
            <Numero rotulo="Renovações" valor={r.renovacoes} Icone={Repeat} />
            <Numero
              rotulo="Reembolsos/chargebacks"
              valor={r.estornos}
              detalhe={`${dinheiro(r.estornosBruto)} · ${r.taxaReembolso === null ? "—" : `${Math.round(r.taxaReembolso)}%`} das vendas`}
              Icone={Ban}
              tom={r.estornos > 0 ? "atencao" : "normal"}
            />
            <Numero rotulo="Cancelaram a renovação" valor={r.cancelamentos} Icone={CalendarClock} tom={r.cancelamentos > 0 ? "atencao" : "normal"} />
          </section>

          <section className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <div className="cartao-cp p-5">
              <h2 className="font-display text-base font-semibold text-primary">Do bruto ao líquido · {periodo}</h2>
              <dl className="mt-3 divide-y divide-border/60 text-sm">
                <Linha rotulo="Bruto (clientes pagaram)" valor={dinheiro(r.bruto)} forte />
                <Linha rotulo="− Taxa da Kiwify" valor={dinheiro(r.taxas)} negativo />
                <Linha rotulo="− Coprodução" valor={dinheiro(r.coproducao)} negativo />
                <Linha rotulo="= Líquido das vendas" valor={dinheiro(r.liquido)} forte />
                <Linha rotulo="− Estornos (reembolso/chargeback)" valor={dinheiro(r.estornosLiquido)} negativo />
                <Linha rotulo="= Fica para a Novare" valor={dinheiro(r.liquidoFinal)} forte azul />
              </dl>
              <p className="mt-3 text-2xs text-muted-foreground">
                Desde o início: {dinheiro(total.bruto)} bruto · {dinheiro(total.liquidoFinal)} líquido · {total.vendasNovas} vendas.
              </p>
            </div>
            <BarrasMensais meses={meses} />
          </section>
        </>
      ) : (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Numero rotulo="Vendas novas" valor={r.vendasNovas} variacao={variacaoPct(r.vendasNovas, antes.vendasNovas)} Icone={UserPlus} tom="destaque" />
          <Numero rotulo="Renovações" valor={r.renovacoes} Icone={Repeat} />
          <Numero rotulo="Reembolsos/chargebacks" valor={r.estornos} Icone={Ban} tom={r.estornos > 0 ? "atencao" : "normal"} />
          <Numero rotulo="Cancelaram a renovação" valor={r.cancelamentos} Icone={CalendarClock} />
        </section>
      )}

      <BarrasPorDia dados={vendasPorDia(dinheiroTodo.pagamentos, inicio, fim)} rotulo="vendas novas" />

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="cartao-cp overflow-x-auto p-5">
          <h2 className="font-display text-base font-semibold text-primary">Quem tem acesso hoje, por plano</h2>
          <table className="mt-3 w-full min-w-[26rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-2 font-semibold">Plano</th>
                <th className="py-2 pr-2 text-right font-semibold">Mensal</th>
                <th className="py-2 pr-2 text-right font-semibold">Anual</th>
                <th className="py-2 pr-2 text-right font-semibold">Cortesia</th>
                {souAdmin && <th className="py-2 text-right font-semibold">MRR</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {grade.map((g) => (
                <tr key={g.nome}>
                  <td className="py-2 pr-2 font-medium text-primary">{g.nome}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{g.mensal}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{g.anual}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{g.cortesia}</td>
                  {souAdmin && <td className="py-2 text-right tabular-nums">{dinheiro(g.mrr)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="cartao-cp space-y-4 p-5">
          <Ranking titulo={`De onde vieram as vendas · ${periodo}`} itens={origens} vazio="Nenhuma venda nova no período." />
          <Ranking titulo="Forma de pagamento" itens={metodos} vazio="Nenhum pagamento no período." />
        </div>
      </section>
    </div>
  );
}

function Linha({ rotulo, valor, forte, negativo, azul }: { rotulo: string; valor: string; forte?: boolean; negativo?: boolean; azul?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className={forte ? "font-semibold text-foreground" : "text-muted-foreground"}>{rotulo}</dt>
      <dd className={`tabular-nums ${azul ? "font-display text-lg font-bold text-primary" : forte ? "font-semibold" : ""} ${negativo && valor !== "—" ? "text-destructive" : ""}`}>
        {valor}
      </dd>
    </div>
  );
}

function Ranking({ titulo, itens, vazio }: { titulo: string; itens: [string, number][]; vazio: string }) {
  const total = itens.reduce((s, [, n]) => s + n, 0);
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{titulo}</h3>
      {itens.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">{vazio}</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {itens.slice(0, 6).map(([nome, n]) => (
            <li key={nome} className="text-sm">
              <div className="flex justify-between gap-2">
                <span className="truncate">{nome}</span>
                <span className="tabular-nums text-muted-foreground">
                  {n} · {pct(n, total)}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(n / total) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Faturamento líquido por mês (12 meses), em barras. Mês negativo (estorno maior que venda) fica vermelho. */
function BarrasMensais({ meses }: { meses: ReturnType<typeof porMes> }) {
  const maximo = Math.max(1, ...meses.map((m) => Math.abs(m.liquido)));
  const nome = (m: string) => {
    const [a, mes] = m.split("-");
    return `${["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][Number(mes) - 1]}/${a.slice(2)}`;
  };
  return (
    <div className="cartao-cp p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-base font-semibold text-primary">Líquido por mês</h2>
        <span className="text-2xs text-muted-foreground">últimos 12 meses</span>
      </div>
      <div className="mt-4 flex h-40 items-end gap-1.5" role="img" aria-label="Faturamento líquido por mês">
        {meses.map((m) => (
          <div key={m.mes} className="group relative flex h-full flex-1 flex-col justify-end">
            <div
              className={`w-full rounded-t ${m.liquido < 0 ? "bg-destructive" : m.liquido > 0 ? "bg-[linear-gradient(180deg,hsl(215_50%_34%),hsl(215_52%_24%))]" : "bg-slate-100"}`}
              style={{ height: `${Math.max(2, (Math.abs(m.liquido) / maximo) * 100)}%` }}
            />
            <span className="pointer-events-none absolute -top-10 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-primary px-2 py-1 text-2xs font-semibold text-white shadow-md group-hover:block">
              {nome(m.mes)}: {brl(m.liquido)} · {m.vendas} vendas{m.estornos ? ` · ${m.estornos} estornos` : ""}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {meses.map((m) => (
          <span key={m.mes} className="flex-1 text-center text-[10px] text-muted-foreground">
            {nome(m.mes).split("/")[0]}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ═══ USO ═══════════════════════════════════════════════════════════════ */
function Uso({ raw, clientes, dias, agora }: { raw: PainelRaw; clientes: Cliente[]; dias: number; agora: Date }) {
  const com = clientes.filter((c) => c.temAcesso);
  const ha = (iso: string | null, d: number) => !!iso && agora.getTime() - Date.parse(iso) <= d * DIA;
  const ativos7 = com.filter((c) => ha(c.ultimo_acesso, 7)).length;
  const ativos30 = com.filter((c) => ha(c.ultimo_acesso, 30)).length;
  const comBanco = com.filter((c) => c.bancos > 0).length;
  const comZap = com.filter((c) => c.whatsapp).length;
  const semConta = com.filter((c) => c.ativacao === "sem_conta").length;
  const semUso = com.filter((c) => c.ativacao === "sem_uso").length;

  // Open Finance por banco: conectou × não terminou × falhou.
  const bancos = new Map<string, { ok: number; pendente: number; falha: number }>();
  for (const s of raw.openfinance) {
    const b = bancos.get(s.banco) ?? { ok: 0, pendente: 0, falha: 0 };
    if (s.status === "connected") b.ok += Number(s.n);
    else if (s.status === "pending") b.pendente += Number(s.n);
    else b.falha += Number(s.n);
    bancos.set(s.banco, b);
  }
  const listaBancos = [...bancos.entries()].sort((a, b) => b[1].ok + b[1].falha + b[1].pendente - (a[1].ok + a[1].falha + a[1].pendente));

  const quemMaisUsa = [...com].sort((a, b) => b.lancamentos_30d - a.lancamentos_30d).slice(0, 10);

  return (
    <div className="space-y-6">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Numero rotulo="Entraram em 7 dias" valor={ativos7} detalhe={`${pct(ativos7, com.length)} de quem tem acesso`} Icone={Activity} tom="destaque" />
        <Numero rotulo="Entraram em 30 dias" valor={ativos30} detalhe={pct(ativos30, com.length)} Icone={Users} />
        <Numero rotulo="Com banco conectado" valor={comBanco} detalhe={pct(comBanco, com.length)} Icone={Landmark} />
        <Numero rotulo="WhatsApp ligado" valor={comZap} detalhe={pct(comZap, com.length)} Icone={MessageCircle} />
      </section>
      <section className="grid gap-3 sm:grid-cols-2">
        <Numero rotulo="Pagaram e nunca criaram a conta" valor={semConta} Icone={AlertTriangle} tom={semConta ? "atencao" : "normal"} />
        <Numero rotulo="Entraram, mas não usam" valor={semUso} detalhe="sem lançamento e sem banco" Icone={AlertTriangle} tom={semUso ? "atencao" : "normal"} />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <BarrasPorDia dados={completarDias(raw.ia_dia, dias, agora)} rotulo="perguntas à IA" />
        <BarrasPorDia dados={completarDias(raw.whatsapp_dia, dias, agora)} rotulo="mensagens no WhatsApp" />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="cartao-cp overflow-x-auto p-5">
          <h2 className="font-display text-base font-semibold text-primary">Conexões com banco · {dias} dias</h2>
          <p className="text-xs text-muted-foreground">Tentativas pelo Open Finance. Muita falha num banco só costuma ser instabilidade dele.</p>
          {listaBancos.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Nenhuma tentativa no período.</p>
          ) : (
            <table className="mt-3 w-full min-w-[24rem] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2 pr-2 font-semibold">Banco</th>
                  <th className="py-2 pr-2 text-right font-semibold">Conectou</th>
                  <th className="py-2 pr-2 text-right font-semibold">Não terminou</th>
                  <th className="py-2 text-right font-semibold">Falhou</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {listaBancos.map(([nome, b]) => (
                  <tr key={nome}>
                    <td className="py-2 pr-2">{nome}</td>
                    <td className="py-2 pr-2 text-right tabular-nums text-primary">{b.ok}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{b.pendente}</td>
                    <td className={`py-2 text-right tabular-nums ${b.falha ? "font-semibold text-destructive" : ""}`}>{b.falha}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="cartao-cp p-5">
          <h2 className="font-display text-base font-semibold text-primary">Quem mais usa · 30 dias</h2>
          {quemMaisUsa.every((c) => c.lancamentos_30d === 0) ? (
            <p className="mt-3 text-sm text-slate-500">Ninguém lançou nada nos últimos 30 dias.</p>
          ) : (
            <ol className="mt-3 space-y-1.5 text-sm">
              {quemMaisUsa
                .filter((c) => c.lancamentos_30d > 0)
                .map((c, i) => (
                  <li key={c.email} className="flex justify-between gap-2">
                    <span className="truncate">
                      <span className="mr-1.5 tabular-nums text-muted-foreground">{i + 1}.</span>
                      {c.nomeFinal || c.email}
                    </span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                      {c.lancamentos_30d} lanç. · {c.ia30d} IA
                    </span>
                  </li>
                ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}

/* ═══ GESTÃO ════════════════════════════════════════════════════════════ */
function Gestao({ raw, souAdmin, avisos }: { raw: PainelRaw; souAdmin: boolean; avisos: ReturnType<typeof alertas> }) {
  const ACAO: Record<string, string> = { dias: "Deu dias", plano: "Trocou plano", cortar: "Cortou acesso" };
  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-2">
        <ListaAlerta
          titulo="Pagou e está sem acesso"
          explicacao="Pagamento aprovado nos últimos 30 dias, sem estorno, e a pessoa hoje não entra. Confira no Diário se o aviso chegou."
          clientes={avisos.pagouSemAcesso}
          souAdmin={souAdmin}
          tom="atencao"
          detalhe={(c) => `pagou ${data(c.ultimoPagamento?.quando)}`}
        />
        <ListaAlerta
          titulo="Vão sair"
          explicacao="Cancelaram a renovação ou estão com cobrança atrasada. Ainda usam até a data — dá tempo de conversar."
          clientes={avisos.vaoSair}
          souAdmin={souAdmin}
          tom="atencao"
          detalhe={(c) => `${c.situacao === "atrasada" ? "atrasada" : "cancelou"} · até ${data(c.expira_em)}`}
        />
        <ListaAlerta
          titulo="Na garantia e sem usar"
          explicacao="Compraram nos últimos 7 dias e ainda não lançaram nada nem conectaram banco. É quem mais pede reembolso: vale um oi."
          clientes={avisos.garantiaSemUso}
          souAdmin={souAdmin}
          tom="atencao"
          detalhe={(c) => `comprou ${data(c.ultimoPagamento?.quando)}`}
        />
        <ListaAlerta
          titulo="Nunca criaram a conta"
          explicacao="Têm acesso, mas não há conta no Hub com esse e-mail. Às vezes compraram com outro e-mail."
          clientes={avisos.semConta}
          souAdmin={souAdmin}
          detalhe={(c) => `desde ${data(c.primeiraCompra)}`}
        />
        <ListaAlerta
          titulo="Sumiram"
          explicacao="Têm acesso, mas não entram há mais de 30 dias."
          clientes={avisos.sumiram}
          souAdmin={souAdmin}
          detalhe={(c) => `último acesso ${data(c.ultimo_acesso)}`}
        />
        <ListaAlerta
          titulo="Reconquista"
          explicacao="Saíram nos últimos 90 dias (venceu, cancelou ou reembolsou)."
          clientes={avisos.reconquista}
          souAdmin={souAdmin}
          detalhe={(c) => `saiu ${data(c.expira_em ?? c.atualizado_em)}`}
        />
      </section>

      {souAdmin && (
        <section className="cartao-cp p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-primary">Registro de ações manuais</h2>
          <p className="text-sm text-slate-500">Tudo que foi feito à mão no acesso: quem, quando e por quê.</p>
          {raw.log.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">Nenhuma ação manual ainda.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[44rem] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-2 pr-2 font-semibold">Quando</th>
                    <th className="py-2 pr-2 font-semibold">Quem fez</th>
                    <th className="py-2 pr-2 font-semibold">Cliente</th>
                    <th className="py-2 pr-2 font-semibold">O quê</th>
                    <th className="py-2 font-semibold">Motivo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {raw.log.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2 pr-2 tabular-nums">
                        {new Date(l.feito_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}
                      </td>
                      <td className="py-2 pr-2 text-xs">{l.autor_email ?? "—"}</td>
                      <td className="py-2 pr-2 text-xs">{l.email}</td>
                      <td className="py-2 pr-2">
                        {ACAO[l.acao] ?? l.acao}
                        {l.acao === "dias" && l.dias ? ` (+${l.dias})` : ""}
                        {l.acao === "plano" ? ` ${l.plano_antes ?? "—"} → ${l.plano_depois}` : ""}
                        <span className="block text-xs text-muted-foreground">
                          vale até {data(l.expira_antes)} → {data(l.expira_depois)}
                        </span>
                      </td>
                      <td className="py-2 text-xs">{l.motivo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

/* ═══ DIÁRIO ════════════════════════════════════════════════════════════ */
function Diario({ raw, souAdmin }: { raw: PainelRaw; souAdmin: boolean }) {
  const lista = raw.eventos.slice(0, 150);
  return (
    <section className="cartao-cp p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <h2 className="font-display text-lg font-semibold text-primary">Avisos da Kiwify/Hotmart</h2>
      </div>
      <p className="text-sm text-slate-500">
        Cada aviso que chegou, do mais novo ao mais antigo. Se uma compra não liberou, confira aqui se o aviso chegou.
      </p>
      {lista.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">Nenhum aviso recebido ainda.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-2 font-semibold">Recebido</th>
                <th className="py-2 pr-2 font-semibold">Aviso</th>
                <th className="py-2 pr-2 font-semibold">Pessoa</th>
                <th className="py-2 pr-2 font-semibold">Plano</th>
                {souAdmin && <th className="py-2 text-right font-semibold">Valor</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {lista.map((e) => {
                const tipo = tipoDoEvento(e.evento);
                const ruim = tipo === "reembolso" || tipo === "chargeback";
                return (
                  <tr key={e.id}>
                    <td className="py-2 pr-2 tabular-nums">
                      {new Date(e.recebido_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}
                    </td>
                    <td className="py-2 pr-2">
                      <span className={ruim ? "font-semibold text-destructive" : tipo === "pagamento" ? "font-semibold text-primary" : ""}>
                        {ROTULO_TIPO[tipo]}
                      </span>
                      <span className="block font-mono text-2xs text-muted-foreground">
                        {e.plataforma} · {e.evento.replace(/^KIWIFY:/, "")}
                      </span>
                    </td>
                    <td className="py-2 pr-2 text-xs">
                      {e.nome && <span className="block font-medium text-foreground">{e.nome}</span>}
                      {e.email ?? "sem e-mail"}
                    </td>
                    <td className="py-2 pr-2 text-xs">{e.plano_nome ?? "—"}</td>
                    {souAdmin && (
                      <td className={`py-2 text-right tabular-nums ${ruim ? "text-destructive" : ""}`}>
                        {e.bruto === null ? "—" : `${ruim ? "−" : ""}${brl(e.bruto)}`}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
