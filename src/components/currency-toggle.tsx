import { CURRENCY_SYMBOL, type DisplayCurrency } from "@/lib/bank/money";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/utils";

const OPTIONS: { value: DisplayCurrency; label: string }[] = [
  { value: "BRL", label: "Exibir valores em reais (BRL), pela taxa demonstrativa" },
  { value: "USD", label: "Exibir valores em dólares (USD), moeda original da amostra" },
];

export function CurrencyToggle() {
  const { currency, setCurrency } = useCurrency();
  return (
    <div role="group" aria-label="Moeda de exibição" className="flex items-center rounded-md border bg-background p-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => setCurrency(o.value)}
          aria-pressed={currency === o.value}
          aria-label={o.label}
          title={o.label}
          className={cn(
            "tabular rounded px-2 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            currency === o.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
          )}
        >
          {CURRENCY_SYMBOL[o.value]}
        </button>
      ))}
    </div>
  );
}