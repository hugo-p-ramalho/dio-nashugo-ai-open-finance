import type { Account, CategoryKey, Transaction, TxKind } from "./types";

/**
 * AMOSTRA LOCAL SINTÉTICA — todos os dados abaixo são fictícios.
 * Nenhuma conta, pessoa, empresa ou credencial real. Sem conexão bancária.
 */
export const APP_NAME = "Nashugo AI — DIO";
export const DATA_SOURCE = "amostra local sintética";
export const REFERENCE_DATE = "2026-12-15";
export const DATA_START = "2026-10-01";
export const DEMO_NOTICE = "Demonstração — dados fictícios, sem conexão bancária";

export const ACCOUNTS: Account[] = [
  {
    id: "acc_checking",
    name: "Conta Corrente",
    official_name: "Conta Corrente Demo (fictícia)",
    type: "checking",
    mask: "0001",
    currency: "USD",
    balances: { current: 1100, available: 1000, limit: null },
  },
  {
    id: "acc_savings",
    name: "Poupança",
    official_name: "Poupança Demo (fictícia)",
    type: "savings",
    mask: "0002",
    currency: "USD",
    balances: { current: 2100, available: 2000, limit: null },
  },
  {
    id: "acc_credit",
    name: "Cartão de Crédito",
    official_name: "Cartão de Crédito Demo (fictício)",
    type: "credit",
    mask: "0003",
    currency: "USD",
    balances: { current: 410, available: null, limit: 1000 },
  },
];

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  alimentacao: "Alimentação",
  mercado: "Mercado",
  transporte: "Transporte",
  moradia: "Moradia",
  assinaturas: "Assinaturas",
  saude: "Saúde",
  lazer: "Lazer",
  compras: "Compras",
  salario: "Salário",
  rendimentos: "Rendimentos",
  transferencia: "Transferência",
};

export const EXPENSE_CATEGORIES: CategoryKey[] = [
  "moradia",
  "mercado",
  "alimentacao",
  "transporte",
  "compras",
  "lazer",
  "saude",
  "assinaturas",
];

export const KIND_LABELS: Record<TxKind, string> = {
  expense: "Gasto",
  income: "Entrada",
  transfer: "Transferência",
};

let seq = 0;
function tx(
  account_id: string,
  date: string,
  name: string,
  amount: number,
  category: CategoryKey,
  kind: TxKind,
  pending = false,
): Transaction {
  seq += 1;
  return {
    id: `tx_${String(seq).padStart(4, "0")}`,
    account_id,
    date,
    name,
    amount,
    currency: "USD",
    category,
    pending,
    kind,
  };
}

const CHK = "acc_checking";
const SAV = "acc_savings";
const CRD = "acc_credit";

/** Em ordem cronológica. Saída positiva, entrada negativa (convenção Plaid). */
export const TRANSACTIONS: Transaction[] = [
  // Outubro/2026
  tx(CHK, "2026-10-02", "Internet Fibra Demo", 49.9, "moradia", "expense"),
  tx(CHK, "2026-10-05", "Salário — Empresa Exemplo Ltda", -2400, "salario", "income"),
  tx(CHK, "2026-10-05", "Aluguel — Imobiliária Modelo", 850, "moradia", "expense"),
  tx(CRD, "2026-10-13", "StreamFlix Demo", 15.99, "assinaturas", "expense"),
  tx(CRD, "2026-10-20", "Passagem Aérea Demo", 210, "lazer", "expense"),
  tx(CHK, "2026-10-27", "Mercado Bom Preço", 98.75, "mercado", "expense"),
  // Novembro/2026
  tx(SAV, "2026-11-01", "Rendimento da poupança", -4.1, "rendimentos", "income"),
  tx(CHK, "2026-11-03", "Restaurante Sabor & Cia", 31.5, "alimentacao", "expense"),
  tx(CHK, "2026-11-05", "Salário — Empresa Exemplo Ltda", -2400, "salario", "income"),
  tx(CHK, "2026-11-05", "Aluguel — Imobiliária Modelo", 850, "moradia", "expense"),
  tx(CHK, "2026-11-10", "Pagamento da fatura do cartão", 200, "transferencia", "transfer"),
  tx(CRD, "2026-11-10", "Pagamento de fatura recebido", -200, "transferencia", "transfer"),
  tx(CRD, "2026-11-13", "StreamFlix Demo", 15.99, "assinaturas", "expense"),
  tx(CHK, "2026-11-18", "Academia Movimento", 39.9, "saude", "expense"),
  tx(CRD, "2026-11-21", "Livraria Página Um", 37.8, "compras", "expense"),
  tx(CRD, "2026-11-25", "App de Transporte Vai", 18.6, "transporte", "expense"),
  tx(CHK, "2026-11-28", "Mercado Bom Preço", 112.4, "mercado", "expense"),
  // Dezembro/2026
  tx(SAV, "2026-12-01", "Rendimento da poupança", -4.35, "rendimentos", "income"),
  tx(CRD, "2026-12-01", "Cinema Estrela", 24, "lazer", "expense"),
  tx(CHK, "2026-12-02", "Energia Elétrica Demo", 64.1, "moradia", "expense"),
  tx(CRD, "2026-12-03", "Loja Tech Demo", 129.9, "compras", "expense"),
  tx(CHK, "2026-12-04", "Transferência para Poupança", 300, "transferencia", "transfer"),
  tx(SAV, "2026-12-04", "Transferência da Conta Corrente", -300, "transferencia", "transfer"),
  tx(CHK, "2026-12-05", "Salário — Empresa Exemplo Ltda", -2400, "salario", "income"),
  tx(CHK, "2026-12-05", "Aluguel — Imobiliária Modelo", 850, "moradia", "expense"),
  tx(CHK, "2026-12-08", "Pagamento da fatura do cartão", 150, "transferencia", "transfer"),
  tx(CRD, "2026-12-08", "Pagamento de fatura recebido", -150, "transferencia", "transfer"),
  tx(CRD, "2026-12-09", "Posto Rota Verde", 41.3, "transporte", "expense"),
  tx(CHK, "2026-12-10", "Farmácia Vida", 22.75, "saude", "expense"),
  tx(CRD, "2026-12-12", "Restaurante Sabor & Cia", 48.2, "alimentacao", "expense"),
  tx(CRD, "2026-12-13", "StreamFlix Demo", 15.99, "assinaturas", "expense"),
  tx(SAV, "2026-12-14", "Transferência para Conta Corrente", 100, "transferencia", "transfer", true),
  tx(CHK, "2026-12-14", "Mercado Bom Preço", 93.5, "mercado", "expense", true),
  tx(CHK, "2026-12-15", "Café Aurora", 6.5, "alimentacao", "expense", true),
];

export function getAccount(id: string): Account | undefined {
  return ACCOUNTS.find((a) => a.id === id);
}

export function accountName(id: string): string {
  return getAccount(id)?.name ?? "Conta desconhecida";
}