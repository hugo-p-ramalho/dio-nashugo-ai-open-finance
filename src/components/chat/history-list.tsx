import { MessageSquare, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Conversation } from "@/lib/chat-history";
import { cn } from "@/lib/utils";

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function HistoryList({ conversations, activeId, onSelect, onNew, onRemove, onClear }: Props) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="p-3">
        <Button onClick={onNew} className="w-full justify-start gap-2">
          <Plus aria-hidden="true" />
          Nova conversa
        </Button>
      </div>
      <h2 className="px-4 pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Histórico</h2>
      <div className="min-h-0 flex-1 overflow-y-auto px-2">
        {conversations.length === 0 ? (
          <p className="px-2 py-3 text-sm text-muted-foreground">
            Suas conversas aparecem aqui. Elas ficam salvas apenas neste navegador.
          </p>
        ) : (
          <ul className="space-y-1">
            {conversations.map((c) => {
              const active = c.id === activeId;
              return (
                <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onSelect(c.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex min-w-0 items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-ring",
                      active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground",
                    )}
                  >
                    <MessageSquare className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{c.title}</span>
                      <span className="block text-xs font-normal text-muted-foreground">
                        {new Date(c.updatedAt).toLocaleDateString("pt-BR")} · {c.messages.length} mensagens
                      </span>
                    </span>
                  </button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    onClick={() => onRemove(c.id)}
                    aria-label={`Excluir conversa: ${c.title}`}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {conversations.length > 0 && (
        <div className="border-t p-3">
          <Button variant="ghost" size="sm" onClick={onClear} className="w-full justify-start gap-2 text-muted-foreground">
            <Trash2 aria-hidden="true" />
            Limpar histórico
          </Button>
        </div>
      )}
    </div>
  );
}