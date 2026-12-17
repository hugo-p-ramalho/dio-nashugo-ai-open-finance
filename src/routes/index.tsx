import { createFileRoute } from "@tanstack/react-router";
import { LayoutDashboard, MessagesSquare } from "lucide-react";
import { useState } from "react";

import { ChatWorkspace } from "@/components/chat/chat-workspace";
import { DashboardPanel } from "@/components/dashboard/dashboard-panel";
import { cn } from "@/lib/utils";

const TITLE = "Assistente e painel financeiro | Nashugo AI — DIO (demonstração)";
const DESCRIPTION =
  "Converse com o assistente e acompanhe saldos, gastos por categoria e por período. Dados fictícios, sem conexão bancária.";

export const Route = createFileRoute("/")({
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
  component: Index,
});

const VIEWS = [
  { id: "chat", label: "Chat", icon: MessagesSquare },
  { id: "painel", label: "Painel", icon: LayoutDashboard },
] as const;

function Index() {
  const [view, setView] = useState<"chat" | "painel">("chat");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="grid shrink-0 grid-cols-2 gap-1 border-b bg-card p-1.5 xl:hidden" role="group" aria-label="Alternar entre chat e painel">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setView(v.id)}
            aria-pressed={view === v.id}
            className={cn(
              "flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              view === v.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
            )}
          >
            <v.icon className="size-4" aria-hidden="true" />
            {v.label}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className={cn("min-h-0 min-w-0", view === "chat" ? "flex" : "hidden xl:flex")}>
          <ChatWorkspace />
        </div>
        <aside
          aria-label="Painel financeiro"
          className={cn("min-h-0 overflow-y-auto bg-background xl:border-l", view === "painel" ? "block" : "hidden xl:block")}
        >
          <DashboardPanel />
        </aside>
      </div>
    </div>
  );
}