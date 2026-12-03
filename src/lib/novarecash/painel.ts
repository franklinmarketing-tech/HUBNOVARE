/**
 * AS CONTAS DO PAINEL DO NOVARECASH (/admin/novarecash) — 03/12/2026.
 *
 * O banco entrega tudo cru numa ida só (`ncash_painel()`, em
 * `supabase/novarecash_painel_admin.sql`); daqui sai o que a tela mostra:
 * quanto entrou, quem é cliente, quem está para sair, quem pagou e não usa.
 *
 * ⚠️ SEM IMPORT DE RUNTIME, só `import type`: o arquivo é testado direto no
 * Node (`scripts/testar-painel-novarecash.mjs`), sem bundler. O que depende de
 * outro módulo (ler o plano pelo nome) entra por parâmetro (`Leitores`).
 *
 * AS REGRAS, e cada uma existe porque a alternativa conta errado:
 *   1. PAGAMENTO É POR TRANSAÇÃO, não por aviso. As plataformas repetem aviso
 *      (e a Kiwify manda "aprovada" e "renovada" da mesma cobrança): somar
 *      aviso por aviso dobraria o faturamento.
 *   2. VENDA NOVA × RENOVAÇÃO sai da ORDEM dos pagamentos de cada e-mail (o
 *      primeiro é venda, os seguintes renovação), não do nome do evento.
 *   3. ESTORNO (reembolso/chargeback) entra NEGATIVO no período em que
 *      aconteceu, e não apaga a venda do mês dela — o mês passado não muda.
 *   4. RECEITA RECORRENTE (MRR) só conta quem vai renovar (situação `ativa`):
 *      o anual entra dividido por 12. Quem cancelou ainda usa, mas não é receita futura.
 *   5. DINHEIRO NULO = a pessoa logada não é admin (o banco não manda). A tela
 *      esconde o que for R$; as contagens continuam certas.
 */
import type { ChavePlano, Prazo } from "@/lib/novarecash/config";

/* ═══ O QUE O BANCO ENTREGA ═══════════════════════════════════════════════ */

export type ClienteRaw = {
  email: string;
  nome: string | null;
  status: string;
  plano: string | null;
  expira_em: string | null;
  comprou_em: string | null;
  atualizado_em: string | null;
  user_id: string | null;
  conta_criada_em: string | null;
  ultimo_acesso: string | null;
  telefone: string | null;
  contas_banco: number;
  bancos: number;
  lancamentos: number;
  lancamentos_30d: number;
  lancamentos_whatsapp: number;
  lancamentos_banco: number;
  ultimo_lancamento: string | null;
};

export type EventoRaw = {
  id: number;
  evento: string;
  email: string | null;
  transacao: string | null;
  recebido_em: string;
  plataforma: "kiwify" | "hotmart";
  nome: string | null;
  telefone: string | null;
  metodo: string | null;
  parcelas: number | null;
  plano_nome: string | null;
  frequencia: string | null;
  origem: string | null;
  bruto: number | null;
  taxa: number | null;
  liquido_conta: number | null;
  liquido_novare: number | null;
};

export type SerieDia = { dia: string; valor: number; pessoas?: number };

export type LogAcao = {
  id: number;
  feito_em: string;
  autor_email: string | null;
  email: string;
  acao: "dias" | "plano" | "cortar" | string;
  dias: number | null;
  motivo: string | null;
  status_antes: string | null;
  status_depois: string | null;
  plano_antes: string | null;
  plano_depois: string | null;
  expira_antes: string | null;
  expira_depois: string | null;
};

export type PainelRaw = {
  papel: "admin" | "equipe";
  agora: string;
  dias: number;
  clientes: ClienteRaw[];
  eventos: EventoRaw[];
  whatsapp_ligado: string[];
  whatsapp_dia: SerieDia[];
  whatsapp_30d: Record<string, number>;
  telegram_ligado: string[];
  ia_dia: SerieDia[];
  ia_30d: Record<string, number>;
  openfinance: { banco: string; status: string; n: number; pessoas: number }[];
  membros: Record<string, number>;
  log: LogAcao[];
};

/** Quem lê o plano e o prazo pelo nome (injetado: ver o cabeçalho). */
export type Leitores = {
  plano: (nomes: unknown[]) => ChavePlano;
  prazo: (nomes: unknown[]) => Prazo;
};

/* ═══ OS AVISOS, CLASSIFICADOS ════════════════════════════════════════════ */

export type TipoEvento = "pagamento" | "reembolso" | "chargeback" | "cancelamento" | "atraso" | "outro";

/** O que cada aviso significa, nas duas plataformas (mesmos nomes das rotas). */
export function tipoDoEvento(evento: string): TipoEvento {
  const e = String(evento ?? "").trim();
  if (/^KIWIFY:/i.test(e)) {
    const t = e.slice(7).toLowerCase();
    if (["order_approved", "compra_aprovada", "subscription_renewed", "status:paid"].includes(t)) return "pagamento";
    if (["order_refunded", "refunded", "compra_reembolsada", "status:refunded"].includes(t)) return "reembolso";
    if (["chargeback", "order_chargeback", "chargedback", "status:chargedback", "status:chargeback"].includes(t)) return "chargeback";
    if (["subscription_canceled", "subscription_cancelled"].includes(t)) return "cancelamento";
    if (t === "subscription_late") return "atraso";
    return "outro";
  }
  const h = e.toUpperCase();
  if (h === "PURCHASE_APPROVED" || h === "PURCHASE_COMPLETE") return "pagamento";
  if (h === "PURCHASE_REFUNDED") return "reembolso";
  if (h === "PURCHASE_CHARGEBACK" || h === "PURCHASE_PROTEST") return "chargeback";
  if (h === "SUBSCRIPTION_CANCELLATION") return "cancelamento";
  if (h === "PURCHASE_DELAYED" || h === "PURCHASE_OVERDUE") return "atraso";
  return "outro";
}

/** Rótulo curto do aviso, para o diário. */
export const ROTULO_TIPO: Record<TipoEvento, string> = {
  pagamento: "Pagamento aprovado",
  reembolso: "Reembolso",
  chargeback: "Chargeback",
  cancelamento: "Cancelou a renovação",
  atraso: "Cobrança atrasada",
  outro: "Outro aviso",
};

export type Pagamento = {
  chave: string;
  email: string;
  quando: string;
  plataforma: "kiwify" | "hotmart";
  plano: ChavePlano;
  prazo: Prazo;
  metodo: string | null;
  parcelas: number | null;
  origem: string | null;
  bruto: number | null;
  taxa: number | null;
  /** O que fica para a Novare: depois da taxa e do coprodutor. */
  liquido: number | null;
  /** A parte do coprodutor (depois da taxa, antes da Novare). */
  coproducao: number | null;
  /** `true` = primeiro pagamento deste e-mail (venda); `false` = renovação. */
  novo: boolean;
};

export type Estorno = {
  chave: string;
  email: string;
  quando: string;
  tipo: "reembolso" | "chargeback";
  bruto: number | null;
  liquido: number | null;
};

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};

/** O prazo: a frequência da assinatura decide; sem ela, o nome do plano. */
function prazoDoEvento(e: EventoRaw, ler: Leitores): Prazo {
  const f = String(e.frequencia ?? "").toLowerCase();
  if (/year|annual|anual|ano/.test(f)) return "anual";
  if (/month|mensal|mes/.test(f)) return "mensal";
  return ler.prazo([e.plano_nome]);
}

/** O líquido da Novare: a comissão dela; sem ela, o que sobrou da taxa; sem nada, nulo. */
function liquidoDoEvento(e: EventoRaw): number | null {
  const minha = num(e.liquido_novare);
  if (minha !== null) return minha;
  const conta = num(e.liquido_conta);
  if (conta !== null) return conta;
  const bruto = num(e.bruto);
  const taxa = num(e.taxa);
  return bruto !== null && taxa !== null ? bruto - taxa : null;
}

/**
 * PAGAMENTOS E ESTORNOS, um por transação (regras 1 a 3 do cabeçalho).
 * Ordem cronológica. Aviso sem transação conta sozinho (pelo id).
 */
export function separarDinheiro(eventos: EventoRaw[], ler: Leitores): { pagamentos: Pagamento[]; estornos: Estorno[] } {
  const ordem = [...eventos].sort((a, b) => Date.parse(a.recebido_em) - Date.parse(b.recebido_em) || a.id - b.id);
  const pags = new Map<string, Pagamento>();
  const ests = new Map<string, Estorno>();

  for (const e of ordem) {
    const tipo = tipoDoEvento(e.evento);
    const email = (e.email ?? "").trim().toLowerCase();
    if (!email) continue;
    const chave = e.transacao ? `${e.plataforma}:${e.transacao}` : `id:${e.id}`;

    if (tipo === "pagamento") {
      const ja = pags.get(chave);
      // Repetido: fica o primeiro, mas completa o valor se o primeiro veio sem.
      if (ja) {
        if (ja.bruto === null && num(e.bruto) !== null) {
          ja.bruto = num(e.bruto);
          ja.taxa = num(e.taxa);
          ja.liquido = liquidoDoEvento(e);
        }
        continue;
      }
      const conta = num(e.liquido_conta);
      const minha = num(e.liquido_novare);
      pags.set(chave, {
        chave,
        email,
        quando: e.recebido_em,
        plataforma: e.plataforma,
        plano: ler.plano([e.plano_nome]),
        prazo: prazoDoEvento(e, ler),
        metodo: e.metodo,
        parcelas: num(e.parcelas),
        origem: e.origem,
        bruto: num(e.bruto),
        taxa: num(e.taxa),
        liquido: liquidoDoEvento(e),
        coproducao: conta !== null && minha !== null ? Math.max(0, conta - minha) : null,
        novo: false,
      });
    } else if (tipo === "reembolso" || tipo === "chargeback") {
      if (ests.has(chave)) continue;
      ests.set(chave, {
        chave,
        email,
        quando: e.recebido_em,
        tipo,
        bruto: num(e.bruto),
        liquido: liquidoDoEvento(e),
      });
    }
  }

  const pagamentos = [...pags.values()];
  const vistos = new Set<string>();
  for (const p of pagamentos) {
    p.novo = !vistos.has(p.email);
    vistos.add(p.email);
  }
  // Estorno sem valor no aviso: usa o do pagamento da mesma transação.
  const estornos = [...ests.values()].map((s) => {
    const pago = pags.get(s.chave);
    return pago ? { ...s, bruto: s.bruto ?? pago.bruto, liquido: s.liquido ?? pago.liquido } : s;
  });
  return { pagamentos, estornos };
}

/* ═══ OS CLIENTES ═════════════════════════════════════════════════════════ */

export type Situacao = "ativa" | "cancelada" | "atrasada" | "encerrada" | "reembolsada" | "chargeback";
export type Ativacao = "sem_conta" | "sem_uso" | "usando";

export const ROTULO_SITUACAO: Record<Situacao, string> = {
  ativa: "Ativa",
  cancelada: "Cancelou (usa até o fim)",
  atrasada: "Cobrança atrasada",
  encerrada: "Encerrada",
  reembolsada: "Reembolsada",
  chargeback: "Chargeback",
};

export const ROTULO_ATIVACAO: Record<Ativacao, string> = {
  sem_conta: "Nunca criou a conta",
  sem_uso: "Entrou, mas não usa",
  usando: "Usando",
};

export type Cliente = ClienteRaw & {
  nomeFinal: string | null;
  telefoneFinal: string | null;
  temAcesso: boolean;
  situacao: Situacao;
  cortesia: boolean;
  planoChave: ChavePlano;
  prazo: Prazo | null;
  pagamentos: Pagamento[];
  estornos: Estorno[];
  totalPago: number | null;
  liquidoTotal: number | null;
  primeiraCompra: string | null;
  ultimoPagamento: Pagamento | null;
  /** Quanto este cliente vale por mês, se renovar (regra 4). */
  mrr: number | null;
  whatsapp: boolean;
  telegram: boolean;
  ia30d: number;
  whatsapp30d: number;
  membros: number;
  ativacao: Ativacao;
};

const DIA = 24 * 60 * 60 * 1000;

export function temAcesso(status: string, expiraEm: string | null, agora: number): boolean {
  return ["ativa", "cancelada", "atrasada"].includes(status) && (!expiraEm || Date.parse(expiraEm) > agora);
}

function situacaoDe(c: ClienteRaw, agora: number): Situacao {
  if (c.status === "reembolsada" || c.status === "chargeback") return c.status;
  if (!temAcesso(c.status, c.expira_em, agora)) return "encerrada";
  if (c.status === "cancelada" || c.status === "atrasada") return c.status;
  return "ativa";
}

const soma = (xs: (number | null)[]): number | null =>
  xs.some((x) => x !== null) ? xs.reduce<number>((s, x) => s + (x ?? 0), 0) : null;

export function montarClientes(raw: PainelRaw, ler: Leitores, dinheiro = separarDinheiro(raw.eventos, ler)): Cliente[] {
  const agora = Date.parse(raw.agora) || Date.now();
  const zap = new Set(raw.whatsapp_ligado ?? []);
  const tg = new Set(raw.telegram_ligado ?? []);

  // Nome e telefone de quem comprou, lidos do aviso (o cadastro do Hub pode não ter).
  const doAviso = new Map<string, { nome: string | null; telefone: string | null }>();
  for (const e of raw.eventos) {
    const email = (e.email ?? "").toLowerCase();
    if (!email) continue;
    const ja = doAviso.get(email) ?? { nome: null, telefone: null };
    doAviso.set(email, { nome: ja.nome ?? e.nome, telefone: ja.telefone ?? e.telefone });
  }

  return raw.clientes.map((c) => {
    const pagamentos = dinheiro.pagamentos.filter((p) => p.email === c.email);
    const estornos = dinheiro.estornos.filter((s) => s.email === c.email);
    const ultimo = pagamentos[pagamentos.length - 1] ?? null;
    const situacao = situacaoDe(c, agora);
    const acesso = temAcesso(c.status, c.expira_em, agora);
    const estornado = new Set(estornos.map((s) => s.chave));
    const valendo = pagamentos.filter((p) => !estornado.has(p.chave));

    let mrr: number | null = null;
    if (situacao === "ativa" && ultimo && !estornado.has(ultimo.chave)) {
      mrr = ultimo.bruto === null ? null : ultimo.prazo === "anual" ? ultimo.bruto / 12 : ultimo.bruto;
    } else if (situacao === "ativa") {
      mrr = 0;
    }

    const uid = c.user_id ?? "";
    const ativacao: Ativacao = !c.user_id
      ? "sem_conta"
      : Number(c.lancamentos) > 0 || Number(c.bancos) > 0
        ? "usando"
        : "sem_uso";

    const aviso = doAviso.get(c.email);
    return {
      ...c,
      contas_banco: Number(c.contas_banco) || 0,
      bancos: Number(c.bancos) || 0,
      lancamentos: Number(c.lancamentos) || 0,
      lancamentos_30d: Number(c.lancamentos_30d) || 0,
      lancamentos_whatsapp: Number(c.lancamentos_whatsapp) || 0,
      lancamentos_banco: Number(c.lancamentos_banco) || 0,
      nomeFinal: c.nome?.trim() || aviso?.nome?.trim() || null,
      telefoneFinal: c.telefone?.trim() || aviso?.telefone?.trim() || null,
      temAcesso: acesso,
      situacao,
      cortesia: pagamentos.length === 0,
      planoChave: ler.plano([c.plano]),
      prazo: ultimo?.prazo ?? null,
      pagamentos,
      estornos,
      totalPago: soma(valendo.map((p) => p.bruto)),
      liquidoTotal: soma(valendo.map((p) => p.liquido)),
      primeiraCompra: pagamentos[0]?.quando ?? c.comprou_em,
      ultimoPagamento: ultimo,
      mrr,
      whatsapp: !!uid && zap.has(uid),
      telegram: !!uid && tg.has(uid),
      ia30d: Number(raw.ia_30d?.[uid] ?? 0),
      whatsapp30d: Number(raw.whatsapp_30d?.[uid] ?? 0),
      membros: Number(raw.membros?.[uid] ?? 0),
      ativacao,
    };
  });
}

/* ═══ OS NÚMEROS DO PERÍODO ═══════════════════════════════════════════════ */

export type Resumo = {
  vendasNovas: number;
  renovacoes: number;
  pagamentos: number;
  bruto: number | null;
  taxas: number | null;
  coproducao: number | null;
  liquido: number | null;
  estornos: number;
  estornosBruto: number | null;
  estornosLiquido: number | null;
  /** Líquido do período já descontados os estornos. */
  liquidoFinal: number | null;
  ticketMedio: number | null;
  cancelamentos: number;
  /** Reembolsos + chargebacks sobre vendas novas, em %. */
  taxaReembolso: number | null;
};

const entre = (iso: string, de: number, ate: number) => {
  const t = Date.parse(iso);
  return t >= de && t < ate;
};

export function resumir(
  dinheiro: { pagamentos: Pagamento[]; estornos: Estorno[] },
  eventos: EventoRaw[],
  de: number,
  ate: number,
): Resumo {
  const pags = dinheiro.pagamentos.filter((p) => entre(p.quando, de, ate));
  const ests = dinheiro.estornos.filter((s) => entre(s.quando, de, ate));
  const bruto = soma(pags.map((p) => p.bruto));
  const liquido = soma(pags.map((p) => p.liquido));
  const estornosLiquido = soma(ests.map((s) => s.liquido));
  const vendasNovas = pags.filter((p) => p.novo).length;
  const cancelou = new Set(
    eventos
      .filter((e) => tipoDoEvento(e.evento) === "cancelamento" && entre(e.recebido_em, de, ate))
      .map((e) => (e.email ?? "").toLowerCase()),
  );
  return {
    vendasNovas,
    renovacoes: pags.length - vendasNovas,
    pagamentos: pags.length,
    bruto,
    taxas: soma(pags.map((p) => p.taxa)),
    coproducao: soma(pags.map((p) => p.coproducao)),
    liquido,
    estornos: ests.length,
    estornosBruto: soma(ests.map((s) => s.bruto)),
    estornosLiquido,
    liquidoFinal: liquido === null && estornosLiquido === null ? null : (liquido ?? 0) - (estornosLiquido ?? 0),
    ticketMedio: bruto !== null && pags.length ? bruto / pags.length : null,
    cancelamentos: cancelou.size,
    taxaReembolso: vendasNovas ? (ests.length / vendasNovas) * 100 : null,
  };
}

/** Faturamento por mês (fuso de São Paulo), dos últimos `meses` meses, mês vazio incluso. */
export function porMes(
  dinheiro: { pagamentos: Pagamento[]; estornos: Estorno[] },
  agora: Date,
  meses = 12,
): { mes: string; bruto: number; liquido: number; vendas: number; estornos: number }[] {
  const chave = (iso: string) =>
    new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }).slice(0, 7);
  const lista: { mes: string; bruto: number; liquido: number; vendas: number; estornos: number }[] = [];
  const hoje = new Date(agora.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }));
  for (let i = meses - 1; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    lista.push({ mes: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, bruto: 0, liquido: 0, vendas: 0, estornos: 0 });
  }
  const idx = new Map(lista.map((m, i) => [m.mes, i]));
  for (const p of dinheiro.pagamentos) {
    const i = idx.get(chave(p.quando));
    if (i === undefined) continue;
    lista[i].bruto += p.bruto ?? 0;
    lista[i].liquido += p.liquido ?? 0;
    if (p.novo) lista[i].vendas += 1;
  }
  for (const s of dinheiro.estornos) {
    const i = idx.get(chave(s.quando));
    if (i === undefined) continue;
    lista[i].bruto -= s.bruto ?? 0;
    lista[i].liquido -= s.liquido ?? 0;
    lista[i].estornos += 1;
  }
  return lista;
}

/** Vendas novas por dia no período (dia vazio incluso: ver `BarrasPorDia`). */
export function vendasPorDia(pagamentos: Pagamento[], de: number, ate: number): SerieDia[] {
  const dia = (t: number) => new Date(t).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const mapa = new Map<string, number>();
  for (let t = de; t < ate; t += DIA) mapa.set(dia(t), 0);
  mapa.set(dia(ate - 1), mapa.get(dia(ate - 1)) ?? 0);
  for (const p of pagamentos) {
    if (!p.novo || !entre(p.quando, de, ate)) continue;
    const k = dia(Date.parse(p.quando));
    mapa.set(k, (mapa.get(k) ?? 0) + 1);
  }
  return [...mapa.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([d, valor]) => ({ dia: d, valor }));
}

/** Completa uma série do banco com os dias sem nada, do mais antigo ao de hoje. */
export function completarDias(serie: SerieDia[], dias: number, agora: Date): SerieDia[] {
  const mapa = new Map(serie.map((s) => [String(s.dia).slice(0, 10), s]));
  const lista: SerieDia[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const d = new Date(agora.getTime() - i * DIA).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
    const s = mapa.get(d);
    lista.push({ dia: d, valor: Number(s?.valor ?? 0), pessoas: Number(s?.pessoas ?? 0) });
  }
  return lista;
}

/* ═══ O QUE PEDE AÇÃO ═════════════════════════════════════════════════════ */

export type Alertas = {
  /** Cancelaram ou atrasaram e ainda usam: dá para conversar antes de sair. */
  vaoSair: Cliente[];
  /** Pagaram nos últimos 7 dias (prazo de garantia) e não usaram: risco de reembolso. */
  garantiaSemUso: Cliente[];
  /** Com acesso, mas nunca criaram a conta no Hub. */
  semConta: Cliente[];
  /** Saíram nos últimos 90 dias: lista de reconquista. */
  reconquista: Cliente[];
  /** Pagamento aprovado nos últimos 30 dias de quem hoje está sem acesso e sem estorno. */
  pagouSemAcesso: Cliente[];
  /** Com acesso, mas sem entrar há mais de 30 dias. */
  sumiram: Cliente[];
};

export function alertas(clientes: Cliente[], agora: number): Alertas {
  const ha = (iso: string | null) => (iso ? (agora - Date.parse(iso)) / DIA : Infinity);
  return {
    vaoSair: clientes
      .filter((c) => c.temAcesso && (c.situacao === "cancelada" || c.situacao === "atrasada"))
      .sort((a, b) => Date.parse(a.expira_em ?? "") - Date.parse(b.expira_em ?? "")),
    garantiaSemUso: clientes.filter(
      (c) => c.temAcesso && !c.cortesia && ha(c.ultimoPagamento?.quando ?? null) <= 7 && c.pagamentos.length === 1 && c.ativacao !== "usando",
    ),
    semConta: clientes.filter((c) => c.temAcesso && c.ativacao === "sem_conta"),
    reconquista: clientes
      .filter((c) => !c.temAcesso && ha(c.expira_em ?? c.atualizado_em) <= 90)
      .sort((a, b) => Date.parse(b.expira_em ?? "") - Date.parse(a.expira_em ?? "")),
    pagouSemAcesso: clientes.filter((c) => {
      if (c.temAcesso || !c.ultimoPagamento || ha(c.ultimoPagamento.quando) > 30) return false;
      const estornou = c.estornos.some((s) => s.chave === c.ultimoPagamento!.chave);
      return !estornou && c.situacao !== "cancelada";
    }),
    sumiram: clientes.filter((c) => c.temAcesso && c.user_id && ha(c.ultimo_acesso) > 30),
  };
}

/* ═══ CSV ═════════════════════════════════════════════════════════════════ */

/** A lista de clientes em CSV (separador `;`, que o Excel em português abre certo). */
export function clientesCsv(clientes: Cliente[], comDinheiro: boolean): string {
  const campo = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const data = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "");
  const valor = (n: number | null) => (n === null ? "" : n.toFixed(2).replace(".", ","));
  const cab = [
    "Nome", "E-mail", "Telefone", "Situação", "Plano", "Prazo", "Cortesia", "Primeira compra", "Vale até",
    "Último acesso", "Bancos", "Lançamentos", "WhatsApp", "Uso",
    ...(comDinheiro ? ["Total pago (R$)", "Líquido (R$)", "MRR (R$)"] : []),
  ];
  const linhas = clientes.map((c) =>
    [
      c.nomeFinal, c.email, c.telefoneFinal, ROTULO_SITUACAO[c.situacao], c.planoChave, c.prazo ?? "",
      c.cortesia ? "sim" : "não", data(c.primeiraCompra), data(c.expira_em), data(c.ultimo_acesso),
      c.bancos, c.lancamentos, c.whatsapp ? "sim" : "não", ROTULO_ATIVACAO[c.ativacao],
      ...(comDinheiro ? [valor(c.totalPago), valor(c.liquidoTotal), valor(c.mrr)] : []),
    ].map(campo).join(";"),
  );
  return "﻿" + [cab.map(campo).join(";"), ...linhas].join("\r\n");
}
