"use client";

import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Info, Trash2 } from "lucide-react";
import { formatEuro, maxPersons, minPersons, personsLabel, STOVE_ID } from "@/components/catalog/lookup";
import { Stepper } from "@/components/package/Stepper";
import { CoWarning } from "@/components/safety/CoWarning";
import { useCart } from "@/hooks/useCart";
import { buttonClass } from "@/components/ui/styles";
import { priceCart } from "./pricing";
import { UpsellCards } from "./Upsells";

export function CartView() {
  const { lines, ready, packageLine, setPersons, setExtra, remove } = useCart();

  if (!ready) {
    return <div className="mt-10 h-48 animate-pulse rounded-2xl bg-sage/60" aria-label="Winkelwagen laden" />;
  }

  if (lines.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border-2 border-dashed border-line p-10 text-center">
        <p className="font-display text-2xl font-extrabold">Je winkelwagen is leeg</p>
        <p className="mx-auto mt-2 max-w-md text-[16px] text-ink/75">
          Kies voor hoeveel personen je het noodpakket wilt. De inhoud en de prijs rekenen we voor je uit.
        </p>
        <Link href="/pakket" className={buttonClass("primary", "mt-6")}>
          Naar het noodpakket <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const { priced, oneTimeCents } = priceCart(lines);
  const hasSubscription = lines.some((l) => l.type === "subscription");
  const blocked = hasSubscription && !packageLine;
  const hasStove = packageLine?.extraItems.some((e) => e.productId === STOVE_ID) ?? false;

  return (
    <>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px] lg:items-start">
        <ul className="divide-y-2 divide-line border-y-2 border-line">
          {priced.map((p) => (
            <li key={p.line.key} className="py-5">
              <div className="flex items-start justify-between gap-4">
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
                  {p.line.type === "subscription" && p.detail && (
                    <p className="mt-1 text-sm leading-relaxed text-muted">{p.detail}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-[15px]">
                    {formatEuro(p.baseCents)}
                    {p.recurringLabel && <span className="text-muted"> {p.recurringLabel}</span>}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(p.line.key)}
                    className="inline-flex size-10 items-center justify-center rounded-full text-muted hover:bg-co-soft hover:text-co"
                    aria-label={`${p.title} verwijderen`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {p.line.type === "package" && (
                <>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="text-[15px] text-ink/80">Voor</span>
                    <Stepper
                      value={p.line.persons}
                      min={minPersons}
                      max={maxPersons}
                      onChange={setPersons}
                      label="Aantal personen"
                      unit={(n) => (n === 1 ? "persoon" : "personen")}
                      size="sm"
                      decreaseLabel="Eén persoon minder"
                      increaseLabel="Eén persoon meer"
                    />
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    Inhoud en prijs schalen mee met het aantal personen.{" "}
                    <Link href={p.href ?? "/pakket"} className="font-bold text-pine underline underline-offset-4">
                      Bekijk de inhoud
                    </Link>
                  </p>

                  {p.extras.length > 0 && (
                    <div className="mt-4 rounded-xl bg-sage/60 p-3 sm:p-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Extra&apos;s</p>
                      <ul className="mt-1.5 space-y-1.5 text-[15px]">
                        {p.extras.map((e) => (
                          <li key={e.productId} className="flex items-center gap-2">
                            <span className="font-mono text-[13px] text-pine">{e.quantity}×</span>
                            <span className="min-w-0 flex-1 leading-snug">{e.name}</span>
                            <span className="whitespace-nowrap font-mono text-[13px] text-muted">{formatEuro(e.totalCents)}</span>
                            <button
                              type="button"
                              onClick={() => setExtra(e.productId, 0)}
                              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-co-soft hover:text-co"
                              aria-label={`${e.name} weghalen`}
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>

        <aside aria-label="Totaal" className="rounded-2xl border-2 border-ink bg-surface p-6 lg:sticky lg:top-24">
          <dl className="space-y-2 text-[15px]">
            {priced.map((p) => (
              <div key={p.line.key} className="flex items-baseline justify-between gap-4">
                <dt className="text-muted">{p.line.type === "package" ? `Pakket, ${personsLabel(p.line.persons)}` : p.title}</dt>
                <dd className="font-mono">{formatEuro(p.baseCents)}</dd>
              </div>
            ))}
            {packageLine && priced.some((p) => p.extras.length > 0) && (
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-muted">Extra&apos;s</dt>
                <dd className="font-mono">
                  {formatEuro(priced.reduce((s, p) => s + p.extras.reduce((x, e) => x + e.totalCents, 0), 0))}
                </dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3">
              <dt className="font-bold">Totaal</dt>
              <dd className="font-display text-3xl font-extrabold">{formatEuro(oneTimeCents)}</dd>
            </div>
          </dl>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Incl. btw. {hasSubscription && "Inclusief de eerste termijn van je abonnement. "}Verzendkosten en eventuele
            korting zie je bij het betalen.
          </p>
          {blocked && (
            <p className="mt-4 flex gap-2 rounded-lg bg-lamp-soft p-3 text-sm leading-relaxed">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Het abonnement Altijd vers hoort bij het noodpakket. Voeg eerst het pakket toe.
            </p>
          )}
          <Link
            href="/afrekenen"
            aria-disabled={blocked}
            tabIndex={blocked ? -1 : undefined}
            className={clsx(buttonClass("primary", "mt-5 w-full"), blocked && "pointer-events-none opacity-50")}
          >
            Naar afrekenen <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {!packageLine && (
            <Link href="/pakket" className={buttonClass("ghost", "mt-2 w-full")}>
              Naar het noodpakket
            </Link>
          )}
        </aside>
      </div>

      {packageLine && <UpsellCards className="mt-14" />}
      {hasStove && <CoWarning className="mt-8" />}
    </>
  );
}
