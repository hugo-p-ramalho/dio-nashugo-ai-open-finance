import { ACCOUNTS, CATEGORY_LABELS, DATA_START, REFERENCE_DATE, TRANSACTIONS } from "./data";
import { toCents } from "./money";
import { inPeriod, monthKeyLabel, type Period } from "./period";
import type { CategoryKey, Transaction, TxKind } from "./types";

export interface TxFilter {
  accountId?: string | undefined;
  category?: CategoryKey | undefined;
  kind?: TxKind | undefined;
  pending?: boolean | undefined;
  period?: Period | undefined;
  query?: string | undefined;
}

const stripAccents = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Filtra e devolve da mais recente para a mais antiga. */
export function filterTransactions(f: TxFilter = {}, source: Transaction[] = TRANSACTIONS): Transaction[] {
  const q = f.query ? stripAccents(f.query.trim()) : "";
  return source
    .filter(
      (t) =>
        (!f.accountId || t.account_id === f.accountId) &&
        (!f.category || t.category === f.category) &&
        (!f.kind || t.kind === f.kind) &&
        (f.pending === undefined || t.pending === f.pending) &&
        (!f.period || inPeriod(t.date, f.period)) &&
        (!q || stripAccents(t.name).includes(q)),
    )
    .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));
}

export interface Split {
  paid: number;
  pending: number;
  total: number;
}

function split(txs: Transaction[], sign: 1 | -1): Split {
  let paid = 0;
  let pending = 0;
  for (const t of txs) {
    const c = sign * toCents(t.amount);
    if (t.pending) pending += c;
    else paid += c;
  }
  return { paid, pending, total: paid + pending };
}

/** Gastos em centavos. Transferências e entradas nunca entram. */
export function sumExpenses(txs: Transaction[]): Split {
  return split(
    txs.filter((t) => t.kind === "expense"),
    1,
  );
}

/** Entradas em centavos (valor positivo). Transferências não entram. */
export function sumIncome(txs: Transaction[]): Split {
  return split(
    txs.filter((t) => t.kind === "income"),
    -1,
  );
}

export interface CategoryTotal extends Split {
  category: CategoryKey;
  label: string;
  count: number;
}

export function spendingByCategory(txs: Transaction[]): CategoryTotal[] {
  const map = new Map<CategoryKey, Transaction[]>();
  for (const t of txs) {
    if (t.kind !== "expense") continue;
    const list = map.get(t.category) ?? [];
    list.push(t);
    map.set(t.category, list);
  }
  return [...map.entries()]
    .map(([category, list]) => ({
      category,
      label: CATEGORY_LABELS[category],
      count: list.length,
      ...sumExpenses(list),
    }))
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
}

export interface MonthSummary {
  key: string;
  label: string;
  expensesPaid: number;
  expensesPending: number;
  income: number;
}

export function monthlySummary(txs: Transaction[]): MonthSummary[] {
  const keys: string[] = [];
  const [sy, sm] = DATA_START.split("-").map(Number);
  const [ey, em] = REFERENCE_DATE.split("-").map(Number);
  let y = sy ?? 0;
  let m = sm ?? 1;
  while (y < (ey ?? 0) || (y === ey && m <= (em ?? 0))) {
    keys.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return keys.map((key) => {
    const list = txs.filter((t) => t.date.startsWith(key));
    const exp = sumExpenses(list);
    return {
      key,
      label: monthKeyLabel(key),
      expensesPaid: exp.paid,
      expensesPending: exp.pending,
      income: sumIncome(list).total,
    };
  });
}

export function topExpenses(txs: Transaction[], n: number): Transaction[] {
  return txs
    .filter((t) => t.kind === "expense")
    .sort((a, b) => toCents(b.amount) - toCents(a.amount) || b.date.localeCompare(a.date))
    .slice(0, n);
}

export interface BalanceSummary {
  /** Soma do disponível das contas de depósito. Nunca inclui o cartão. */
  availableCash: number;
  currentCash: number;
  cardDebt: number;
  cardLimit: number;
  /** Limite menos dívida: crédito utilizável, não é saldo. */
  cardRemainingCredit: number;
}

export function balanceSummary(): BalanceSummary {
  let availableCash = 0;
  let currentCash = 0;
  let cardDebt = 0;
  let cardLimit = 0;
  for (const a of ACCOUNTS) {
    if (a.type === "credit") {
      cardDebt += toCents(a.balances.current);
      cardLimit += toCents(a.balances.limit ?? 0);
    } else {
      currentCash += toCents(a.balances.current);
      availableCash += toCents(a.balances.available ?? 0);
    }
  }
  return { availableCash, currentCash, cardDebt, cardLimit, cardRemainingCredit: cardLimit - cardDebt };
}

/** Valor para exibição: entradas positivas, saídas negativas. */
export function displayCents(t: Transaction): number {
  return -toCents(t.amount);
}