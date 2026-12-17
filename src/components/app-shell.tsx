import { Link } from "@tanstack/react-router";
import { HelpCircle, Info, Landmark, MessagesSquare, Moon, ShieldAlert, Sun } from "lucide-react";
import type { ReactNode } from "react";

import { CurrencyToggle } from "@/components/currency-toggle";
import { LogoMark } from "@/components/logo";
import { McpExplainer } from "@/components/mcp-explainer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DATA_SOURCE, DEMO_NOTICE, REFERENCE_DATE } from "@/lib/bank/data";
import { DEMO_RATE_LABEL, formatDateBR } from "@/lib/bank/money";
import { useCurrency } from "@/lib/currency";

export const THEME_KEY = "nashugo-ai:tema";

const NAV = [
  { to: "/", label: "Assistente", short: "Assistente", icon: MessagesSquare, exact: true },
  { to: "/contas", label: "Contas e transações", short: "Contas", icon: Landmark, exact: false },
  { to: "/sobre", label: "Sobre e arquitetura", short: "Sobre", icon: Info, exact: false },
] as const;

function toggleTheme() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    // preferência não salva
  }
}

function HelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2">
          <HelpCircle className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Ajuda</span>
          <span className="sr-only sm:hidden">Ajuda</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Como esta demonstração funciona</DialogTitle>
          <DialogDescription>
            Entenda a origem dos dados e o que são MCP, Pluggy e Plaid.
          </DialogDescription>
        </DialogHeader>
        <McpExplainer />
        <div className="rounded-lg border bg-muted/50 p-3 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Dicas de uso do chat</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Enter envia a pergunta; Shift+Enter quebra a linha.</li>
            <li>Combine período, categoria e conta: “gastos com mercado em novembro”.</li>
            <li>O histórico fica salvo só neste navegador.</li>
            <li>
              Os dados originais estão em dólares. O seletor R$ / US$ muda só a exibição; em reais vale a taxa
              demonstrativa de {DEMO_RATE_LABEL}, que não é cotação real.
            </li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { currency } = useCurrency();
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Pular para o conteúdo
      </a>

      <header className="shrink-0 border-b bg-card">
        <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
          <Link to="/" className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-ring">
            <LogoMark className="size-8 shrink-0" />
            <span className="truncate font-display text-lg font-semibold tracking-tight">
              Nashugo AI <span className="font-medium text-muted-foreground">— DIO</span>
            </span>
          </Link>

          <nav aria-label="Navegação principal" className="ml-4 hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact }}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring"
                activeProps={{ className: "bg-accent text-accent-foreground" }}
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            <CurrencyToggle />
            <HelpDialog />
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Alternar entre modo claro e escuro">
              <Sun className="hidden size-4 dark:block" aria-hidden="true" />
              <Moon className="size-4 dark:hidden" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      <div
        role="note"
        aria-label="Aviso de demonstração"
        className="flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-0.5 border-b bg-warning px-3 py-1.5 text-center text-xs font-medium text-warning-foreground sm:text-sm"
      >
        <span className="inline-flex items-center gap-1.5">
          <ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
          {DEMO_NOTICE}
        </span>
        <span className="font-normal opacity-90">
          Fonte: {DATA_SOURCE} · referência {formatDateBR(REFERENCE_DATE)}
        </span>
        <span className="font-normal opacity-90">
          {currency === "BRL"
            ? `Exibição em R$ · taxa demonstrativa ${DEMO_RATE_LABEL}`
            : "Exibição em US$ · moeda original da amostra"}
        </span>
      </div>

      <main id="conteudo" tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-hidden">
        {children}
      </main>

      <nav aria-label="Navegação principal" className="grid shrink-0 grid-cols-3 border-t bg-card md:hidden">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            className="flex flex-col items-center gap-0.5 px-2 py-2 text-xs font-medium text-muted-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            activeProps={{ className: "text-primary" }}
          >
            <item.icon className="size-5" aria-hidden="true" />
            {item.short}
          </Link>
        ))}
      </nav>
    </div>
  );
}