"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, CalendarPlus, Download, Gift, Loader2, Mail, MessageCircle, Repeat, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { brl } from "@/lib/calculos";
import { linkWhatsApp } from "@/lib/lead-whatsapp";
import {
  clientesCsv,
  ROTULO_ATIVACAO,
  ROTULO_SITUACAO,
  type Cliente,
  type Situacao,
} from "@/lib/novarecash/painel";
import { CAMPO, Campo, Janela } from "../Janela";

/**
 * A PARTE QUE SE MEXE DO PAINEL DO NOVARECASH — lista com busca e filtros,
 * a ficha de cada cliente e as ações manuais (só admin).
 *
 * ⚠️ AÇÃO MANUAL PASSA PELO BANCO (`ncash_admin_acao`), que confere o papel,
 * exige motivo e grava o antes/depois em `ncash_admin_log`. Esconder o botão
 * da equipe aqui é conforto; quem barra de verdade é a função.
 */

/** O campo do painel sem o `w-full`: filtro lado a lado, não empilhado. */
const SELETOR = `${CAMPO.replace("w-full ", "")} w-auto`;
const NOME_PLANO: Record<string, string> = { essencial: "Essencial", plus: "Plus", premium: "Premium" };
const data = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—";
const haQuanto = (iso: string | null | undefined) => {
  if (!iso) return "nunca";
  const d = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  return d <= 0 ? "hoje" : d === 1 ? "ontem" : `há ${d} dias`;
};
const dinheiro = (n: number | null | undefined) => (n === null || n === undefined ? "—" : brl(n));

const COR_SITUACAO: Record<Situacao, string> = {
  ativa: "bg-primary/10 text-primary",
  cancelada: "bg-warning/15 text-foreground",
  atrasada: "bg-warning/15 text-foreground",
  encerrada: "bg-slate-100 text-slate-600",
  reembolsada: "bg-destructive/10 text-destructive",
  chargeback: "bg-destructive/10 text-destructive",
};

export function Selo({ situacao, cortesia }: { situacao: Situacao; cortesia?: boolean }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span className={`rounded-full px-2 py-0.5 text-2xs font-semibold ${COR_SITUACAO[situacao]}`}>
        {ROTULO_SITUACAO[situacao]}
      </span>
      {cortesia && situacao !== "encerrada" && (
        <span className="rounded-full bg-accent/12 px-2 py-0.5 text-2xs font-semibold text-accent-strong">Cortesia</span>
      )}
    </span>
  );
}

/* ═══ BOTÃO DE ESCOLHA COM BOLINHA (filtros no topo) ═════════════════════ */
function Opcao({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`flex min-h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
        ativo ? "bg-primary text-white" : "text-muted-foreground hover:bg-slate-100 hover:text-primary"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border-2 ${ativo ? "border-white" : "border-slate-300"}`}
      >
        {ativo && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
      {children}
    </button>
  );
}

type FiltroSituacao = "acesso" | "ativa" | "saindo" | "fora" | "cortesia" | "todos";
const FILTROS: { chave: FiltroSituacao; rotulo: string; passa: (c: Cliente) => boolean }[] = [
  { chave: "acesso", rotulo: "Com acesso", passa: (c) => c.temAcesso },
  { chave: "ativa", rotulo: "Ativas", passa: (c) => c.situacao === "ativa" },
  { chave: "saindo", rotulo: "Vão sair", passa: (c) => c.temAcesso && (c.situacao === "cancelada" || c.situacao === "atrasada") },
  { chave: "fora", rotulo: "Saíram", passa: (c) => !c.temAcesso },
  { chave: "cortesia", rotulo: "Cortesia", passa: (c) => c.cortesia },
  { chave: "todos", rotulo: "Todos", passa: () => true },
];

type Ordem = "recentes" | "valor" | "acesso" | "vence";

/* ═══ A LISTA DE CLIENTES ════════════════════════════════════════════════ */
export function ListaClientes({ clientes, souAdmin }: { clientes: Cliente[]; souAdmin: boolean }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroSituacao>("acesso");
  const [plano, setPlano] = useState<string>("todos");
  const [prazo, setPrazo] = useState<string>("todos");
  const [ordem, setOrdem] = useState<Ordem>("recentes");
  const [aberto, setAberto] = useState<string | null>(null);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const passa = FILTROS.find((f) => f.chave === filtro)!.passa;
    const filtrada = clientes.filter(
      (c) =>
        passa(c) &&
        (plano === "todos" || c.planoChave === plano) &&
        (prazo === "todos" || (prazo === "cortesia" ? c.cortesia : c.prazo === prazo)) &&
        (!q ||
          c.email.includes(q) ||
          (c.nomeFinal ?? "").toLowerCase().includes(q) ||
          (c.telefoneFinal ?? "").replace(/\D/g, "").includes(q.replace(/\D/g, "") || "\u0000")),
    );
    const t = (iso: string | null | undefined) => (iso ? Date.parse(iso) : 0);
    return filtrada.sort((a, b) =>
      ordem === "valor"
        ? (b.totalPago ?? 0) - (a.totalPago ?? 0)
        : ordem === "acesso"
          ? t(b.ultimo_acesso) - t(a.ultimo_acesso)
          : ordem === "vence"
            ? (t(a.expira_em) || Infinity) - (t(b.expira_em) || Infinity)
            : t(b.ultimoPagamento?.quando ?? b.primeiraCompra) - t(a.ultimoPagamento?.quando ?? a.primeiraCompra),
    );
  }, [clientes, busca, filtro, plano, prazo, ordem]);

  function baixarCsv() {
    const blob = new Blob([clientesCsv(lista, souAdmin)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `novarecash-clientes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const atual = clientes.find((c) => c.email === aberto) ?? null;

  return (
    <section className="space-y-3">
      {/* ⚠️ FILTROS NO TOPO, com a bolinha de escolha visível. */}
      <div className="space-y-2 rounded-2xl border border-border bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[14rem] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, e-mail ou telefone"
              className={`${CAMPO} pl-9`}
              aria-label="Buscar cliente"
            />
          </label>
          <select value={plano} onChange={(e) => setPlano(e.target.value)} className={SELETOR} aria-label="Plano">
            <option value="todos">Todos os planos</option>
            <option value="essencial">Essencial</option>
            <option value="plus">Plus</option>
            <option value="premium">Premium</option>
          </select>
          <select value={prazo} onChange={(e) => setPrazo(e.target.value)} className={SELETOR} aria-label="Prazo">
            <option value="todos">Mensal e anual</option>
            <option value="mensal">Mensal</option>
            <option value="anual">Anual</option>
            <option value="cortesia">Cortesia</option>
          </select>
          <select value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)} className={SELETOR} aria-label="Ordem">
            <option value="recentes">Compra mais recente</option>
            {souAdmin && <option value="valor">Quem mais pagou</option>}
            <option value="acesso">Acesso mais recente</option>
            <option value="vence">Vence primeiro</option>
          </select>
          <button
            type="button"
            onClick={baixarCsv}
            className="flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-white px-3.5 text-xs font-semibold text-primary hover:border-primary/40"
          >
            <Download className="h-4 w-4" /> CSV
          </button>
        </div>
        <div role="group" aria-label="Situação" className="flex gap-1 overflow-x-auto">
          {FILTROS.map((f) => (
            <Opcao key={f.chave} ativo={filtro === f.chave} onClick={() => setFiltro(f.chave)}>
              {f.rotulo}
              <span className="tabular-nums opacity-70">{clientes.filter(f.passa).length}</span>
            </Opcao>
          ))}
        </div>
      </div>

      <div className="cartao-cp overflow-x-auto p-0">
        {lista.length === 0 ? (
          <p className="p-6 text-sm text-slate-600">Ninguém com esses filtros.</p>
        ) : (
          <table className="w-full min-w-[52rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-4 py-2.5 font-semibold">Cliente</th>
                <th className="px-2 py-2.5 font-semibold">Situação</th>
                <th className="px-2 py-2.5 font-semibold">Plano</th>
                {souAdmin && <th className="px-2 py-2.5 text-right font-semibold">Pago</th>}
                <th className="px-2 py-2.5 font-semibold">Vale até</th>
                <th className="px-2 py-2.5 font-semibold">Último acesso</th>
                <th className="px-4 py-2.5 font-semibold">Uso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {lista.map((c) => (
                <tr
                  key={c.email}
                  onClick={() => setAberto(c.email)}
                  className="cursor-pointer transition-colors hover:bg-primary/[0.03]"
                >
                  <td className="px-4 py-2.5">
                    <button type="button" className="text-left" onClick={() => setAberto(c.email)}>
                      <span className="block font-medium text-primary">{c.nomeFinal || "—"}</span>
                      <span className="block text-xs text-slate-500">{c.email}</span>
                    </button>
                  </td>
                  <td className="px-2 py-2.5">
                    <Selo situacao={c.situacao} cortesia={c.cortesia} />
                  </td>
                  <td className="px-2 py-2.5">
                    {NOME_PLANO[c.planoChave]}
                    <span className="block text-xs text-slate-500">{c.cortesia ? "cortesia" : c.prazo ?? "—"}</span>
                  </td>
                  {souAdmin && (
                    <td className="px-2 py-2.5 text-right tabular-nums">
                      {dinheiro(c.totalPago)}
                      <span className="block text-xs text-slate-500">
                        {c.pagamentos.length} {c.pagamentos.length === 1 ? "pagamento" : "pagamentos"}
                      </span>
                    </td>
                  )}
                  <td className="px-2 py-2.5 tabular-nums">{data(c.expira_em)}</td>
                  <td className="px-2 py-2.5">{c.user_id ? haQuanto(c.ultimo_acesso) : "sem conta"}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">
                    <span className="block">
                      {c.bancos} {c.bancos === 1 ? "banco" : "bancos"} · {c.lancamentos} lanç.
                    </span>
                    <span className={c.ativacao === "usando" ? "text-primary" : "font-semibold text-accent-strong"}>
                      {ROTULO_ATIVACAO[c.ativacao]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-2xs text-muted-foreground">
        {lista.length} de {clientes.length}. Clique numa linha para abrir a ficha.
      </p>

      {atual && <FichaCliente cliente={atual} souAdmin={souAdmin} aoFechar={() => setAberto(null)} />}
    </section>
  );
}

/* ═══ UMA LISTA CURTA QUE PEDE AÇÃO (aba Gestão) ═════════════════════════ */
export function ListaAlerta({
  titulo,
  explicacao,
  clientes,
  souAdmin,
  detalhe,
  tom = "normal",
}: {
  titulo: string;
  explicacao: string;
  clientes: Cliente[];
  souAdmin: boolean;
  detalhe: (c: Cliente) => string;
  tom?: "normal" | "atencao";
}) {
  const [aberto, setAberto] = useState<string | null>(null);
  const atual = clientes.find((c) => c.email === aberto) ?? null;
  return (
    <section className="cartao-cp p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-base font-semibold text-primary">{titulo}</h3>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
            clientes.length && tom === "atencao" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
          }`}
        >
          {clientes.length}
        </span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{explicacao}</p>
      {clientes.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Ninguém aqui agora.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border/60">
          {clientes.slice(0, 30).map((c) => (
            <li key={c.email}>
              <button
                type="button"
                onClick={() => setAberto(c.email)}
                className="flex w-full flex-wrap items-center justify-between gap-2 py-2 text-left text-sm hover:text-primary"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium text-primary">{c.nomeFinal || c.email}</span>
                  {c.nomeFinal && <span className="block truncate text-xs text-slate-500">{c.email}</span>}
                </span>
                <span className="text-xs text-slate-600">{detalhe(c)}</span>
              </button>
            </li>
          ))}
          {clientes.length > 30 && (
            <li className="py-2 text-xs text-muted-foreground">e mais {clientes.length - 30} na aba Clientes.</li>
          )}
        </ul>
      )}
      {atual && <FichaCliente cliente={atual} souAdmin={souAdmin} aoFechar={() => setAberto(null)} />}
    </section>
  );
}

/* ═══ A FICHA DO CLIENTE ═════════════════════════════════════════════════ */
function Dado({ rotulo, valor, destaque }: { rotulo: string; valor: React.ReactNode; destaque?: boolean }) {
  return (
    <div className="rounded-xl border border-border bg-white px-3 py-2">
      <dt className="text-2xs font-semibold uppercase tracking-wider text-muted-foreground">{rotulo}</dt>
      <dd className={`mt-0.5 text-sm tabular-nums ${destaque ? "font-semibold text-primary" : "text-foreground"}`}>{valor}</dd>
    </div>
  );
}

function FichaCliente({ cliente: c, souAdmin, aoFechar }: { cliente: Cliente; souAdmin: boolean; aoFechar: () => void }) {
  const zap = linkWhatsApp(c.telefoneFinal, c.nomeFinal, "assinou o NovareCash");
  const metodo = (m: string | null) =>
    !m ? "—" : /pix/i.test(m) ? "Pix" : /boleto|billet/i.test(m) ? "Boleto" : /credit|card|cart/i.test(m) ? "Cartão" : m;

  return (
    <Janela aberta aoFechar={aoFechar} titulo={c.nomeFinal || c.email} subtitulo={c.nomeFinal ? c.email : undefined} largura="lg">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Selo situacao={c.situacao} cortesia={c.cortesia} />
          <a
            href={`mailto:${c.email}`}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-primary hover:border-primary/40"
          >
            <Mail className="h-3.5 w-3.5" /> E-mail
          </a>
          {zap ? (
            <a
              href={zap}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-primary hover:border-success/50 hover:text-success"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          ) : (
            <span className="text-xs text-muted-foreground">sem telefone</span>
          )}
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Assinatura</h4>
          <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Dado rotulo="Plano" valor={NOME_PLANO[c.planoChave]} destaque />
            <Dado rotulo="Prazo" valor={c.cortesia ? "Cortesia" : c.prazo === "anual" ? "Anual" : c.prazo === "mensal" ? "Mensal" : "—"} />
            <Dado rotulo="Primeira compra" valor={data(c.primeiraCompra)} />
            <Dado rotulo="Vale até" valor={data(c.expira_em)} destaque={c.temAcesso} />
            {souAdmin && <Dado rotulo="Total pago" valor={dinheiro(c.totalPago)} destaque />}
            {souAdmin && <Dado rotulo="Líquido Novare" valor={dinheiro(c.liquidoTotal)} />}
            {souAdmin && <Dado rotulo="Vale por mês (MRR)" valor={dinheiro(c.mrr)} />}
            <Dado rotulo="Telefone" valor={c.telefoneFinal || "—"} />
          </dl>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Uso do app</h4>
          <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Dado rotulo="Último acesso" valor={c.user_id ? haQuanto(c.ultimo_acesso) : "nunca criou a conta"} destaque />
            <Dado rotulo="Bancos conectados" valor={`${c.bancos} (${c.contas_banco} contas)`} />
            <Dado rotulo="Lançamentos" valor={`${c.lancamentos} · ${c.lancamentos_30d} em 30 dias`} />
            <Dado rotulo="Último lançamento" valor={haQuanto(c.ultimo_lancamento)} />
            <Dado rotulo="Pelo WhatsApp" valor={`${c.lancamentos_whatsapp} lanç. · ${c.whatsapp30d} msgs/30d`} />
            <Dado rotulo="Pelo banco" valor={`${c.lancamentos_banco} lanç.`} />
            <Dado rotulo="IA (30 dias)" valor={`${c.ia30d} perguntas`} />
            <Dado
              rotulo="Canais"
              valor={[c.whatsapp && "WhatsApp", c.telegram && "Telegram", c.membros > 0 && `+${c.membros} na conta`].filter(Boolean).join(" · ") || "nenhum"}
            />
          </dl>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pagamentos</h4>
          {c.pagamentos.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Nenhum pagamento registrado (acesso dado à mão).</p>
          ) : (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[32rem] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-1.5 pr-2 font-semibold">Data</th>
                    <th className="py-1.5 pr-2 font-semibold">Tipo</th>
                    <th className="py-1.5 pr-2 font-semibold">Plano</th>
                    <th className="py-1.5 pr-2 font-semibold">Forma</th>
                    {souAdmin && <th className="py-1.5 pr-2 text-right font-semibold">Bruto</th>}
                    {souAdmin && <th className="py-1.5 text-right font-semibold">Líquido</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {[...c.pagamentos].reverse().map((p) => {
                    const estorno = c.estornos.find((s) => s.chave === p.chave);
                    return (
                      <tr key={p.chave}>
                        <td className="py-1.5 pr-2 tabular-nums">{data(p.quando)}</td>
                        <td className="py-1.5 pr-2">
                          {p.novo ? "Venda" : "Renovação"}
                          {estorno && (
                            <span className="ml-1 font-semibold text-destructive">
                              · {estorno.tipo === "chargeback" ? "chargeback" : "reembolsado"} {data(estorno.quando)}
                            </span>
                          )}
                        </td>
                        <td className="py-1.5 pr-2">
                          {NOME_PLANO[p.plano]} {p.prazo}
                        </td>
                        <td className="py-1.5 pr-2">
                          {metodo(p.metodo)}
                          {p.parcelas && p.parcelas > 1 ? ` ${p.parcelas}x` : ""}
                        </td>
                        {souAdmin && <td className="py-1.5 pr-2 text-right tabular-nums">{dinheiro(p.bruto)}</td>}
                        {souAdmin && <td className="py-1.5 text-right tabular-nums text-primary">{dinheiro(p.liquido)}</td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {souAdmin && <AcoesAcesso cliente={c} />}
      </div>
    </Janela>
  );
}

/* ═══ AS AÇÕES MANUAIS ═══════════════════════════════════════════════════ */
function traduzir(msg: string) {
  if (/could not find the function|PGRST202/i.test(msg)) return "Falta rodar o SQL novarecash_painel_admin.sql no Supabase.";
  if (/42501|permiss|admin/i.test(msg)) return "Só o admin pode mexer no acesso.";
  return msg;
}

async function executar(args: { p_email: string; p_acao: string; p_dias?: number; p_plano?: string; p_motivo: string }) {
  const { error } = await createClient().rpc("ncash_admin_acao", {
    p_email: args.p_email,
    p_acao: args.p_acao,
    p_dias: args.p_dias ?? null,
    p_plano: args.p_plano ?? null,
    p_motivo: args.p_motivo,
  });
  return error ? traduzir(error.message) : null;
}

function AcoesAcesso({ cliente: c }: { cliente: Cliente }) {
  const router = useRouter();
  const [acao, setAcao] = useState<"dias" | "plano" | "cortar">("dias");
  const [dias, setDias] = useState(30);
  const [plano, setPlano] = useState<string>(c.planoChave);
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [feito, setFeito] = useState<string | null>(null);

  async function confirmar() {
    setErro(null);
    setFeito(null);
    if (motivo.trim().length < 3) return setErro("Escreva o motivo — ele fica no registro.");
    if (acao === "cortar" && !window.confirm(`Cortar o acesso de ${c.email} agora?\n\nIsso NÃO devolve dinheiro: reembolso é na Kiwify.`)) return;
    setEnviando(true);
    const e = await executar({
      p_email: c.email,
      p_acao: acao,
      p_dias: acao === "dias" ? dias : undefined,
      p_plano: acao === "cortar" ? undefined : plano,
      p_motivo: motivo.trim(),
    });
    setEnviando(false);
    if (e) return setErro(e);
    setFeito(acao === "dias" ? `+${dias} dias dados.` : acao === "plano" ? "Plano trocado." : "Acesso cortado.");
    setMotivo("");
    router.refresh();
  }

  const aba = (k: typeof acao, rotulo: string, Icone: typeof Gift) => (
    <Opcao ativo={acao === k} onClick={() => setAcao(k)}>
      <Icone className="h-3.5 w-3.5" /> {rotulo}
    </Opcao>
  );

  return (
    <div className="rounded-2xl border border-border bg-slate-50 p-4">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mexer no acesso (só admin)</h4>
      <div role="group" aria-label="Ação" className="mt-2 flex flex-wrap gap-1">
        {aba("dias", c.temAcesso ? "Estender prazo" : "Dar acesso", CalendarPlus)}
        {aba("plano", "Trocar plano", Repeat)}
        {c.temAcesso && aba("cortar", "Cortar acesso", Ban)}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {acao === "dias" && (
          <Campo rotulo="Quantos dias" dica="Conta a partir da validade atual (ou de hoje, se já venceu).">
            <input type="number" min={1} max={400} value={dias} onChange={(e) => setDias(Number(e.target.value))} className={CAMPO} />
          </Campo>
        )}
        {acao !== "cortar" && (
          <Campo rotulo="Plano">
            <select value={plano} onChange={(e) => setPlano(e.target.value)} className={CAMPO}>
              <option value="essencial">Essencial</option>
              <option value="plus">Plus</option>
              <option value="premium">Premium</option>
            </select>
          </Campo>
        )}
        <div className="sm:col-span-2">
          <Campo rotulo="Motivo" dica="Fica no registro de ações, com o seu nome e a hora.">
            <input value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: cortesia para parceiro, compensação por instabilidade…" className={CAMPO} />
          </Campo>
        </div>
      </div>
      {acao === "cortar" && (
        <p className="mt-2 text-xs text-foreground">O acesso acaba na hora. Não devolve dinheiro (reembolso é na Kiwify).</p>
      )}
      <p className="mt-2 text-2xs text-muted-foreground">
        Um aviso novo da Kiwify (renovação, reembolso) passa por cima do que for feito aqui.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={confirmar}
          disabled={enviando}
          className={`flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-60 ${
            acao === "cortar" ? "bg-destructive hover:bg-destructive/90" : "bg-primary hover:bg-primary-soft"
          }`}
        >
          {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
          {acao === "dias" ? `Dar ${dias} dias` : acao === "plano" ? "Trocar plano" : "Cortar agora"}
        </button>
        {erro && <span className="text-sm font-semibold text-destructive">{erro}</span>}
        {feito && <span className="text-sm font-semibold text-primary">{feito}</span>}
      </div>
    </div>
  );
}

/* ═══ DAR ACESSO A QUEM AINDA NÃO ESTÁ NA LISTA (cortesia) ═══════════════ */
export function NovoAcesso() {
  const router = useRouter();
  const [aberta, setAberta] = useState(false);
  const [email, setEmail] = useState("");
  const [dias, setDias] = useState(30);
  const [plano, setPlano] = useState("essencial");
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setErro("Confira o e-mail.");
    if (motivo.trim().length < 3) return setErro("Escreva o motivo.");
    setEnviando(true);
    const falha = await executar({ p_email: email.trim(), p_acao: "dias", p_dias: dias, p_plano: plano, p_motivo: motivo.trim() });
    setEnviando(false);
    if (falha) return setErro(falha);
    setAberta(false);
    setEmail("");
    setMotivo("");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-white px-4 text-sm font-semibold text-primary shadow-sm hover:bg-white/90"
      >
        <Gift className="h-4 w-4" /> Dar acesso
      </button>
      <Janela aberta={aberta} aoFechar={() => setAberta(false)} titulo="Dar acesso ao NovareCash" subtitulo="Cortesia ou acesso combinado fora da Kiwify.">
        <form onSubmit={salvar} className="space-y-3">
          <Campo rotulo="E-mail da pessoa" dica="O mesmo que ela usa (ou vai usar) para entrar no Hub.">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={CAMPO} required />
          </Campo>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo rotulo="Dias">
              <input type="number" min={1} max={400} value={dias} onChange={(e) => setDias(Number(e.target.value))} className={CAMPO} />
            </Campo>
            <Campo rotulo="Plano">
              <select value={plano} onChange={(e) => setPlano(e.target.value)} className={CAMPO}>
                <option value="essencial">Essencial</option>
                <option value="plus">Plus</option>
                <option value="premium">Premium</option>
              </select>
            </Campo>
          </div>
          <Campo rotulo="Motivo" dica="Fica no registro de ações.">
            <input value={motivo} onChange={(e) => setMotivo(e.target.value)} className={CAMPO} required />
          </Campo>
          <p className="text-2xs text-muted-foreground">Se a pessoa já estiver na lista, os dias são somados à validade dela.</p>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={enviando}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-soft disabled:opacity-60"
            >
              {enviando && <Loader2 className="h-4 w-4 animate-spin" />} Liberar {dias} dias
            </button>
            {erro && <span className="text-sm font-semibold text-destructive">{erro}</span>}
          </div>
        </form>
      </Janela>
    </>
  );
}

/* ═══ "COMO LER ESTES NÚMEROS" — explicação fechada, abre numa janela ═════ */
export function ComoLer({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const [aberta, setAberta] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="text-xs font-semibold text-primary underline-offset-2 hover:underline"
      >
        Como ler estes números
      </button>
      <Janela aberta={aberta} aoFechar={() => setAberta(false)} titulo={titulo}>
        <div className="space-y-2 text-sm leading-relaxed text-foreground">{children}</div>
      </Janela>
    </>
  );
}
