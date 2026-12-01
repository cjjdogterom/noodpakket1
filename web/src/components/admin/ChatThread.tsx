"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

interface Msg {
  id: number;
  sender: "visitor" | "owner";
  body: string;
  createdAt: string;
}

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/** Gesprek in de admin; ververst elke 5 seconden zodat nieuwe berichten vanzelf verschijnen. */
export function ChatThread({ conversationId, initial }: { conversationId: string; initial: Msg[] }) {
  const [messages, setMessages] = useState(initial);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/admin/chat/${conversationId}/messages`, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { messages?: Msg[] };
        if (data.messages) setMessages(data.messages);
      } catch {
        // later opnieuw
      }
    };
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [conversationId]);

  useEffect(() => {
    setMessages(initial);
  }, [initial]);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [messages]);

  return (
    <div ref={ref} className="max-h-[60vh] space-y-3 overflow-y-auto rounded-xl border border-line bg-paper p-4">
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
    </div>
  );
}
