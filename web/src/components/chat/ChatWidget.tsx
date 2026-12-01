"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { LoaderCircle, MessageCircle, Send, X } from "lucide-react";
import { site } from "@/config/site";

interface Msg {
  id: number;
  sender: "visitor" | "owner";
  body: string;
  createdAt: string;
}

const KEY_STORAGE = "np-chat-key";
const SEEN_STORAGE = "np-chat-seen";

function readStorage(name: string): string | null {
  try {
    return window.localStorage.getItem(name);
  } catch {
    return null;
  }
}
function writeStorage(name: string, value: string) {
  try {
    window.localStorage.setItem(name, value);
  } catch {
    // privévenster: dan werkt de chat alleen deze sessie
  }
}

/** Willekeurige sleutel die deze browser aan zijn eigen gesprek koppelt. */
function getVisitorKey(): string {
  const existing = readStorage(KEY_STORAGE);
  if (existing && /^[A-Za-z0-9_-]{32,64}$/.test(existing)) return existing;
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const key = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  writeStorage(KEY_STORAGE, key);
  return key;
}

const time = (iso: string) => new Intl.DateTimeFormat("nl-NL", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/**
 * Chat met de eigenaren. Berichten gaan naar admin → Chat; de eigenaar krijgt een mail.
 * Zolang het venster open is, komen antwoorden vanzelf binnen (elke 5 seconden opgehaald).
 */
export function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [showContact, setShowContact] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    keyRef.current ??= getVisitorKey();
    try {
      const res = await fetch(`/api/chat?key=${encodeURIComponent(keyRef.current)}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { messages?: Msg[] };
      const list = data.messages ?? [];
      setMessages(list);
      const seen = Number(readStorage(SEEN_STORAGE) ?? 0);
      setUnread(list.filter((m) => m.sender === "owner" && m.id > seen).length);
    } catch {
      // offline: later opnieuw
    }
  }, []);

  // Open: direct ophalen en elke 5 s verversen. Dicht: alleen als er al een gesprek is, elke 60 s (voor het rode bolletje).
  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const hasConversation = !!readStorage(KEY_STORAGE);
    if (!open && !hasConversation) return;
    void load();
    const timer = setInterval(() => void load(), open ? 5000 : 60000);
    return () => clearInterval(timer);
  }, [open, load, pathname]);

  // Gelezen markeren en naar onderen scrollen als het venster open is.
  useEffect(() => {
    if (!open) return;
    const lastOwner = [...messages].reverse().find((m) => m.sender === "owner");
    if (lastOwner) writeStorage(SEEN_STORAGE, String(lastOwner.id));
    setUnread(0);
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [open, messages]);

  if (pathname?.startsWith("/admin")) return null;

  async function send(e: FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    keyRef.current ??= getVisitorKey();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: keyRef.current, message: body, name, email, website: honeypot }),
      });
      const data = (await res.json().catch(() => null)) as { message?: Msg; error?: string } | null;
      if (!res.ok || !data?.message) {
        setError(data?.error ?? `Versturen lukte niet. Mail ons gerust op ${site.email}.`);
        return;
      }
      setMessages((m) => [...m, data.message!]);
      setText("");
      setShowContact(false);
    } catch {
      setError("Geen verbinding. Probeer het opnieuw.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+5.75rem)] right-4 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-4 text-[15px] font-medium text-white shadow-[0_10px_30px_-10px_rgb(20_25_23/0.5)] transition-transform hover:-translate-y-0.5 sm:right-6 lg:bottom-6"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          Vraag het ons
          {unread > 0 && (
            <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-lamp px-1.5 text-xs font-semibold text-ink">
              {unread}
              <span className="sr-only"> nieuw{unread === 1 ? "" : "e"} antwoord{unread === 1 ? "" : "en"}</span>
            </span>
          )}
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label="Chat met zonderstroomengas.nl"
          className="fixed inset-x-0 bottom-0 z-50 flex h-[82dvh] flex-col overflow-hidden rounded-t-[22px] border border-line bg-paper shadow-[0_-10px_40px_-10px_rgb(20_25_23/0.35)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(600px,80dvh)] sm:w-[380px] sm:rounded-[22px]"
        >
          <header className="flex items-start justify-between gap-3 border-b border-line bg-surface px-5 py-4">
            <div>
              <p className="font-semibold">Vraag het ons</p>
              <p className="text-sm text-muted">Twee jongens uit de buurt. We antwoorden meestal binnen een paar uur.</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper"
              aria-label="Chat sluiten"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-surface px-4 py-2.5 text-[15px] leading-relaxed">
              Hoi! Heb je een vraag over het noodpakket, bezorgen of een zakelijke bestelling? Stel hem hier.
            </div>
            {messages.map((m) => (
              <div key={m.id} className={clsx("flex", m.sender === "visitor" ? "justify-end" : "justify-start")}>
                <div
                  className={clsx(
                    "max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed",
                    m.sender === "visitor" ? "rounded-br-md bg-pine text-white" : "rounded-bl-md bg-surface",
                  )}
                >
                  {m.body}
                  <span className={clsx("mt-1 block text-[11px]", m.sender === "visitor" ? "text-white/70" : "text-muted")}>
                    {time(m.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={send} className="border-t border-line bg-surface px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
              name="website"
            />
            {showContact ? (
              <div className="mb-2 grid grid-cols-2 gap-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Naam (optioneel)"
                  aria-label="Naam (optioneel)"
                  autoComplete="given-name"
                  className="h-11 rounded-xl border border-line bg-white px-3 text-[15px]"
                />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-mail (optioneel)"
                  aria-label="E-mail (optioneel)"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className="h-11 rounded-xl border border-line bg-white px-3 text-[15px]"
                />
              </div>
            ) : (
              <button type="button" onClick={() => setShowContact(true)} className="mb-2 text-sm font-medium text-pine underline underline-offset-4">
                Antwoord ook per mail? Laat je e-mail achter
              </button>
            )}
            <div className="flex items-end gap-2">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send(e as unknown as FormEvent);
                  }
                }}
                rows={2}
                maxLength={1000}
                placeholder="Typ je vraag…"
                aria-label="Je bericht"
                className="min-h-11 flex-1 resize-none rounded-xl border border-line bg-white px-3 py-2.5 text-base"
              />
              <button
                type="submit"
                disabled={sending || !text.trim()}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-pine text-white disabled:opacity-40"
                aria-label="Versturen"
              >
                {sending ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-5" aria-hidden="true" />}
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2 text-sm text-co">
                {error}
              </p>
            )}
            <p className="mt-2 text-[11px] leading-snug text-muted">
              We bewaren je berichten om je te helpen. Zie de <a href="/privacy" className="underline">privacyverklaring</a>.
            </p>
          </form>
        </section>
      )}
    </>
  );
}
