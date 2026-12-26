import type { LucideIcon } from "lucide-react";
import {
  Banknote,
  BookOpen,
  Briefcase,
  Calculator,
  CalendarDays,
  Camera,
  ChartLine,
  Clapperboard,
  ClipboardCheck,
  Compass,
  CreditCard,
  FolderOpen,
  Globe,
  Handshake,
  HeartPulse,
  House,
  Landmark,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  LogIn,
  Newspaper,
  Phone,
  PiggyBank,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  Target,
  TrendingUp,
  UserRound,
  Wallet,
} from "lucide-react";

/**
 * LINKS, ACESSOS E FERRAMENTAS DA NOVARE (26/12/2026) — FONTE ÚNICA.
 *
 * Alimenta duas coisas que precisam dizer exatamente o mesmo:
 *   1. a aba "Links" do painel (`/admin/links`), e
 *   2. o PDF "Links, acessos e ferramentas" (`node scripts/gerar-pdf-links.mjs`),
 *      que o painel entrega em `/admin/links/pdf`.
 *
 * Mudou um link, um painel ou uma ferramenta? Edite AQUI, rode o script do PDF
 * e publique — página e PDF mudam juntos. Os números ("21 links", "30
 * ferramentas") são contados destas listas; nunca escreva à mão.
 *
 * ⚠️ O script do PDF importa este arquivo direto pelo Node (sem compilar):
 * nada de `enum`, `namespace` ou alias `@/` aqui, e import de tipo só com
 * `import type`.
 */

export const CONFERIDO_EM = "26/12/2026";
export const ARQUIVO_PDF = "Novare-Links-Acessos-e-Ferramentas.pdf";

export type ItemLink = { Icone: LucideIcon; emoji: string; nome: string; url: string; texto: string };
export type GrupoLinks = { grupo: string; Icone?: LucideIcon; emoji?: string; itens: ItemLink[] };

const H = "https://hub.novareapp.com.br";
const S = "https://novareapp.com.br";
const D = "https://diagnostico.novareapp.com.br";

/** Endereço sem `https://` nem barra no fim — como aparece escrito. */
export const curto = (u: string) => u.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");

export const CONTAS = [
  {
    Icone: ShieldCheck,
    titulo: "Conta de administrador",
    sub: "Acesso de dono aos painéis",
    email: "novareadmapp@gmail.com",
    entra: ["Painel do Hub", "NovareCash", "Diagnóstico"],
  },
  {
    Icone: UserRound,
    titulo: "Conta pessoal do Jefferson",
    sub: "Para usar os apps no dia a dia",
    email: "jefferson.ariane1402@gmail.com",
    entra: ["NovareCash", "FINCASH"],
  },
];

export const SITES: (ItemLink & { tem: string[] })[] = [
  { Icone: House, emoji: "🏠", nome: "Site principal", url: S, texto: "Consultoria personalizada para organizar as finanças, alcançar metas e investir com estratégia.", tem: ["Vida Plan", "Área do cliente", "Painéis da consultoria"] },
  { Icone: LayoutGrid, emoji: "🧰", nome: "Novare Hub", url: H, texto: "Ferramentas grátis, FINCASH, NovareCash, investimentos e todo o conteúdo da Novare.", tem: ["22 ferramentas", "Investimentos", "News e vídeos"] },
  { Icone: Stethoscope, emoji: "📊", nome: "Diagnóstico", url: D, texto: "Diagnóstico gratuito e Consultoria Pontual de Carteira, com agendamento de reunião.", tem: ["Diagnóstico gratuito", "Carteira Pontual", "Agendamentos"] },
];

export const PAINEIS: ItemLink[] = [
  { Icone: LogIn, emoji: "🔑", nome: "Entrar no Hub", url: `${H}/login`, texto: "Login único da Novare: o mesmo e-mail e a mesma senha valem em todos os painéis." },
  { Icone: LayoutDashboard, emoji: "📋", nome: "Painel do Hub", url: `${H}/admin`, texto: "Leads, clientes, uso das ferramentas, avisos, suporte e feedback." },
  { Icone: CreditCard, emoji: "💳", nome: "Painel do NovareCash", url: `${H}/admin/novarecash`, texto: "Vendas, clientes e números do NovareCash." },
  { Icone: Stethoscope, emoji: "📊", nome: "Painel do Diagnóstico", url: `${D}/admin`, texto: "Leads do diagnóstico gratuito, agendamentos e contatos por WhatsApp." },
  { Icone: LogIn, emoji: "🔑", nome: "Entrar no site principal", url: `${S}/login`, texto: "Acesso da consultoria e dos clientes da Novare." },
  { Icone: Briefcase, emoji: "🏠", nome: "Painel da consultoria", url: `${S}/admin`, texto: "Clientes da consultoria, leads, financeiro e projetos." },
  { Icone: ShieldCheck, emoji: "🛡️", nome: "Super admin", url: `${S}/super-admin`, texto: "Usuários, administradores, segurança, auditoria e backups." },
  { Icone: UserRound, emoji: "👤", nome: "Área do cliente", url: `${S}/cliente`, texto: "O que o cliente vê: carteira, plano de ação e relatórios." },
];

export const LINKS_PUBLICOS: GrupoLinks[] = [
  { grupo: "Consultoria", itens: [
    { Icone: House, emoji: "🏠", nome: "Site principal", url: S, texto: "Consultoria personalizada para organizar as finanças e investir com estratégia." },
    { Icone: Stethoscope, emoji: "📊", nome: "Diagnóstico gratuito", url: `${D}/gratuito`, texto: "O que a carteira está custando. Gratuito, independente e sem obrigação de investir." },
    { Icone: Briefcase, emoji: "💼", nome: "Consultoria Pontual de Carteira", url: `${D}/carteira-pontual`, texto: "Carteira analisada por quem não vende produto: relatório técnico e reunião de devolutiva." },
    { Icone: Handshake, emoji: "🤝", nome: "Consultoria", url: `${H}/consultoria`, texto: "Como funciona a Carteira Pontual: análise sem comissão e sem venda de produto." },
    { Icone: Phone, emoji: "📞", nome: "Fale conosco", url: `${H}/fale-conosco`, texto: "Contato direto com a equipe da Novare." },
  ]},
  { grupo: "Produtos e apps", itens: [
    { Icone: LayoutGrid, emoji: "🧰", nome: "Novare Hub", url: H, texto: "Ferramentas grátis, apps e conteúdo da Novare em um só lugar." },
    { Icone: Wallet, emoji: "💰", nome: "FINCASH", url: `${H}/fincash`, texto: "Quanto ainda dá para gastar até o fim do mês. Contas, cartões e orçamento, de graça." },
    { Icone: CreditCard, emoji: "💳", nome: "NovareCash", url: `${H}/novarecash`, texto: "11 recursos num app só: extrato, cartões, contas a pagar, metas e IA com os seus números." },
    { Icone: Send, emoji: "🤖", nome: "Robô do NovareCash no Telegram", url: "https://t.me/NovareCashBot", texto: "Lança gastos por mensagem e lembra das contas do dia." },
    { Icone: Sparkles, emoji: "💬", nome: "Íris, a IA financeira", url: `${H}/iris`, texto: "Cole o extrato e veja para onde vai o dinheiro: tarifas, juros e assinaturas esquecidas." },
    { Icone: Compass, emoji: "🧭", nome: "Vida Plan", url: `${S}/vidaplan`, texto: "Planejamento de vida e objetivos, da consultoria Novare." },
    { Icone: Sun, emoji: "☀️", nome: "Meu dia", url: `${H}/meu-dia`, texto: "O painel da vida financeira: saúde, plano de vida, reserva e próximas ações." },
    { Icone: HeartPulse, emoji: "🩺", nome: "Exame de Saúde Financeira", url: `${H}/exame-saude-financeira`, texto: "Nota de 0 a 100 em 1 minuto: sobra mensal, reserva, dívidas e investimentos." },
  ]},
  { grupo: "Mercado", itens: [
    { Icone: TrendingUp, emoji: "📈", nome: "Investimentos", url: `${H}/investimentos`, texto: "Painel do mercado: índices, dólar, mapa de calor da B3, ações, FIIs, ETFs e BDRs." },
    { Icone: ChartLine, emoji: "📉", nome: "Indicadores e Boletim Focus", url: `${H}/indicadores`, texto: "Selic, CDI, IPCA, dólar e o Focus, com os dados oficiais do Banco Central." },
    { Icone: CalendarDays, emoji: "📅", nome: "Calendário econômico", url: `${H}/calendario-economico`, texto: "Copom, IPCA, PIB e Fed: as datas que mexem com juros, inflação e bolsa." },
  ]},
  { grupo: "Conteúdo", itens: [
    { Icone: Newspaper, emoji: "📰", nome: "Novare News", url: `${H}/novare-news`, texto: "Artigos sobre salário, investimentos e o dia a dia do dinheiro." },
    { Icone: Clapperboard, emoji: "🎬", nome: "Novare Vídeos", url: `${H}/novare-videos`, texto: "Aposentadoria, INSS, sucessão e investimentos, sem letra miúda." },
    { Icone: BookOpen, emoji: "📚", nome: "E-books", url: `${H}/ebooks`, texto: "Guias em PDF: reserva, controle de gastos, saúde financeira e previdência." },
  ]},
  { grupo: "Redes", itens: [
    { Icone: Globe, emoji: "🌐", nome: "Site oficial", url: "https://novareinvestimentos.com", texto: "O site institucional da Novare." },
    { Icone: Camera, emoji: "📸", nome: "Instagram", url: "https://www.instagram.com/novare.invest/", texto: "@novare.invest" },
  ]},
];

const F = (s: string) => `${H}/ferramentas/${s}`;
const ferr = (Icone: LucideIcon, nome: string, texto: string, slug: string): ItemLink => ({ Icone, emoji: "•", nome, url: F(slug), texto });

export const TODAS_AS_FERRAMENTAS = `${H}/aplicativos`;

export const FERRAMENTAS_HUB: GrupoLinks[] = [
  { grupo: "Trabalho e salário", Icone: Banknote, emoji: "💵", itens: [
    ferr(Banknote, "Salário Líquido", "O que cai na conta depois de INSS e IR.", "salario-liquido"),
    ferr(Banknote, "Rescisão", "Todas as parcelas da demissão, até as que não aparecem no papel.", "rescisao"),
    ferr(Banknote, "Férias", "O valor das férias com o terço a mais da lei.", "ferias"),
    ferr(Banknote, "13º Salário", "As duas parcelas, e a surpresa da segunda.", "decimo-terceiro"),
    ferr(Banknote, "Seguro-Desemprego", "Quantas parcelas e de quanto, com as faixas e o teto.", "seguro-desemprego"),
  ]},
  { grupo: "Investimentos", Icone: TrendingUp, emoji: "📈", itens: [
    ferr(TrendingUp, "Juros Compostos", "Quanto o tempo faz o dinheiro crescer.", "juros-compostos"),
    ferr(TrendingUp, "Renda Fixa e CDI", "Quanto rende no líquido, com e sem imposto.", "renda-fixa"),
    ferr(TrendingUp, "Tesouro Direto", "Resultado bruto e líquido de cada título.", "tesouro-direto"),
    ferr(TrendingUp, "Rentabilidade Real", "Quanto sobra depois da inflação e do imposto.", "rentabilidade-real"),
    ferr(TrendingUp, "Rebalanceador de Carteira", "O que comprar para a carteira voltar ao plano.", "rebalanceador"),
  ]},
  { grupo: "Aposentadoria e proteção", Icone: PiggyBank, emoji: "🏖️", itens: [
    ferr(PiggyBank, "Aposentadoria", "Quando você vai poder viver de renda.", "aposentadoria"),
    ferr(PiggyBank, "Raio-X da Previdência", "Quanto as taxas do plano de previdência custam.", "raio-x-previdencia"),
    ferr(PiggyBank, "Reserva de Emergência", "Quanto guardar para os imprevistos.", "reserva"),
    ferr(PiggyBank, "Controle de Seguros", "Apólices, proteção contratada e aviso de renovação.", "seguros"),
  ]},
  { grupo: "Casa e crédito", Icone: House, emoji: "🏠", itens: [
    ferr(House, "Financiamento", "O custo total, além da parcela que o banco mostra.", "financiamento"),
    ferr(House, "Amortização", "Reduzir o prazo ou a parcela? As duas contas lado a lado.", "amortizacao"),
    ferr(House, "Reajuste de Aluguel", "O novo valor no aniversário do contrato.", "reajuste-aluguel"),
    ferr(House, "Correção de Valores", "Quanto um valor antigo vale hoje pelos índices.", "correcao"),
  ]},
  { grupo: "Organização e patrimônio", Icone: FolderOpen, emoji: "🗂️", itens: [
    ferr(FolderOpen, "Orçamento Mensal", "Se o plano cabe no salário, categoria por categoria.", "orcamento"),
    ferr(FolderOpen, "Patrimônio Líquido", "Tudo o que você tem menos tudo o que deve.", "patrimonio"),
    ferr(FolderOpen, "Patrimônio Imobiliário", "Quanto dos imóveis é seu e quanto ainda é do banco.", "patrimonio-imobiliario"),
    ferr(FolderOpen, "Inventário Digital", "Onde está cada conta e o que a família precisa saber.", "inventario"),
  ]},
];

const FS = (s: string) => `${S}/ferramentas/${s}`;
export const FERRAMENTAS_SITE: ItemLink[] = [
  { Icone: ClipboardCheck, emoji: "•", nome: "Teste de Perfil de Investidor", url: FS("teste-de-perfil"), texto: "Conservador, moderado ou arrojado: o perfil em poucas perguntas." },
  { Icone: HeartPulse, emoji: "•", nome: "Score de Saúde Financeira", url: FS("score-de-saude-financeira"), texto: "Uma nota para a saúde do seu dinheiro." },
  { Icone: LifeBuoy, emoji: "•", nome: "Saia do Vermelho", url: FS("saia-do-vermelho"), texto: "Um plano para organizar e quitar as dívidas." },
  { Icone: Target, emoji: "•", nome: "Projeto de Vida", url: FS("projeto-de-vida"), texto: "Os objetivos de vida transformados em números." },
  { Icone: Scale, emoji: "•", nome: "Comparador de Investimentos", url: FS("comparador-de-investimentos"), texto: "Aplicações comparadas lado a lado." },
  { Icone: Calculator, emoji: "•", nome: "Calculadora de Investimentos", url: FS("calculadora-de-investimentos"), texto: "Quanto o investimento rende com o tempo." },
  { Icone: Landmark, emoji: "•", nome: "Simulador de Renda Fixa", url: FS("simulador-de-renda-fixa"), texto: "Simule aplicações de renda fixa." },
  { Icone: PiggyBank, emoji: "•", nome: "Calculadora de Aposentadoria", url: FS("calculadora-de-aposentadoria"), texto: "Quanto juntar para se aposentar." },
];

export const NUM_LINKS_PUBLICOS = LINKS_PUBLICOS.reduce((n, g) => n + g.itens.length, 0);
export const NUM_FERRAMENTAS = FERRAMENTAS_HUB.reduce((n, g) => n + g.itens.length, 0) + FERRAMENTAS_SITE.length;

/* ═══ AS MENSAGENS DO WHATSAPP ════════════════════════════════════════════
   O mesmo conteúdo, no formato do WhatsApp (*negrito*, _itálico_, um link por
   linha para virar clicável). São quatro blocos porque mensagem comprida
   demais o WhatsApp corta em "Ler mais" e o link do fim some da vista. */
const blocoLinks = (itens: ItemLink[]) => itens.map((i) => `${i.emoji} *${i.nome}*\n${i.url}`).join("\n\n");

export function mensagensWhatsApp(): { titulo: string; texto: string }[] {
  const [adm, pessoal] = CONTAS;
  return [
    {
      titulo: "Acessos",
      texto: [
        "*NOVARE · Seus acessos* 🔐",
        `👤 *${adm.titulo}*\nE-mail: ${adm.email}`,
        `👤 *Sua conta pessoal (${pessoal.entra.join(" e ")})*\nE-mail: ${pessoal.email}`,
        `🔑 *Senha*\nÉ a que você cadastrou. Por segurança, ninguém da equipe consegue ver a sua senha.\nEsqueceu? Abra ${H}/login, toque em *"Esqueci minha senha"* e siga o e-mail que chega. A senha nova vale para todos os painéis.`,
      ].join("\n\n"),
    },
    {
      titulo: "Painéis da equipe",
      texto: `*NOVARE · Painéis da equipe* 🧰\n_Uso interno. Pedem login._\n\n${blocoLinks(PAINEIS)}`,
    },
    {
      titulo: "Links públicos",
      texto: `*NOVARE · Links* 🔗\n\n${blocoLinks(LINKS_PUBLICOS.flatMap((g) => g.itens).filter((i, n, todos) => todos.findIndex((o) => o.url === i.url) === n))}`,
    },
    {
      titulo: "Ferramentas grátis",
      texto: [
        `*NOVARE · Ferramentas grátis* 🧮\n\n📱 *Todas em um lugar*\n${TODAS_AS_FERRAMENTAS}`,
        ...FERRAMENTAS_HUB.map((g) => `${g.emoji} *${g.grupo}*\n${g.itens.map((i) => `• ${i.nome}\n${i.url}`).join("\n")}`),
        `🧭 *No site principal*\n${FERRAMENTAS_SITE.map((i) => `• ${i.nome}\n${i.url}`).join("\n")}`,
      ].join("\n\n"),
    },
  ];
}
