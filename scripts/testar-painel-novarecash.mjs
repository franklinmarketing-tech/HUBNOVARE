/**
 * As contas do painel do NovareCash (/admin/novarecash), sem banco e sem browser.
 *
 * O QUE ESTE ARQUIVO PROVA:
 *   1. aviso repetido da mesma transação conta UMA vez (faturamento não dobra);
 *   2. o primeiro pagamento do e-mail é venda, o seguinte é renovação;
 *   3. reembolso entra negativo e tira o cliente da receita recorrente;
 *   4. anual entra no MRR dividido por 12;
 *   5. valores da Kiwify vêm em centavos já convertidos pelo banco (aqui, em reais);
 *   6. quem não é admin (valores nulos) não vira "R$ 0" — fica nulo;
 *   7. o CSV escapa ponto e vírgula e aspas.
 *
 * Roda com: node scripts/testar-painel-novarecash.mjs
 */
import assert from "node:assert/strict";
import {
  alertas,
  clientesCsv,
  montarClientes,
  porMes,
  resumir,
  separarDinheiro,
  tipoDoEvento,
} from "../src/lib/novarecash/painel.ts";

const ler = {
  plano: (n) => (/premium/i.test(String(n[0])) ? "premium" : /plus/i.test(String(n[0])) ? "plus" : "essencial"),
  prazo: (n) => (/anual/i.test(String(n[0])) ? "anual" : "mensal"),
};

const ev = (id, evento, email, transacao, quando, extra = {}) => ({
  id, evento, email, transacao, recebido_em: quando,
  plataforma: evento.startsWith("KIWIFY:") ? "kiwify" : "hotmart",
  nome: null, telefone: null, metodo: "pix", parcelas: 1, plano_nome: "NovareCash Plus Mensal",
  frequencia: "monthly", origem: null, bruto: 39.9, taxa: 4, liquido_conta: 35.9, liquido_novare: 20,
  ...extra,
});

const agora = "2026-12-03T15:00:00Z";
const eventos = [
  ev(1, "KIWIFY:order_approved", "ana@x.com", "o1", "2026-11-05T12:00:00Z"),
  ev(2, "KIWIFY:order_approved", "ana@x.com", "o1", "2026-11-05T12:01:00Z"), // repetido
  ev(3, "KIWIFY:subscription_renewed", "ana@x.com", "o2", "2026-12-01T12:00:00Z"),
  ev(4, "KIWIFY:order_approved", "bia@x.com", "o3", "2026-11-20T12:00:00Z",
    { plano_nome: "NovareCash Premium Anual", frequencia: "yearly", bruto: 600, liquido_novare: 300, liquido_conta: 560, taxa: 40 }),
  ev(5, "KIWIFY:order_approved", "caio@x.com", "o4", "2026-11-28T12:00:00Z"),
  ev(6, "KIWIFY:order_refunded", "caio@x.com", "o4", "2026-11-30T12:00:00Z", { bruto: null, liquido_novare: null, liquido_conta: null, taxa: null }),
  ev(7, "KIWIFY:subscription_canceled", "bia@x.com", "o3", "2026-12-02T12:00:00Z"),
  ev(8, "KIWIFY:pix_created", "dani@x.com", "o5", "2026-12-02T12:00:00Z"),
];

// 0. classificação
assert.equal(tipoDoEvento("KIWIFY:order_approved"), "pagamento");
assert.equal(tipoDoEvento("KIWIFY:subscription_renewed"), "pagamento");
assert.equal(tipoDoEvento("KIWIFY:pix_created"), "outro");
assert.equal(tipoDoEvento("PURCHASE_CHARGEBACK"), "chargeback");
assert.equal(tipoDoEvento("SUBSCRIPTION_CANCELLATION"), "cancelamento");

const din = separarDinheiro(eventos, ler);
// 1 e 2
assert.equal(din.pagamentos.length, 4, "o1 repetido conta uma vez");
const ana = din.pagamentos.filter((p) => p.email === "ana@x.com");
assert.deepEqual(ana.map((p) => p.novo), [true, false], "venda e depois renovação");
// 3: estorno herda o valor do pagamento da mesma transação
assert.equal(din.estornos.length, 1);
assert.equal(din.estornos[0].bruto, 39.9);
assert.equal(din.estornos[0].liquido, 20);
// coprodução = depois da taxa − parte da Novare
assert.equal(din.pagamentos.find((p) => p.email === "bia@x.com").coproducao, 260);

const de = Date.parse("2026-11-01T03:00:00Z");
const ate = Date.parse(agora);
const r = resumir(din, eventos, de, ate);
assert.equal(r.vendasNovas, 3);
assert.equal(r.renovacoes, 1);
assert.equal(Math.round(r.bruto * 100), Math.round((39.9 * 3 + 600) * 100));
assert.equal(r.liquido, 20 * 3 + 300);
assert.equal(r.liquidoFinal, 20 * 3 + 300 - 20, "estorno sai do líquido");
assert.equal(r.cancelamentos, 1);
assert.equal(Math.round(r.taxaReembolso), 33);

// 4: MRR
const raw = {
  papel: "admin", agora, dias: 30,
  clientes: [
    { email: "ana@x.com", nome: "Ana", status: "ativa", plano: "plus", expira_em: "2027-01-04T00:00:00Z", comprou_em: null, atualizado_em: null, user_id: "u1", conta_criada_em: null, ultimo_acesso: "2026-12-02T00:00:00Z", telefone: null, contas_banco: 1, bancos: 1, lancamentos: 10, lancamentos_30d: 5, lancamentos_whatsapp: 2, lancamentos_banco: 3, ultimo_lancamento: null },
    { email: "bia@x.com", nome: null, status: "cancelada", plano: "premium", expira_em: "2027-11-20T00:00:00Z", comprou_em: null, atualizado_em: null, user_id: null, conta_criada_em: null, ultimo_acesso: null, telefone: null, contas_banco: 0, bancos: 0, lancamentos: 0, lancamentos_30d: 0, lancamentos_whatsapp: 0, lancamentos_banco: 0, ultimo_lancamento: null },
    { email: "caio@x.com", nome: "Caio; \"o\"", status: "reembolsada", plano: "plus", expira_em: "2026-11-30T12:00:00Z", comprou_em: null, atualizado_em: null, user_id: "u3", conta_criada_em: null, ultimo_acesso: null, telefone: null, contas_banco: 0, bancos: 0, lancamentos: 0, lancamentos_30d: 0, lancamentos_whatsapp: 0, lancamentos_banco: 0, ultimo_lancamento: null },
    { email: "eva@x.com", nome: "Eva", status: "ativa", plano: "essencial", expira_em: "2026-12-30T00:00:00Z", comprou_em: null, atualizado_em: null, user_id: "u5", conta_criada_em: null, ultimo_acesso: null, telefone: null, contas_banco: 0, bancos: 0, lancamentos: 0, lancamentos_30d: 0, lancamentos_whatsapp: 0, lancamentos_banco: 0, ultimo_lancamento: null },
  ],
  eventos,
  whatsapp_ligado: ["u1"], whatsapp_dia: [], whatsapp_30d: { u1: 4 }, telegram_ligado: [],
  ia_dia: [], ia_30d: { u1: 7 }, openfinance: [], membros: {}, log: [],
};
const cs = montarClientes(raw, ler, din);
const por = Object.fromEntries(cs.map((c) => [c.email, c]));
assert.equal(por["ana@x.com"].mrr, 39.9);
assert.equal(por["bia@x.com"].mrr, null, "cancelou: não é receita futura");
assert.equal(por["bia@x.com"].situacao, "cancelada");
assert.equal(por["caio@x.com"].situacao, "reembolsada");
assert.equal(por["caio@x.com"].totalPago, null, "pagamento estornado não conta");
assert.equal(por["eva@x.com"].cortesia, true);
assert.equal(por["eva@x.com"].mrr, 0);
assert.equal(por["ana@x.com"].whatsapp, true);
assert.equal(por["ana@x.com"].ia30d, 7);
assert.equal(por["bia@x.com"].ativacao, "sem_conta");

// anual no MRR: bia renovando
const biaAtiva = montarClientes({ ...raw, clientes: [{ ...raw.clientes[1], status: "ativa" }] }, ler, din)[0];
assert.equal(biaAtiva.mrr, 50, "600 anual = 50 por mês");

// 6: sem dinheiro (equipe)
const semValor = eventos.map((e) => ({ ...e, bruto: null, taxa: null, liquido_conta: null, liquido_novare: null }));
const d2 = separarDinheiro(semValor, ler);
const r2 = resumir(d2, semValor, de, ate);
assert.equal(r2.bruto, null);
assert.equal(r2.vendasNovas, 3, "contagem continua certa");

// alertas
const al = alertas(cs, Date.parse(agora));
assert.deepEqual(al.vaoSair.map((c) => c.email), ["bia@x.com"]);
assert.deepEqual(al.semConta.map((c) => c.email), ["bia@x.com"]);
assert.ok(al.reconquista.some((c) => c.email === "caio@x.com"));

// meses
const meses = porMes(din, new Date(agora), 3);
assert.deepEqual(meses.map((m) => m.mes), ["2026-10", "2026-11", "2026-12"]);
assert.equal(meses[1].vendas, 3);
assert.equal(meses[1].estornos, 1);

// 7: CSV
const csv = clientesCsv(cs, true);
assert.ok(csv.includes('"Caio; ""o"""'), "escapa ; e aspas");
assert.ok(!clientesCsv(cs, false).includes("Total pago"), "sem dinheiro para a equipe");

console.log("OK: painel do NovareCash — 7 regras conferidas.");
