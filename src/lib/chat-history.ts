import { useCallback, useEffect, useState } from "react";

import { answerQuestion, type Intent } from "@/lib/bank/chat-engine";
import type { DisplayCurrency } from "@/lib/bank/money";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  intent?: Intent;
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

interface State {
  conversations: Conversation[];
  activeId: string | null;
}

/** Guarda apenas perguntas e respostas da demonstração. Nenhum segredo ou credencial. */
export const STORAGE_KEY = "nashugo-ai:conversas:v1";
const MAX_CONVERSATIONS = 30;

function isConversation(v: unknown): v is Conversation {
  if (typeof v !== "object" || v === null) return false;
  const c = v as Record<string, unknown>;
  return (
    typeof c["id"] === "string" &&
    typeof c["title"] === "string" &&
    typeof c["updatedAt"] === "string" &&
    Array.isArray(c["messages"])
  );
}

function load(): State {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { conversations: [], activeId: null };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { conversations: [], activeId: null };
    const p = parsed as Record<string, unknown>;
    const list = Array.isArray(p["conversations"]) ? p["conversations"].filter(isConversation) : [];
    const activeId = typeof p["activeId"] === "string" && list.some((c) => c.id === p["activeId"]) ? p["activeId"] : null;
    return { conversations: list, activeId };
  } catch {
    return { conversations: [], activeId: null };
  }
}

export function useChatHistory() {
  const [state, setState] = useState<State>({ conversations: [], activeId: null });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // armazenamento indisponível: a conversa segue apenas em memória
    }
  }, [state, ready]);

  const active = state.conversations.find((c) => c.id === state.activeId) ?? null;

  const send = useCallback((raw: string, currency?: DisplayCurrency) => {
    const text = raw.trim();
    if (!text) return;
    const now = new Date().toISOString();
    const ids = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()] as const;
    setState((prev) => {
      const current = prev.conversations.find((c) => c.id === prev.activeId);
      const lastIntent = current?.messages.filter((m) => m.role === "assistant").at(-1)?.intent;
      const answer = answerQuestion(text, { lastIntent, currency });
      const added: ChatMessage[] = [
        { id: ids[0], role: "user", content: text, createdAt: now },
        { id: ids[1], role: "assistant", content: answer.text, createdAt: now, intent: answer.intent },
      ];
      if (current) {
        const updated: Conversation = { ...current, updatedAt: now, messages: [...current.messages, ...added] };
        return {
          activeId: current.id,
          conversations: [updated, ...prev.conversations.filter((c) => c.id !== current.id)],
        };
      }
      const created: Conversation = {
        id: ids[2],
        title: text.length > 42 ? `${text.slice(0, 42)}…` : text,
        updatedAt: now,
        messages: added,
      };
      return { activeId: created.id, conversations: [created, ...prev.conversations].slice(0, MAX_CONVERSATIONS) };
    });
  }, []);

  const select = useCallback((id: string) => setState((p) => ({ ...p, activeId: id })), []);
  const startNew = useCallback(() => setState((p) => ({ ...p, activeId: null })), []);
  const remove = useCallback(
    (id: string) =>
      setState((p) => ({
        conversations: p.conversations.filter((c) => c.id !== id),
        activeId: p.activeId === id ? null : p.activeId,
      })),
    [],
  );
  const clearAll = useCallback(() => setState({ conversations: [], activeId: null }), []);

  return { ready, conversations: state.conversations, active, send, select, startNew, remove, clearAll };
}