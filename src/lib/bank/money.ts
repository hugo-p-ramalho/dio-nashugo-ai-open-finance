/** Converte o valor decimal do dataset para centavos inteiros. */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export type DisplayCurrency = "BRL" | "USD";

/** A amostra é guardada em USD. BRL é só exibição, convertida no último passo. */
export const DEFAULT_CURRENCY: DisplayCurrency = "BRL";
export const CURRENCY_SYMBOL: Record<DisplayCurrency, string> = { BRL: "R$", USD: "US$" };

/**
 * TAXA DEMONSTRATIVA, fixa e fictícia: reais por dólar. Não é cotação real nem vem de serviço de câmbio.
 * É um inteiro para que a conversão de centavos continue exata.
 */
export const DEMO_BRL_PER_USD = 5;

/** Converte centavos de dólar (valor original) para centavos da moeda de exibição. */
export function convertCents(usdCents: number, currency: DisplayCurrency): number {
  return currency === "BRL" ? usdCents * DEMO_BRL_PER_USD : usdCents;
}

function formatWith(symbol: string, cents: number, opts: { sign?: boolean }): string {
  const abs = Math.abs(cents);
  const whole = Math.trunc(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const frac = String(abs % 100).padStart(2, "0");
  const prefix = cents < 0 ? "-" : opts.sign && cents > 0 ? "+" : "";
  return `${prefix}${symbol} ${whole},${frac}`;
}

/** Formata centavos de dólar no valor original: "US$ 1.234,56", sem aritmética de ponto flutuante. */
export function formatCents(cents: number, opts: { sign?: boolean } = {}): string {
  return formatWith(CURRENCY_SYMBOL.USD, cents, opts);
}

/** Recebe sempre centavos de dólar e formata na moeda de exibição pedida. */
export function formatMoney(usdCents: number, currency: DisplayCurrency, opts: { sign?: boolean } = {}): string {
  return formatWith(CURRENCY_SYMBOL[currency], convertCents(usdCents, currency), opts);
}

/** "R$ 5,00 por US$ 1,00", derivado da constante da taxa. */
export const DEMO_RATE_LABEL = `${formatMoney(100, "BRL")} por ${formatMoney(100, "USD")}`;
export const DEMO_RATE_NOTICE = `taxa demonstrativa fixa de ${DEMO_RATE_LABEL} (não é cotação real)`;

/** Percentual com uma casa decimal, a partir de inteiros. */
export function percent(part: number, total: number): string {
  if (total === 0) return "0%";
  const tenths = Math.round((part * 1000) / total);
  return `${Math.trunc(tenths / 10)},${tenths % 10}%`;
}

export function formatDateBR(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d ?? ""}/${m ?? ""}/${y ?? ""}`;
}

export function formatDateShort(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${d ?? ""}/${m ?? ""}`;
}