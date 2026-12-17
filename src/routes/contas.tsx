import { createFileRoute } from "@tanstack/react-router";
import { FilterX, Search } from "lucide-react";
import { z } from "zod";

import { AccountCard } from "@/components/dashboard/account-card";
import { ALL, PERIOD_OPTIONS, periodFromKey } from "@/components/dashboard/filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { displayCents, filterTransactions, sumExpenses, sumIncome } from "@/lib/bank/analytics";
import { ACCOUNTS, CATEGORY_LABELS, DATA_SOURCE, KIND_LABELS, accountName } from "@/lib/bank/data";
import { DEMO_RATE_NOTICE, formatCents, formatDateBR } from "@/lib/bank/money";
import { useCurrency } from "@/lib/currency";
import type { CategoryKey, Transaction, TxKind } from "@/lib/bank/types";
import { cn } from "@/lib/utils";

const TITLE = "Contas e transações | Nashugo AI — DIO (demonstração)";
const DESCRIPTION =
  "Contas fictícias e lista de transações com filtros por conta, categoria, tipo, situação e período.";

const searchSchema = z.object({
  conta: z.string().optional(),
  categoria: z.string().optional(),
  tipo: z.string().optional(),
  status: z.string().optional(),
  periodo: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/contas")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContasPage,
});

const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS) as CategoryKey[];
const KIND_KEYS = Object.keys(KIND_LABELS) as TxKind[];
type FilterKey = "conta" | "categoria" | "tipo" | "status" | "periodo" | "q";

function Amount({ t }: { t: Transaction }) {
  const { currency, money } = useCurrency();
  const c = displayCents(t);
  return (
    <span className="inline-flex flex-col items-end">
      <span className={cn("tabular whitespace-nowrap font-medium", c > 0 && t.kind === "income" && "text-success")}>
        {money(c, { sign: true })}
      </span>
      {currency !== "USD" && (
        <span className="tabular whitespace-nowrap text-xs text-muted-foreground">
          <span className="sr-only">Original: </span>
          {formatCents(c, { sign: true })}
        </span>
      )}
    </span>
  );
}

function StatusBadge({ pending }: { pending: boolean }) {
  return pending ? (
    <Badge className="border-transparent bg-warning text-warning-foreground hover:bg-warning">Pendente</Badge>
  ) : (
    <Badge variant="outline">Pago</Badge>
  );
}

function ContasPage() {
  const { currency, money } = useCurrency();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const set = (key: FilterKey, value: string) => {
    const next = value === ALL || value === "" ? undefined : value;
    void navigate({ to: ".", search: (prev) => ({ ...prev, [key]: next }), replace: true });
  };

  const accountId = ACCOUNTS.some((a) => a.id === search.conta) ? search.conta : undefined;
  const category = CATEGORY_KEYS.find((k) => k === search.categoria);
  const kind = KIND_KEYS.find((k) => k === search.tipo);
  const pending = search.status === "pendente" ? true : search.status === "pago" ? false : undefined;
  const periodKey = PERIOD_OPTIONS.some((o) => o.value === search.periodo) ? (search.periodo ?? "tudo") : "tudo";
  const period = periodFromKey(periodKey);

  const txs = filterTransactions({ accountId, category, kind, pending, period, query: search.q });
  const expenses = sumExpenses(txs);
  const income = sumIncome(txs);
  const hasFilters = Object.values(search).some((v) => v !== undefined);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold sm:text-3xl">Contas e transações</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Contas fictícias com valores originais em USD, vindas da {DATA_SOURCE}. O cartão de crédito aparece como
          dívida e não soma ao saldo.{" "}
          {currency === "BRL"
            ? `Exibição em reais pela ${DEMO_RATE_NOTICE}; o valor original em dólares aparece abaixo de cada valor.`
            : "Exibição na moeda original, sem conversão."}
        </p>
      </header>

      <section aria-label="Contas" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACCOUNTS.map((a) => (
          <AccountCard key={a.id} account={a} />
        ))}
      </section>

      <section aria-labelledby="transacoes-titulo" className="space-y-4">
        <h2 id="transacoes-titulo" className="text-xl font-semibold">
          Transações
        </h2>

        <form
          role="search"
          aria-label="Filtros de transações"
          onSubmit={(e) => e.preventDefault()}
          className="grid gap-3 rounded-xl border bg-card p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-6"
        >
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
            <Label htmlFor="f-q">Buscar por descrição</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="f-q" value={search.q ?? ""} onChange={(e) => set("q", e.target.value)} placeholder="Ex.: mercado" className="pl-8" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="f-conta">Conta</Label>
            <Select value={accountId ?? ALL} onValueChange={(v) => set("conta", v)}>
              <SelectTrigger id="f-conta"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todas</SelectItem>
                {ACCOUNTS.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="f-categoria">Categoria</Label>
            <Select value={category ?? ALL} onValueChange={(v) => set("categoria", v)}>
              <SelectTrigger id="f-categoria"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todas</SelectItem>
                {CATEGORY_KEYS.map((k) => (
                  <SelectItem key={k} value={k}>{CATEGORY_LABELS[k]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="f-tipo">Tipo</Label>
            <Select value={kind ?? ALL} onValueChange={(v) => set("tipo", v)}>
              <SelectTrigger id="f-tipo"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos</SelectItem>
                {KIND_KEYS.map((k) => (
                  <SelectItem key={k} value={k}>{KIND_LABELS[k]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="f-status">Situação</Label>
            <Select value={search.status === "pendente" || search.status === "pago" ? search.status : ALL} onValueChange={(v) => set("status", v)}>
              <SelectTrigger id="f-status"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todas</SelectItem>
                <SelectItem value="pago">Pagas</SelectItem>
                <SelectItem value="pendente">Pendentes</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 lg:col-span-2">
            <Label htmlFor="f-periodo">Período</Label>
            <Select value={periodKey} onValueChange={(v) => set("periodo", v === "tudo" ? ALL : v)}>
              <SelectTrigger id="f-periodo"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PERIOD_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end lg:col-span-4 lg:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={!hasFilters}
              onClick={() => void navigate({ to: ".", search: {}, replace: true })}
              className="gap-2"
            >
              <FilterX aria-hidden="true" />
              Limpar filtros
            </Button>
          </div>
        </form>

        <dl aria-live="polite" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Transações", value: String(txs.length) },
            { label: "Gastos pagos", value: money(expenses.paid) },
            { label: "Gastos pendentes", value: money(expenses.pending) },
            { label: "Entradas", value: money(income.total) },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border bg-card p-3 shadow-soft">
              <dt className="text-xs text-muted-foreground">{s.label}</dt>
              <dd className="tabular mt-0.5 font-display text-lg font-semibold">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted-foreground">
          {period.label}. Transferências e pagamentos de fatura não entram em gastos nem em entradas. Saídas aparecem com
          sinal negativo e entradas com positivo; no arquivo de dados a convenção é a do Plaid (saída positiva).
        </p>

        {txs.length === 0 ? (
          <p className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
            Nenhuma transação da amostra corresponde a esses filtros.
          </p>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-xl border bg-card shadow-soft md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Conta</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Situação</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {txs.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="tabular whitespace-nowrap">{formatDateBR(t.date)}</TableCell>
                      <TableCell className="font-medium">{t.name}</TableCell>
                      <TableCell>{accountName(t.account_id)}</TableCell>
                      <TableCell>{CATEGORY_LABELS[t.category]}</TableCell>
                      <TableCell>{KIND_LABELS[t.kind]}</TableCell>
                      <TableCell><StatusBadge pending={t.pending} /></TableCell>
                      <TableCell className="text-right"><Amount t={t} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="space-y-2 md:hidden">
              {txs.map((t) => (
                <li key={t.id} className="rounded-xl border bg-card p-3 shadow-soft">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{t.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatDateBR(t.date)} · {accountName(t.account_id)}
                      </p>
                    </div>
                    <Amount t={t} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary">{CATEGORY_LABELS[t.category]}</Badge>
                    <Badge variant="outline">{KIND_LABELS[t.kind]}</Badge>
                    <StatusBadge pending={t.pending} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}