import { Bot, History, SendHorizontal, Sparkles, User } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { HistoryList } from "@/components/chat/history-list";
import { RichText } from "@/components/chat/rich-text";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { SUGGESTIONS } from "@/lib/bank/chat-engine";
import { DATA_SOURCE, REFERENCE_DATE } from "@/lib/bank/data";
import { formatDateBR } from "@/lib/bank/money";
import { useChatHistory } from "@/lib/chat-history";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/utils";

export function ChatWorkspace() {
  const chat = useChatHistory();
  const { currency } = useCurrency();
  const [draft, setDraft] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messages = chat.active?.messages ?? [];
  const activeId = chat.active?.id ?? null;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, activeId]);

  const submit = (text: string) => {
    if (!text.trim() || !chat.ready) return;
    chat.send(text, currency);
    setDraft("");
    inputRef.current?.focus();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(draft);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(draft);
    }
  };

  const history = (close: boolean) => (
    <HistoryList
      conversations={chat.conversations}
      activeId={activeId}
      onSelect={(id) => {
        chat.select(id);
        if (close) setSheetOpen(false);
      }}
      onNew={() => {
        chat.startNew();
        if (close) setSheetOpen(false);
        inputRef.current?.focus();
      }}
      onRemove={chat.remove}
      onClear={chat.clearAll}
    />
  );

  return (
    <div className="flex h-full min-h-0 w-full">
      <aside aria-label="Histórico de conversas" className="hidden w-64 shrink-0 border-r bg-sidebar lg:block">
        {history(false)}
      </aside>

      <section aria-label="Chat com o assistente" className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b px-3 py-2 sm:px-5">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">{chat.active?.title ?? "Nova conversa"}</h1>
            <p className="truncate text-xs text-muted-foreground">
              Respostas calculadas a partir da {DATA_SOURCE}
            </p>
          </div>
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 lg:hidden">
                <History aria-hidden="true" />
                Histórico
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-sidebar p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Histórico de conversas</SheetTitle>
                <SheetDescription>Conversas salvas neste navegador.</SheetDescription>
              </SheetHeader>
              <div className="h-full pt-8">{history(true)}</div>
            </SheetContent>
          </Sheet>
        </div>

        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label="Mensagens da conversa"
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto px-3 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-5"
        >
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-2xl flex-col items-center py-6 text-center sm:py-10">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-brand-deep-foreground shadow-soft">
                <Sparkles className="size-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-2xl font-semibold">Como posso ajudar com suas finanças?</h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Pergunte sobre saldos, contas, transações e gastos. Uso só os dados fictícios desta demonstração e aviso
                quando não souber responder.
              </p>
              <ul className="mt-6 grid w-full gap-2 sm:grid-cols-2" aria-label="Sugestões de perguntas">
                {SUGGESTIONS.slice(0, 8).map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => submit(s)}
                      className="w-full rounded-xl border bg-card px-4 py-3 text-left text-sm font-medium shadow-soft transition-colors hover:border-primary/50 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ol className="mx-auto flex max-w-3xl flex-col gap-4">
              {messages.map((m) => {
                const user = m.role === "user";
                return (
                  <li key={m.id} className={cn("flex gap-2.5", user && "flex-row-reverse")}>
                    <span
                      className={cn(
                        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                        user ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground",
                      )}
                      aria-hidden="true"
                    >
                      {user ? <User className="size-4" /> : <Bot className="size-4" />}
                    </span>
                    <div
                      className={cn(
                        "min-w-0 max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        user
                          ? "rounded-tr-sm bg-primary text-primary-foreground"
                          : "rounded-tl-sm border bg-card text-card-foreground shadow-soft",
                      )}
                    >
                      <span className="sr-only">{user ? "Você: " : "Assistente: "}</span>
                      {user ? (
                        <p className="whitespace-pre-wrap break-words">{m.content}</p>
                      ) : (
                        <>
                          <RichText text={m.content} />
                          <p className="mt-3 border-t pt-2 text-xs text-muted-foreground">
                            Fonte: {DATA_SOURCE} · referência {formatDateBR(REFERENCE_DATE)}
                          </p>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="shrink-0 border-t bg-card px-3 py-3 sm:px-5">
          <div className="mx-auto max-w-3xl">
            {messages.length > 0 && (
              <ul className="mb-2 flex gap-2 overflow-x-auto pb-1" aria-label="Sugestões de perguntas">
                {SUGGESTIONS.map((s) => (
                  <li key={s} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => submit(s)}
                      className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={onSubmit} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <div>
                <label htmlFor="pergunta" className="sr-only">
                  Sua pergunta
                </label>
                <Textarea
                  id="pergunta"
                  ref={inputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKeyDown}
                  rows={2}
                  placeholder="Pergunte sobre saldo, gastos, transações…"
                  aria-describedby="dica-envio"
                  className="max-h-40 min-h-[3.25rem] resize-none bg-background"
                />
              </div>
              <Button type="submit" size="icon" className="size-11" disabled={!draft.trim() || !chat.ready} aria-label="Enviar pergunta">
                <SendHorizontal aria-hidden="true" />
              </Button>
            </form>
            <p id="dica-envio" className="mt-1.5 text-xs text-muted-foreground">
              Enter envia · Shift+Enter quebra a linha
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}