"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { LoaderCircle, Send } from "lucide-react";
import { TypingDots } from "@/components/chat/TypingDots";

interface Msg {
  id: number;
  sender: "visitor" | "owner";
  body: string;
  createdAt: string;
}

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/**
 * Gesprek in de admin: ververst elke 2,5 s, Enter verstuurt (Shift+Enter = nieuwe regel),
 * en terwijl je typt ziet de bezoeker "aan het typen…".
 */
export function ChatThread({ conversationId, initial }: { conversationId: string; initial: Msg[] }) {
  const [messages, setMessages] = useState(initial);
  const [visitorTyping, setVisitorTyping] = useState(false);
  const [visitorOnline, setVisitorOnline] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lastTypingPing = useRef(0);
  const lastCount = useRef(initial.length);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/admin/chat/${conversationId}/messages`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { messages?: Msg[]; visitorTyping?: boolean; visitorOnline?: boolean };
      if (data.messages) setMessages(data.messages);
      setVisitorTyping(!!data.visitorTyping);
      setVisitorOnline(!!data.visitorOnline);
    } catch {
      // later opnieuw
    }
  }, [conversationId]);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 2500);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    if (messages.length !== lastCount.current || visitorTyping) {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
      lastCount.current = messages.length;
    }
  }, [messages, visitorTyping]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, []);

  function pingTyping() {
    const now = Date.now();
    if (now - lastTypingPing.current < 2500) return;
    lastTypingPing.current = now;
    void fetch(`/admin/chat/${conversationId}/typing`, { method: "POST" }).catch(() => undefined);
  }

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/admin/chat/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = (await res.json().catch(() => null)) as { message?: Msg; error?: string } | null;
      if (!res.ok || !data?.message) {
        setError(data?.error ?? "Versturen lukte niet.");
        return;
      }
      setMessages((m) => [...m, data.message!]);
      setText("");
      lastTypingPing.current = 0;
    } catch {
      setError("Geen verbinding.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-sm">
        <span className="flex items-center gap-2">
          <span className={clsx("size-2.5 rounded-full", visitorOnline ? "bg-pine" : "bg-line")} aria-hidden="true" />
          {visitorOnline ? "Bezoeker kijkt nu mee" : "Bezoeker is niet op de site"}
        </span>
        <span className="text-xs text-muted">ververst elke 2,5 s</span>
      </div>

      <div ref={listRef} className="h-[55vh] space-y-3 overflow-y-auto bg-paper p-4" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={clsx("flex", m.sender === "owner" ? "justify-end" : "justify-start")}>
            <div
              className={clsx(
                "max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                m.sender === "owner" ? "rounded-br-md bg-pine text-white" : "rounded-bl-md bg-surface",
              )}
            >
              {m.body}
              <span className={clsx("mt-1 block text-[11px]", m.sender === "owner" ? "text-white/70" : "text-muted")}>
                {m.sender === "owner" ? "Jij" : "Bezoeker"} · {fmt(m.createdAt)}
              </span>
            </div>
          </div>
        ))}
        {!messages.length ? <p className="text-sm text-muted">Nog geen berichten.</p> : null}
        {visitorTyping && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md bg-surface px-4 py-3 text-muted">
              <TypingDots label="Bezoeker typt…" />
            </div>
          </div>
        )}
      </div>

      <form onSubmit={send} className="border-t border-line p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (e.target.value.trim()) pingTyping();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            rows={2}
            maxLength={1000}
            placeholder="Typ je antwoord… (Enter = versturen, Shift+Enter = nieuwe regel)"
            aria-label="Je antwoord"
            className="min-h-11 flex-1 resize-none rounded-lg border border-line bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-deep disabled:opacity-40"
          >
            {sending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
            Versturen
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-co">{error}</p>}
      </form>
    </div>
  );
}
