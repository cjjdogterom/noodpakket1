// Gedeelde admin-stijl (Tailwind + thematokens uit globals.css: ink, muted, line, surface, paper, pine, co, lamp).
import Link from "next/link";
import type { ReactNode } from "react";

export const card = "rounded-xl border border-line bg-surface p-5";
export const th = "border-b border-line px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted";
export const td = "border-b border-line px-3 py-2 align-top text-sm";
export const input = "rounded-md border border-line bg-white px-2 py-1 text-sm";
export const btn = "rounded-md bg-pine px-3 py-1.5 text-sm font-semibold text-white hover:bg-pine-deep disabled:opacity-50";

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-2xl font-bold">{children}</h1>
      {sub ? <p className="mt-1 text-sm text-muted">{sub}</p> : null}
    </div>
  );
}

const tones = {
  neutral: "bg-paper text-ink",
  good: "bg-sage text-pine-deep",
  warn: "bg-lamp-soft text-ink",
  bad: "bg-co-soft text-co",
} as const;

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: keyof typeof tones }) {
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function statusTone(status: string): keyof typeof tones {
  if (["paid", "done", "active", "delivered", "shipped"].includes(status)) return "good";
  if (["open", "running", "sent", "past_due", "unfulfilled"].includes(status)) return "warn";
  if (["failed", "expired", "canceled", "paused"].includes(status)) return "bad";
  return "neutral";
}

export function NotConfigured() {
  return (
    <div className={card}>
      <p className="font-semibold">Supabase is nog niet gekoppeld.</p>
      <p className="mt-1 text-sm text-muted">
        Vul NEXT_PUBLIC_SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY in (zie docs/setup.md) en herstart de server.
      </p>
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-pine underline underline-offset-2 hover:text-pine-deep">
      {children}
    </Link>
  );
}

export function formatDate(value: string | null | undefined, withTime = false) {
  if (!value) return "-";
  return new Date(value).toLocaleString("nl-NL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Europe/Amsterdam",
  });
}
