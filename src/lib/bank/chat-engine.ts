import {
  balanceSummary,
  displayCents,
  filterTransactions,
  monthlySummary,
  spendingByCategory,
  sumExpenses,
  sumIncome,
  topExpenses,
} from "./analytics";
import {
  ACCOUNTS,
  APP_NAME,
  CATEGORY_LABELS,
  DATA_SOURCE,
  DATA_START,
  REFERENCE_DATE,
  TRANSACTIONS,
  accountName,
} from "./data";
import {
  DEFAULT_CURRENCY,
  DEMO_RATE_LABEL,
  DEMO_RATE_NOTICE,
  formatDateBR,
  formatDateShort,
  formatMoney,
  percent,
  toCents,
  type DisplayCurrency,
} from "./money";
import {
  allData,
  currentMonth,
  lastMonth,
  overlapsData,
  parseNumberWord,
  parsePeriod,
  type Period,
} from "./period";
import type { Account, CategoryKey, Transaction } from "./types";

/** Moeda da resposta em curso. answerQuestion é síncrona e define este valor antes de montar o texto. */
let activeCurrency: DisplayCurrency = DEFAULT_CURRENCY;
const formatCents = (usdCents: number, opts: { sign?: boolean } = {}) => formatMoney(usdCents, activeCurrency, opts);

export type Intent =
  | "vazio"
  | "saudacao"
  | "ajuda"
  | "mcp"
  | "moeda"
  | "acao"
  | "fora_escopo"
  | "padroes"
  | "top_despesas"
  | "pendentes"
  | "divida_cartao"
  | "disponivel"
  | "gastos_mensais"
  | "gastos_categoria"
  | "gastos"
  | "transferencias"
  | "entradas"
  | "transacoes_recentes"
  | "contas"
  | "saldo"
  | "desconhecida";

export interface EngineAnswer {
  intent: Intent;
  text: string;
}

export interface EngineContext {
  lastIntent?: Intent | undefined;
  /** Moeda de exibição escolhida no seletor. Padrão: BRL. */
  currency?: DisplayCurrency | undefined;
}

interface Filters {
  account: Account | null;
  category: CategoryKey | null;
  period: Period | null;
}

export const SUGGESTIONS = [
  "Qual é o meu saldo?",
  "Quanto tenho disponível?",
  "Qual a dívida do cartão?",
  "Últimas transações",
  "Quanto gastei este mês?",
  "Gastos por categoria",
  "Top 5 despesas do mês",
  "Mostre três padrões",
  "Entradas do mês",
  "Transferências de dezembro",
  "Gastos no cartão em novembro",
  "Gastos mensais",
];

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[?!.,;:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const CATEGORY_PATTERNS: [CategoryKey, RegExp][] = [
  ["mercado", /\b(mercado|supermercado|feira)\b/],
  ["alimentacao", /\b(alimentacao|restaurantes?|comida|cafe|lanches?|delivery|refeicoes|refeicao)\b/],
  ["transporte", /\b(transportes?|combustivel|gasolina|posto|corridas?)\b/],
  ["moradia", /\b(moradia|aluguel|energia|luz|internet)\b/],
  ["assinaturas", /\b(assinaturas?|streaming)\b/],
  ["saude", /\b(saude|farmacia|academia|remedios?)\b/],
  ["lazer", /\b(lazer|cinema|viagem|viagens|entretenimento|passagem)\b/],
  ["compras", /\b(compras|lojas?|shopping|livraria|eletronicos?)\b/],
];

function detectFilters(n: string): Filters {
  let account: Account | null = null;
  if (/\b(corrente|checking)\b/.test(n)) account = ACCOUNTS.find((a) => a.type === "checking") ?? null;
  else if (/\b(poupanca|savings)\b/.test(n)) account = ACCOUNTS.find((a) => a.type === "savings") ?? null;
  else if (/\b(cartao|credito|credit)\b/.test(n)) account = ACCOUNTS.find((a) => a.type === "credit") ?? null;

  let category: CategoryKey | null = null;
  for (const [key, re] of CATEGORY_PATTERNS) {
    if (re.test(n)) {
      category = key;
      break;
    }
  }
  return { account, category, period: parsePeriod(n) };
}

const NUM = "(\\d{1,2}|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|quinze)";
const NOT_UNIT = "(?!\\s+(dias|mes|meses|semanas|padroes))";

function parseCount(n: string, fallback: number): number {
  const m =
    n.match(new RegExp(`\\b(?:top|ultimas|ultimos|maiores|principais)\\s+${NUM}\\b${NOT_UNIT}`)) ??
    n.match(new RegExp(`\\b${NUM}\\s+(?:maiores|ultimas|ultimos|principais|transacoes|despesas|gastos|lancamentos)\\b`));
  const v = parseNumberWord(m?.[1]);
  if (!v) return fallback;
  return Math.min(Math.max(v, 1), 20);
}

const FILTERABLE: Intent[] = [
  "gastos",
  "gastos_categoria",
  "entradas",
  "transferencias",
  "transacoes_recentes",
  "top_despesas",
  "pendentes",
];

function classify(n: string, f: Filters, ctx: EngineContext): Intent {
  if (!n) return "vazio";
  if (/^(faca|fazer|transfira|transferir|pague|pagar|envie|enviar|mande|mandar|bloqueie|cancele|agende)\b/.test(n))
    return "acao";
  if (/\bmcp\b|pluggy|plaid|open finance|conectad|integrac|dados reais|conta real|de onde vem|fonte dos dados/.test(n))
    return "mcp";
  if (/\bajuda\b|o que voce (faz|sabe|pode)|como funciona|o que posso perguntar|quais perguntas/.test(n))
    return "ajuda";
  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|hello|hi)\b/.test(n) && n.split(" ").length <= 4)
    return "saudacao";
  if (
    /taxa de (cambio|conversao)|qual (e )?a (taxa|moeda)|(em )?que moeda|\bconver(sao|te|tido|tidos)\b|(cotacao|cambio).*\b(dolar|usd|real|reais|brl)\b/.test(
      n,
    )
  )
    return "moeda";
  if (
    /investiment|emprestim|financiament|cotacao|cambio|bitcoin|cripto|\bacoes\b|imposto|\bscore\b|previs|\bpix\b|boleto|\bcdb\b|juros|senha|\bcpf\b|seguro|cashback|milhas|quanto vou|devo investir|vale a pena/.test(
      n,
    )
  )
    return "fora_escopo";
  if (/padrao|padroes|habitos?|insights?/.test(n)) return "padroes";
  const spendWord = /gast|despes|comprei|paguei|\bsaidas?\b/.test(n);
  if (/\b(maior|maiores|top|principais)\b/.test(n) && (spendWord || /compras?/.test(n))) return "top_despesas";
  if (/pendentes?/.test(n) && !/saldo/.test(n)) return "pendentes";
  if (
    /divida|fatura|\bdevo\b|limite/.test(n) ||
    (f.account?.type === "credit" && /saldo|quanto (eu )?tenho/.test(n) && !spendWord)
  )
    return "divida_cartao";
  if (/disponive(l|is)/.test(n)) return "disponivel";
  if (spendWord && /mensal|mensais|por mes|mes a mes|cada mes/.test(n)) return "gastos_mensais";
  if (/(por|cada|em cada) categorias?|\bcategorias\b/.test(n)) return "gastos_categoria";
  if (spendWord) return "gastos";
  if (/transfer/.test(n)) return "transferencias";
  if (/entradas?|receitas?|recebi|salario|\brenda\b|ganhei|rendimentos?|depositos?/.test(n)) return "entradas";
  if (/ultimas|recentes?|transac|extrato|movimentac|lancamentos?/.test(n)) return "transacoes_recentes";
  if (/saldos?|quanto (eu )?tenho|dinheiro/.test(n)) return "saldo";
  if (/\bcontas?\b/.test(n)) return "contas";
  // Perguntas de continuação: "e em novembro?", "e no cartão?", "e mercado?"
  if (f.category) return "gastos";
  if (f.account || f.period) {
    if (ctx.lastIntent && FILTERABLE.includes(ctx.lastIntent)) return ctx.lastIntent;
    if (f.account && !f.period) return f.account.type === "credit" ? "divida_cartao" : "saldo";
    return "gastos";
  }
  return "desconhecida";
}

function txLine(t: Transaction, withAccount = true): string {
  const parts = [formatDateShort(t.date), t.name, formatCents(displayCents(t), { sign: true }), CATEGORY_LABELS[t.category]];
  if (withAccount) parts.push(accountName(t.account_id));
  if (t.pending) parts.push("pendente");
  return `- ${parts.join(" · ")}`;
}

function scopeSuffix(f: Filters): string {
  const parts: string[] = [];
  if (f.category) parts.push(`categoria ${CATEGORY_LABELS[f.category]}`);
  if (f.account) parts.push(f.account.name);
  return parts.length ? ` — ${parts.join(", ")}` : "";
}

function noCoverage(p: Period): string {
  return [
    `Não tenho dados para ${p.label}.`,
    `A ${DATA_SOURCE} cobre apenas de ${formatDateBR(DATA_START)} a ${formatDateBR(REFERENCE_DATE)}, então não vou estimar nem inventar valores fora desse intervalo.`,
  ].join("\n");
}

const CAPABILITIES = [
  "- Saldos e valores disponíveis por conta",
  "- Contas cadastradas e dívida do cartão",
  "- Transações recentes e pendentes",
  "- Gastos por mês, período, categoria ou conta",
  "- Maiores despesas e três padrões de gastos",
  "- Entradas e transferências",
];

function answerBalance(f: Filters): string {
  const b = balanceSummary();
  if (f.account && f.account.type !== "credit") {
    const a = f.account;
    return [
      `**${a.name}** (fictícia, final ${a.mask}) em ${formatDateBR(REFERENCE_DATE)}`,
      `- Saldo atual: ${formatCents(toCents(a.balances.current))}`,
      `- Disponível: ${formatCents(toCents(a.balances.available ?? 0))}`,
      "A diferença entre atual e disponível corresponde a lançamentos ainda pendentes.",
    ].join("\n");
  }
  const lines = [`**Saldos em ${formatDateBR(REFERENCE_DATE)}**`];
  for (const a of ACCOUNTS) {
    if (a.type === "credit") continue;
    lines.push(
      `- ${a.name}: atual ${formatCents(toCents(a.balances.current))} · disponível ${formatCents(toCents(a.balances.available ?? 0))}`,
    );
  }
  lines.push(`- **Total em contas: atual ${formatCents(b.currentCash)} · disponível ${formatCents(b.availableCash)}**`);
  lines.push(
    `O cartão de crédito fica fora desse total: a dívida de ${formatCents(b.cardDebt)} e o limite de ${formatCents(b.cardLimit)} não são saldo.`,
  );
  return lines.join("\n");
}

function answerAvailable(f: Filters): string {
  const b = balanceSummary();
  if (f.account?.type === "credit") {
    return [
      "O cartão de crédito não tem saldo disponível: ele representa uma dívida.",
      `- Dívida atual: ${formatCents(b.cardDebt)}`,
      `- Limite: ${formatCents(b.cardLimit)}`,
      `- Limite ainda não utilizado: ${formatCents(b.cardRemainingCredit)} (crédito, não dinheiro seu)`,
      `Seu dinheiro disponível em contas é ${formatCents(b.availableCash)}.`,
    ].join("\n");
  }
  if (f.account) {
    return `**${f.account.name}**: disponível ${formatCents(toCents(f.account.balances.available ?? 0))} (saldo atual ${formatCents(toCents(f.account.balances.current))}).`;
  }
  const lines = [`**Disponível em ${formatDateBR(REFERENCE_DATE)}: ${formatCents(b.availableCash)}**`];
  for (const a of ACCOUNTS) {
    if (a.type !== "credit") lines.push(`- ${a.name}: ${formatCents(toCents(a.balances.available ?? 0))}`);
  }
  lines.push("O limite e a dívida do cartão de crédito não entram no valor disponível.");
  return lines.join("\n");
}

function answerDebt(): string {
  const b = balanceSummary();
  const cardPending = sumExpenses(filterTransactions({ accountId: "acc_credit", pending: true })).total;
  return [
    `**Cartão de Crédito** (fictício) em ${formatDateBR(REFERENCE_DATE)}`,
    `- Dívida atual: ${formatCents(b.cardDebt)}`,
    `- Limite total: ${formatCents(b.cardLimit)}`,
    `- Limite utilizado: ${percent(b.cardDebt, b.cardLimit)}`,
    `- Limite ainda não utilizado: ${formatCents(b.cardRemainingCredit)}`,
    `- Compras pendentes no cartão: ${formatCents(cardPending)}`,
    "A dívida é uma obrigação e o limite é crédito: nenhum dos dois conta como saldo disponível.",
  ].join("\n");
}

function answerAccounts(): string {
  const lines = ["**Contas da amostra** (todas fictícias, moeda original USD)"];
  for (const a of ACCOUNTS) {
    if (a.type === "credit") {
      lines.push(
        `- ${a.name} (final ${a.mask}): dívida ${formatCents(toCents(a.balances.current))} · limite ${formatCents(toCents(a.balances.limit ?? 0))}`,
      );
    } else {
      lines.push(
        `- ${a.name} (final ${a.mask}): atual ${formatCents(toCents(a.balances.current))} · disponível ${formatCents(toCents(a.balances.available ?? 0))}`,
      );
    }
  }
  return lines.join("\n");
}

function answerSpending(f: Filters): string {
  const period = f.period ?? currentMonth();
  if (!overlapsData(period)) return noCoverage(period);
  const txs = filterTransactions({
    kind: "expense",
    period,
    accountId: f.account?.id,
    category: f.category ?? undefined,
  });
  const s = sumExpenses(txs);
  const head = `**Gastos em ${period.label}${scopeSuffix(f)}**`;
  if (txs.length === 0) return `${head}\nNão há gastos na amostra para esse filtro.`;
  const lines = [
    head,
    `- Pagos: ${formatCents(s.paid)}`,
    `- Pendentes: ${formatCents(s.pending)}`,
    `- **Total: ${formatCents(s.total)}** em ${txs.length} ${txs.length === 1 ? "transação" : "transações"}`,
  ];
  if (f.category || f.account || txs.length <= 6) {
    lines.push("Lançamentos:");
    for (const t of txs.slice(0, 8)) lines.push(txLine(t, !f.account));
    if (txs.length > 8) lines.push(`… e mais ${txs.length - 8}. Veja todos em Contas e transações.`);
  }
  lines.push("Transferências entre contas e pagamentos de fatura não são contados como gasto.");
  return lines.join("\n");
}

function answerByCategory(f: Filters): string {
  const period = f.period ?? currentMonth();
  if (!overlapsData(period)) return noCoverage(period);
  const txs = filterTransactions({ kind: "expense", period, accountId: f.account?.id });
  const cats = spendingByCategory(txs);
  const head = `**Gastos por categoria em ${period.label}${f.account ? ` — ${f.account.name}` : ""}**`;
  if (cats.length === 0) return `${head}\nNão há gastos na amostra para esse filtro.`;
  const total = sumExpenses(txs);
  const lines = [head];
  for (const c of cats) {
    const pend = c.pending > 0 ? ` (inclui ${formatCents(c.pending)} pendente)` : "";
    lines.push(`- ${c.label}: ${formatCents(c.total)} · ${percent(c.total, total.total)}${pend}`);
  }
  lines.push(`**Total: ${formatCents(total.total)}** (pagos ${formatCents(total.paid)} · pendentes ${formatCents(total.pending)})`);
  lines.push("Transferências não entram no cálculo.");
  return lines.join("\n");
}

function answerMonthly(f: Filters): string {
  const txs = filterTransactions({ accountId: f.account?.id, category: f.category ?? undefined });
  const months = monthlySummary(txs);
  const lines = [`**Gastos mensais${scopeSuffix(f)}**`];
  for (const m of months) {
    const pend = m.expensesPending > 0 ? ` (pagos ${formatCents(m.expensesPaid)} · pendentes ${formatCents(m.expensesPending)})` : "";
    const partial = m.key === REFERENCE_DATE.slice(0, 7) ? ` — parcial, até ${formatDateShort(REFERENCE_DATE)}` : "";
    lines.push(`- ${m.label}: ${formatCents(m.expensesPaid + m.expensesPending)}${pend}${partial}`);
  }
  lines.push("Transferências não entram no cálculo.");
  return lines.join("\n");
}

function answerTop(n: string, f: Filters): string {
  const period = f.period ?? currentMonth();
  if (!overlapsData(period)) return noCoverage(period);
  const count = parseCount(n, 5);
  const txs = filterTransactions({ period, accountId: f.account?.id, category: f.category ?? undefined });
  const top = topExpenses(txs, count);
  const head = `**Maiores despesas em ${period.label}${scopeSuffix(f)}**`;
  if (top.length === 0) return `${head}\nNão há despesas na amostra para esse filtro.`;
  const lines = [head];
  top.forEach((t, i) => {
    lines.push(
      `- ${i + 1}. ${t.name} — ${formatCents(toCents(t.amount))} · ${formatDateShort(t.date)} · ${CATEGORY_LABELS[t.category]} · ${accountName(t.account_id)}${t.pending ? " · pendente" : ""}`,
    );
  });
  if (top.length < count) lines.push(`Só existem ${top.length} despesas nesse filtro.`);
  return lines.join("\n");
}

function answerIncome(f: Filters): string {
  const period = f.period ?? currentMonth();
  if (!overlapsData(period)) return noCoverage(period);
  const txs = filterTransactions({ kind: "income", period, accountId: f.account?.id });
  const head = `**Entradas em ${period.label}${f.account ? ` — ${f.account.name}` : ""}**`;
  if (txs.length === 0) return `${head}\nNão há entradas na amostra para esse filtro.`;
  const s = sumIncome(txs);
  const lines = [head, `- **Total: ${formatCents(s.total)}** (confirmadas ${formatCents(s.paid)} · pendentes ${formatCents(s.pending)})`];
  for (const t of txs.slice(0, 10)) lines.push(txLine(t, !f.account));
  lines.push("Transferências entre contas próprias não são contadas como entrada.");
  return lines.join("\n");
}

function answerTransfers(f: Filters): string {
  const period = f.period ?? currentMonth();
  if (!overlapsData(period)) return noCoverage(period);
  const txs = filterTransactions({ kind: "transfer", period, accountId: f.account?.id });
  const head = `**Transferências em ${period.label}${f.account ? ` — ${f.account.name}` : ""}**`;
  if (txs.length === 0) return `${head}\nNão há transferências na amostra para esse filtro.`;
  let out = 0;
  let inn = 0;
  for (const t of txs) {
    const c = toCents(t.amount);
    if (c > 0) out += c;
    else inn += -c;
  }
  const lines = [head, `- Saídas: ${formatCents(out)}`, `- Entradas: ${formatCents(inn)}`];
  for (const t of txs.slice(0, 10)) lines.push(txLine(t, !f.account));
  lines.push("Cada transferência aparece nas duas contas envolvidas e não entra em gastos nem em entradas.");
  return lines.join("\n");
}

function answerRecent(n: string, f: Filters): string {
  const period = f.period ?? allData();
  if (!overlapsData(period)) return noCoverage(period);
  const count = parseCount(n, 8);
  const all = filterTransactions({ period, accountId: f.account?.id, category: f.category ?? undefined });
  const head = `**Últimas transações${scopeSuffix(f)}${f.period ? ` em ${period.label}` : ""}**`;
  if (all.length === 0) return `${head}\nNão há transações na amostra para esse filtro.`;
  const list = all.slice(0, count);
  const lines = [head, ...list.map((t) => txLine(t, !f.account))];
  lines.push(`Mostrando ${list.length} de ${all.length}, da mais recente para a mais antiga. Saídas com sinal negativo, entradas com positivo.`);
  return lines.join("\n");
}

function answerPending(f: Filters): string {
  const txs = filterTransactions({ pending: true, accountId: f.account?.id });
  const head = `**Lançamentos pendentes${f.account ? ` — ${f.account.name}` : ""}**`;
  if (txs.length === 0) return `${head}\nNão há lançamentos pendentes na amostra para esse filtro.`;
  const exp = sumExpenses(txs);
  return [
    head,
    ...txs.map((t) => txLine(t, !f.account)),
    `Gastos pendentes: ${formatCents(exp.pending)}. Transferências pendentes não contam como gasto.`,
  ].join("\n");
}

function answerPatterns(): string {
  const now = currentMonth();
  const prev = lastMonth();
  const nowTx = filterTransactions({ kind: "expense", period: now });
  const cats = spendingByCategory(nowTx);
  const totalNow = sumExpenses(nowTx).total;
  const totalPrev = sumExpenses(filterTransactions({ kind: "expense", period: prev })).total;
  const top = cats[0];
  const lines = [`**Três padrões observados na amostra**`];

  if (top) {
    lines.push(
      `- 1. Maior categoria: ${top.label} concentra ${percent(top.total, totalNow)} dos gastos de ${now.label} (${formatCents(top.total)} de ${formatCents(totalNow)}).`,
    );
  }

  const byName = new Map<string, Transaction[]>();
  for (const t of TRANSACTIONS) {
    if (t.kind !== "expense") continue;
    const list = byName.get(t.name) ?? [];
    list.push(t);
    byName.set(t.name, list);
  }
  const recurring = [...byName.entries()]
    .filter(([, list]) => new Set(list.map((t) => t.date.slice(0, 7))).size >= 3)
    .map(([name, list]) => {
      const last = list[list.length - 1];
      return { name, months: list.length, last: last ? toCents(last.amount) : 0 };
    })
    .sort((a, b) => b.last - a.last);
  if (recurring.length > 0) {
    lines.push(
      `- 2. Gastos recorrentes (aparecem em 3 meses): ${recurring.map((r) => `${r.name} (último: ${formatCents(r.last)})`).join("; ")}.`,
    );
  } else {
    lines.push("- 2. Não há gastos que se repitam em três meses na amostra.");
  }

  const diff = totalNow - totalPrev;
  const direction = diff > 0 ? "acima" : diff < 0 ? "abaixo" : "igual";
  lines.push(
    `- 3. Ritmo do mês: ${now.label} soma ${formatCents(totalNow)} em gastos, ${formatCents(Math.abs(diff))} ${direction} de ${prev.label} (${formatCents(totalPrev)}). O mês atual ainda está em andamento.`,
  );
  lines.push("São observações calculadas sobre dados fictícios, não recomendações financeiras.");
  return lines.join("\n");
}

function answerMcp(): string {
  return [
    "**Esta demonstração não está conectada a nenhum banco ou provedor.**",
    `Todas as respostas vêm de uma ${DATA_SOURCE} que fica dentro do próprio aplicativo.`,
    "- MCP (Model Context Protocol) é um padrão aberto que permite a um assistente consultar ferramentas e dados externos por meio de um servidor.",
    "- Pluggy (Open Finance no Brasil) e Plaid (América do Norte e Europa) são agregadores que entregam contas e transações por API, com consentimento do titular.",
    "- Em uma etapa futura, um servidor com segredos protegidos poderia consultar um desses provedores e entregar os dados no mesmo formato usado aqui.",
    "Nada disso está ativo agora: não há credenciais, contas reais nem chamadas externas.",
  ].join("\n");
}

function answerCurrency(): string {
  return [
    "**Moeda de exibição**",
    "- Os dados da amostra estão em dólares (USD) e não são alterados.",
    `- Por padrão, os valores aparecem em reais (BRL), convertidos pela taxa demonstrativa de ${DEMO_RATE_LABEL}.`,
    "- Essa taxa é fictícia e fixa: não é cotação real e não vem de nenhum serviço de câmbio.",
    "- Use o seletor R$ / US$ no topo da tela para ver os valores originais em dólares.",
  ].join("\n");
}

const NO_MONEY: Intent[] = ["vazio", "saudacao", "ajuda", "mcp", "moeda", "acao", "fora_escopo", "desconhecida"];

/** "saldo em dólares" ou "gastos em reais" valem só para aquela resposta. */
function currencyFromQuestion(n: string): DisplayCurrency | null {
  if (/\b(dolar|dolares|usd)\b/.test(n)) return "USD";
  if (/\b(reais|brl)\b/.test(n)) return "BRL";
  return null;
}

function currencyNote(): string {
  return activeCurrency === "BRL"
    ? `Valores em reais, convertidos do original em USD pela ${DEMO_RATE_NOTICE}.`
    : "Valores na moeda original da amostra (USD), sem conversão.";
}

function answerHelp(greeting: boolean): string {
  return [
    greeting
      ? `Olá! Sou o assistente do ${APP_NAME}, um banco educativo de demonstração.`
      : "**O que posso responder**",
    `Uso apenas uma ${DATA_SOURCE} com data de referência ${formatDateBR(REFERENCE_DATE)}:`,
    ...CAPABILITIES,
    "Você pode combinar período, categoria e conta. Exemplo: “gastos com mercado na conta corrente em novembro”.",
  ].join("\n");
}

export function answerQuestion(question: string, ctx: EngineContext = {}): EngineAnswer {
  const n = normalize(question);
  const f = detectFilters(n);
  const intent = classify(n, f, ctx);
  activeCurrency = currencyFromQuestion(n) ?? ctx.currency ?? DEFAULT_CURRENCY;
  const body = ((): string => {
    switch (intent) {
      case "vazio":
        return "Digite uma pergunta sobre saldos, contas, transações ou gastos.";
      case "saudacao":
        return answerHelp(true);
      case "ajuda":
        return answerHelp(false);
      case "mcp":
        return answerMcp();
      case "moeda":
        return answerCurrency();
      case "acao":
        return "Não executo operações como transferências, pagamentos ou bloqueios. Este é um ambiente de demonstração somente para consulta, com dados fictícios.";
      case "fora_escopo":
        return [
          "Essa pergunta está fora do que a amostra cobre, e eu não invento valores nem faço previsões ou recomendações.",
          "Posso ajudar com:",
          ...CAPABILITIES,
        ].join("\n");
      case "padroes":
        return answerPatterns();
      case "top_despesas":
        return answerTop(n, f);
      case "pendentes":
        return answerPending(f);
      case "divida_cartao":
        return answerDebt();
      case "disponivel":
        return answerAvailable(f);
      case "gastos_mensais":
        return answerMonthly(f);
      case "gastos_categoria":
        return answerByCategory(f);
      case "gastos":
        return answerSpending(f);
      case "transferencias":
        return answerTransfers(f);
      case "entradas":
        return answerIncome(f);
      case "transacoes_recentes":
        return answerRecent(n, f);
      case "contas":
        return answerAccounts();
      case "saldo":
        return answerBalance(f);
      case "desconhecida":
        return [
          "Não entendi essa pergunta ou ela está fora da cobertura desta demonstração. Prefiro não responder a inventar um valor.",
          "Tente algo como:",
          ...CAPABILITIES,
        ].join("\n");
    }
  })();
  const text = !NO_MONEY.includes(intent) && body.includes("$") ? `${body}\n${currencyNote()}` : body;
  return { intent, text };
}