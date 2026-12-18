import { ClientOnly, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AccountCard } from "@/components/dashboard/account-card";
import { ALL, CATEGORY_COLORS, PERIOD_OPTIONS, periodFromKey } from "@/components/dashboard/filters";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  balanceSummary,
  filterTransactions,
  monthlySummary,
  spendingByCategory,
  sumExpenses,
  sumIncome,
} from "@/lib/bank/analytics";
import { ACCOUNTS, DATA_SOURCE } from "@/lib/bank/data";
import { CURRENCY_SYMBOL, DEMO_RATE_LABEL, convertCents, formatCents, percent } from "@/lib/bank/money";
import { useCurrency } from "@/lib/currency";

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  color: "var(--popover-foreground)",
  fontSize: 12,
};

export function DashboardPanel() {
  const { currency, money } = useCurrency();
  const tooltipMoney = (v: unknown) => money(Number(v));
  const [periodKey, setPeriodKey] = useState<string>("mes");
  const [accountKey, setAccountKey] = useState<string>(ALL);
  const periodId = useId();
  const accountId = useId();

  const balances = balanceSummary();
  const period = periodFromKey(periodKey);
  const account = accountKey === ALL ? undefined : accountKey;

  const data = useMemo(() => {
    const p = periodFromKey(periodKey);
    const acc = accountKey === ALL ? undefined : accountKey;
    const scoped = filterTransactions({ period: p, accountId: acc });
    return {
      expenses: sumExpenses(scoped),
      income: sumIncome(scoped),
      categories: spendingByCategory(scoped.filter((t) => !t.pending)),
      months: monthlySummary(filterTransactions({ accountId: acc })).map((m) => ({
        label: m.label,
        pagos: m.expensesPaid,
        pendentes: m.expensesPending,
        entradas: m.income,
      })),
    };
  }, [periodKey, accountKey]);

  return (
    <div className="space-y-4 p-3 sm:p-5">
      <section aria-labelledby="resumo-titulo" className="rounded-2xl bg-brand-gradient p-5 text-brand-deep-foreground shadow-soft">
        <h2 id="resumo-titulo" className="text-sm font-medium opacity-90">
          Disponível em contas
        </h2>
        <p className="tabular mt-1 font-display text-4xl font-semibold">{money(balances.availableCash)}</p>
        <p className="mt-2 text-xs opacity-90">
          Conta corrente + poupança. Saldo atual somado: {money(balances.currentCash)}. Limite e dívida do cartão
          não entram.
        </p>
        {currency === "BRL" && (
          <p className="tabular mt-1 text-xs opacity-90">
            Original: {formatCents(balances.availableCash)} · taxa demonstrativa {DEMO_RATE_LABEL}
          </p>
        )}
      </section>

      <section aria-labelledby="contas-titulo" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="contas-titulo" className="text-base font-semibold">
            Contas
          </h2>
          <Link to="/contas" className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring">
            Ver transações
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {ACCOUNTS.map((a) => (
            <AccountCard key={a.id} account={a} />
          ))}
        </div>
      </section>

      <section aria-labelledby="gastos-titulo" className="space-y-3 rounded-xl border bg-card p-4 shadow-soft">
        <h2 id="gastos-titulo" className="text-base font-semibold">
          Gastos e entradas
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor={periodId}>Período</Label>
            <Select value={periodKey} onValueChange={setPeriodKey}>
              <SelectTrigger id={periodId}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIOD_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={accountId}>Conta</Label>
            <Select value={accountKey} onValueChange={setAccountKey}>
              <SelectTrigger id={accountId}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todas as contas</SelectItem>
                {ACCOUNTS.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {period.label}
          {account ? ` · ${ACCOUNTS.find((a) => a.id === account)?.name ?? ""}` : ""}
        </p>

        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-muted/60 p-2.5">
            <dt className="text-xs text-muted-foreground">Gastos pagos</dt>
            <dd className="tabular mt-0.5 text-sm font-semibold">{money(data.expenses.paid)}</dd>
          </div>
          <div className="rounded-lg bg-warning p-2.5 text-warning-foreground">
            <dt className="text-xs">Pendentes</dt>
            <dd className="tabular mt-0.5 text-sm font-semibold">{money(data.expenses.pending)}</dd>
          </div>
          <div className="rounded-lg bg-muted/60 p-2.5">
            <dt className="text-xs text-muted-foreground">Entradas</dt>
            <dd className="tabular mt-0.5 text-sm font-semibold text-success">{money(data.income.total)}</dd>
          </div>
        </dl>

        <h3 className="pt-2 text-sm font-semibold">Gastos pagos por categoria</h3>
        {data.categories.length === 0 ? (
          <p className="rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground">
            Não há gastos pagos na amostra para esse filtro.
          </p>
        ) : (
          <>
            <div className="h-48" role="img" aria-label="Gráfico de rosca dos gastos pagos por categoria. Os valores estão na lista a seguir.">
              <ClientOnly fallback={null}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.categories}
                      dataKey="total"
                      nameKey="label"
                      innerRadius={52}
                      outerRadius={84}
                      paddingAngle={2}
                      stroke="var(--card)"
                      isAnimationActive={false}
                    >
                      {data.categories.map((c) => (
                        <Cell key={c.category} fill={CATEGORY_COLORS[c.category]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={tooltipMoney} contentStyle={tooltipStyle} itemStyle={{ color: "var(--popover-foreground)" }} />
                  </PieChart>
                </ResponsiveContainer>
              </ClientOnly>
            </div>
            <ul className="space-y-1.5 text-sm">
              {data.categories.map((c) => (
                <li key={c.category} className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: CATEGORY_COLORS[c.category] }} aria-hidden="true" />
                  <span className="truncate">{c.label}</span>
                  <span className="text-xs text-muted-foreground">{percent(c.total, data.expenses.paid)}</span>
                  <span className="tabular font-medium">{money(c.total)}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        <h3 className="pt-3 text-sm font-semibold">Por mês</h3>
        <p className="text-xs text-muted-foreground">
          Todos os meses da amostra{account ? " para a conta selecionada" : ""}. Transferências não entram.
        </p>
        <div className="h-52" role="img" aria-label="Gráfico de barras com gastos pagos, pendentes e entradas por mês. Os valores estão na tabela a seguir.">
          <ClientOnly fallback={null}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.months} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={72}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  tickFormatter={(v: number) =>
                    `${CURRENCY_SYMBOL[currency]} ${Math.round(convertCents(v, currency) / 100)
                      .toString()
                      .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`
                  }
                />
                <Tooltip formatter={tooltipMoney} contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
                <Bar dataKey="pagos" name="Gastos pagos" stackId="g" fill="var(--chart-1)" isAnimationActive={false} />
                <Bar dataKey="pendentes" name="Gastos pendentes" stackId="g" fill="var(--chart-3)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="entradas" name="Entradas" fill="var(--chart-2)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </ClientOnly>
        </div>
        <div className="overflow-x-auto">
          <table className="tabular w-full text-right text-xs">
            <caption className="sr-only">Gastos e entradas por mês</caption>
            <thead className="text-muted-foreground">
              <tr>
                <th scope="col" className="py-1 text-left font-medium">Mês</th>
                <th scope="col" className="py-1 font-medium">
                  <span className="mr-1 inline-block size-2 rounded-full bg-chart-1" aria-hidden="true" />
                  Pagos
                </th>
                <th scope="col" className="py-1 font-medium">
                  <span className="mr-1 inline-block size-2 rounded-full bg-chart-3" aria-hidden="true" />
                  Pendentes
                </th>
                <th scope="col" className="py-1 font-medium">
                  <span className="mr-1 inline-block size-2 rounded-full bg-chart-2" aria-hidden="true" />
                  Entradas
                </th>
              </tr>
            </thead>
            <tbody>
              {data.months.map((m) => (
                <tr key={m.label} className="border-t">
                  <th scope="row" className="py-1.5 text-left font-medium">{m.label}</th>
                  <td className="py-1.5">{money(m.pagos)}</td>
                  <td className="py-1.5">{money(m.pendentes)}</td>
                  <td className="py-1.5">{money(m.entradas)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="pb-2 text-center text-xs text-muted-foreground">
        Painel e chat usam a mesma {DATA_SOURCE}.
      </p>
    </div>
  );
}