import { CreditCard, PiggyBank, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatCents, percent, toCents } from "@/lib/bank/money";
import { useCurrency } from "@/lib/currency";
import type { Account } from "@/lib/bank/types";

const ICONS = { checking: Wallet, savings: PiggyBank, credit: CreditCard } as const;

export function AccountCard({ account }: { account: Account }) {
  const { currency, money } = useCurrency();
  const converted = currency !== "USD";
  const Icon = ICONS[account.type];
  const current = toCents(account.balances.current);
  const isCredit = account.type === "credit";
  const limit = toCents(account.balances.limit ?? 0);
  const used = limit > 0 ? Math.min(100, Math.round((current * 100) / limit)) : 0;

  return (
    <article className="rounded-xl border bg-card p-4 text-card-foreground shadow-soft" aria-label={account.name}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold">{account.name}</h3>
          <p className="text-xs text-muted-foreground">Final {account.mask} · USD</p>
        </div>
        <Badge variant="secondary">Fictícia</Badge>
      </div>

      {isCredit ? (
        <div className="mt-4">
          <p className="text-xs text-muted-foreground">Dívida atual</p>
          <p className="tabular font-display text-2xl font-semibold">{money(current)}</p>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={used}
            aria-label="Limite utilizado"
          >
            <div className="h-full rounded-full bg-chart-5" style={{ width: `${used}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {percent(current, limit)} de {money(limit)} de limite. Não é saldo disponível.
          </p>
        </div>
      ) : (
        <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
          <div>
            <dt className="text-xs text-muted-foreground">Disponível</dt>
            <dd className="tabular whitespace-nowrap font-display text-2xl font-semibold">
              {money(toCents(account.balances.available ?? 0))}
            </dd>
          </div>
          <div className="text-right">
            <dt className="text-xs text-muted-foreground">Saldo atual</dt>
            <dd className="tabular whitespace-nowrap text-sm font-medium text-muted-foreground">{money(current)}</dd>
          </div>
        </dl>
      )}
      {converted && (
        <p className="tabular mt-3 border-t pt-2 text-xs text-muted-foreground">
          Original em USD:{" "}
          {isCredit
            ? `dívida ${formatCents(current)} · limite ${formatCents(limit)}`
            : `disponível ${formatCents(toCents(account.balances.available ?? 0))} · atual ${formatCents(current)}`}
        </p>
      )}
    </article>
  );
}