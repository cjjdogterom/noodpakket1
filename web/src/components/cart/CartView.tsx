"use client";

import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Info, Minus, Plus, Trash2 } from "lucide-react";
import { formatEuro } from "@/components/catalog/lookup";
import { useCart } from "@/hooks/useCart";
import { buttonClass } from "@/components/ui/styles";
import { priceCart, type PricedLine } from "./pricing";

/** Wat er aan een pakketregel is aangepast: weggevinkt en zelf toegevoegd. */
function BundleLineDetail({ priced }: { priced: PricedLine }) {
  const removed = priced.removed ?? [];
  const added = priced.added ?? [];
  if (removed.length === 0 && added.length === 0) {
    return <p className="mt-1 text-sm leading-relaxed text-muted">{priced.detail}</p>;
  }
  return (
    <div className="mt-2 space-y-2 text-sm leading-relaxed">
      {removed.length > 0 && (
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Weggevinkt (heb je al)</p>
          <ul className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
            {removed.map((name) => (
              <li key={name} className="strike-item text-muted">
                {name}
              </li>
            ))}
          </ul>
        </div>
      )}
      {added.length > 0 && (
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Zelf toegevoegd</p>
          <ul className="mt-0.5 space-y-0.5">
            {added.map((a) => (
              <li key={a.name} className="flex gap-2">
                <span className="font-mono text-[13px] text-pine">+{a.quantity}×</span>
                <span className="text-ink/85">{a.name}</span>
                <span className="ml-auto whitespace-nowrap pl-2 font-mono text-[13px] text-muted">{formatEuro(a.cents)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function CartView() {
  const { lines, ready, setQuantity, remove } = useCart();

  if (!ready) {
    return <div className="mt-10 h-48 animate-pulse rounded-2xl bg-sage/60" aria-label="Winkelwagen laden" />;
  }

  if (lines.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border-2 border-dashed border-line p-10 text-center">
        <p className="font-display text-2xl font-extrabold">Je winkelwagen is leeg</p>
        <p className="mx-auto mt-2 max-w-md text-[16px] text-ink/75">
          Kies een niveau, of bouw je eigen pakket: vink weg wat je al hebt en voeg toe wat je extra wilt.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/pakketten" className={buttonClass("primary")}>
            Bekijk de pakketten
          </Link>
          <Link href="/samenstellen" className={buttonClass("secondary")}>
            Bouw je eigen pakket
          </Link>
        </div>
      </div>
    );
  }

  const { priced, oneTimeCents } = priceCart(lines);
  const hasBundle = lines.some((l) => l.type === "bundle");
  const hasSubscription = lines.some((l) => l.type === "subscription");

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px] lg:items-start">
      <ul className="divide-y-2 divide-line border-y-2 border-line">
        {priced.map((p) => (
          <li key={p.line.key} className="grid gap-4 py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center">
            <div className="min-w-0">
              <p className="text-lg font-bold">
                {p.href ? (
                  <Link href={p.href} className="hover:underline">
                    {p.title}
                  </Link>
                ) : (
                  p.title
                )}
              </p>
              {p.line.type === "bundle" ? (
                <BundleLineDetail priced={p} />
              ) : (
                p.detail && <p className="mt-1 text-sm leading-relaxed text-muted">{p.detail}</p>
              )}
              <p className="mt-1 font-mono text-[13px] text-muted">
                {formatEuro(p.unitCents)} {p.recurringLabel ?? "per stuk"}
              </p>
            </div>

            {p.line.type !== "subscription" ? (
              <div className="flex items-center gap-1" role="group" aria-label={`Aantal ${p.title}`}>
                <button
                  type="button"
                  className="inline-flex size-10 items-center justify-center rounded-full border-2 border-line hover:border-pine disabled:opacity-40"
                  onClick={() => p.line.type !== "subscription" && setQuantity(p.line.key, p.line.quantity - 1)}
                  disabled={p.line.quantity <= 1}
                  aria-label="Eén minder"
                >
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <span className="w-9 text-center font-mono" aria-live="polite">
                  {p.line.quantity}
                </span>
                <button
                  type="button"
                  className="inline-flex size-10 items-center justify-center rounded-full border-2 border-line hover:border-pine disabled:opacity-40"
                  onClick={() => p.line.type !== "subscription" && setQuantity(p.line.key, p.line.quantity + 1)}
                  disabled={p.line.quantity >= 20}
                  aria-label="Eén meer"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <span className="font-mono text-[13px] text-muted">abonnement</span>
            )}

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="font-mono text-[15px]">{formatEuro(p.totalCents)}</span>
              <button
                type="button"
                onClick={() => remove(p.line.key)}
                className="inline-flex size-10 items-center justify-center rounded-full text-muted hover:bg-co-soft hover:text-co"
                aria-label={`${p.title} verwijderen`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <aside aria-label="Totaal" className="rounded-2xl border-2 border-ink bg-surface p-6 lg:sticky lg:top-24">
        <dl className="space-y-2 text-[15px]">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="font-bold">Totaal</dt>
            <dd className="font-display text-3xl font-extrabold">{formatEuro(oneTimeCents)}</dd>
          </div>
        </dl>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Incl. btw. {hasSubscription && "Inclusief de eerste termijn van je abonnement. "}Verzendkosten en eventuele korting
          zie je bij het betalen.
        </p>
        {hasSubscription && !hasBundle && (
          <p className="mt-4 flex gap-2 rounded-lg bg-lamp-soft p-3 text-sm leading-relaxed">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Het abonnement Altijd vers hoort bij een pakket. Voeg eerst een pakket toe.
          </p>
        )}
        <Link
          href="/afrekenen"
          aria-disabled={hasSubscription && !hasBundle}
          className={clsx(
            buttonClass("primary", "mt-5 w-full"),
            hasSubscription && !hasBundle && "pointer-events-none opacity-50",
          )}
        >
          Naar afrekenen <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link href="/samenstellen" className={buttonClass("ghost", "mt-2 w-full")}>
          Nog een pakket samenstellen
        </Link>
      </aside>
    </div>
  );
}
