import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { DEFAULT_CURRENCY, formatMoney, type DisplayCurrency } from "@/lib/bank/money";

/** Guarda apenas a preferência de exibição ("BRL" ou "USD"). */
export const CURRENCY_KEY = "nashugo-ai:moeda";

interface CurrencyValue {
  currency: DisplayCurrency;
  setCurrency: (c: DisplayCurrency) => void;
  /** Recebe centavos de dólar (valor original) e formata na moeda de exibição. */
  money: (usdCents: number, opts?: { sign?: boolean }) => string;
}

const CurrencyContext = createContext<CurrencyValue>({
  currency: DEFAULT_CURRENCY,
  setCurrency: () => {},
  money: (usdCents, opts) => formatMoney(usdCents, DEFAULT_CURRENCY, opts),
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setState] = useState<DisplayCurrency>(DEFAULT_CURRENCY);

  // Lida após a hidratação para o HTML do servidor e o do navegador coincidirem.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CURRENCY_KEY);
      if (saved === "BRL" || saved === "USD") setState(saved);
    } catch {
      // preferência indisponível: segue o padrão
    }
  }, []);

  const setCurrency = useCallback((c: DisplayCurrency) => {
    setState(c);
    try {
      window.localStorage.setItem(CURRENCY_KEY, c);
    } catch {
      // preferência não salva
    }
  }, []);

  const value = useMemo<CurrencyValue>(
    () => ({ currency, setCurrency, money: (usdCents, opts) => formatMoney(usdCents, currency, opts) }),
    [currency, setCurrency],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyValue {
  return useContext(CurrencyContext);
}