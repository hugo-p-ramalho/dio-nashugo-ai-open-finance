export type AccountType = "checking" | "savings" | "credit";
export type TxKind = "expense" | "income" | "transfer";
export type CategoryKey =
  | "alimentacao"
  | "mercado"
  | "transporte"
  | "moradia"
  | "assinaturas"
  | "saude"
  | "lazer"
  | "compras"
  | "salario"
  | "rendimentos"
  | "transferencia";

/** Formato inspirado no Plaid. Valores em dólares (decimal); os cálculos usam centavos inteiros. */
export interface Account {
  id: string;
  name: string;
  official_name: string;
  type: AccountType;
  mask: string;
  currency: "USD";
  balances: {
    /** Contas de depósito: saldo atual. Cartão: dívida atual. */
    current: number;
    /** Apenas contas de depósito. No cartão é null: limite não é saldo. */
    available: number | null;
    /** Apenas cartão de crédito. */
    limit: number | null;
  };
}

export interface Transaction {
  id: string;
  account_id: string;
  /** ISO AAAA-MM-DD */
  date: string;
  name: string;
  /** Convenção Plaid: saída positiva, entrada negativa. No cartão, positivo aumenta a dívida. */
  amount: number;
  currency: "USD";
  category: CategoryKey;
  pending: boolean;
  kind: TxKind;
}