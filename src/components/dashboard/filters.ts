import { EXPENSE_CATEGORIES } from "@/lib/bank/data";
import { allData, currentMonth, lastMonth, lastMonths, type Period } from "@/lib/bank/period";
import type { CategoryKey } from "@/lib/bank/types";

export const ALL = "todas";

export const PERIOD_OPTIONS = [
  { value: "mes", label: "Este mês" },
  { value: "mes-passado", label: "Mês passado" },
  { value: "3m", label: "Últimos 3 meses" },
  { value: "tudo", label: "Todo o período" },
] as const;

export function periodFromKey(key: string | undefined): Period {
  switch (key) {
    case "mes":
      return currentMonth();
    case "mes-passado":
      return lastMonth();
    case "3m":
      return lastMonths(3);
    default:
      return allData();
  }
}

export const CATEGORY_COLORS: Record<CategoryKey, string> = {
  moradia: "var(--chart-1)",
  mercado: "var(--chart-2)",
  alimentacao: "var(--chart-3)",
  transporte: "var(--chart-4)",
  compras: "var(--chart-5)",
  lazer: "var(--chart-6)",
  saude: "var(--chart-7)",
  assinaturas: "var(--chart-8)",
  salario: "var(--success)",
  rendimentos: "var(--success)",
  transferencia: "var(--muted-foreground)",
};

export function isExpenseCategory(v: string | undefined): v is CategoryKey {
  return !!v && (EXPENSE_CATEGORIES as string[]).includes(v);
}