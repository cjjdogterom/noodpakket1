"use client";

import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Info, X } from "lucide-react";
import { availability, formatEuro, STOVE_ID } from "@/components/catalog/lookup";
import { PackageImage, ProductImage } from "@/components/product/ProductImage";
import { CoWarning } from "@/components/safety/CoWarning";
import { useCart } from "@/hooks/useCart";
import { buttonClass } from "@/components/ui/styles";
import { priceCart } from "./pricing";
import { RemoveItems } from "./RemoveItems";
import { UpsellCards } from "./Upsells";

const removeBtn =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-co-soft hover:text-co";

export function CartView() {
  const { lines, ready, packageLine, setExtra, remove } = useCart();

  if (!ready) {
    return <div className="mt-10 h-56 animate-pulse rounded-[20px] bg-tile" aria-label="Winkelwagen laden" />;
  }

  if (lines.length === 0) {
    return (
      <div className="mt-10 grid items-center gap-8 rounded-[28px] bg-surface p-6 sm:p-10 md:grid-cols-[280px_1fr]">
        <PackageImage alt="" className="w-full" sizes="280px" />
        <div>
          <p className="text-2xl font-semibold tracking-[-0.02em]">Je winkelwagen is leeg</p>
          <p className="mt-2 max-w-md text-base text-ink/70">
            Eén pakket voor je huishouden, voor als stroom en gas uitvallen. Bij de kassa kun je er extra&apos;s bij nemen.
          </p>
          <Link href="/pakket" className={buttonClass("primary", "mt-6")}>
            Naar het pakket <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const { priced, oneTimeCents } = priceCart(lines);
  const hasSubscription = lines.some((l) => l.type === "subscription");
  const blocked = hasSubscription && !packageLine;
  const hasStove =
    !!packageLine && (availability(STOVE_ID) === "pakket" || packageLine.extraItems.some((e) => e.productId === STOVE_ID));
  const extrasTotal = priced.reduce((s, p) => s + p.extras.reduce((x, e) => x + e.totalCents, 0), 0);

  return (
    <>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
        <ul className="divide-y divide-line border-y border-line">
          {priced.map((p) => (
            <li key={p.line.key} className="py-6">
              <div className="flex items-start gap-4 sm:gap-5">
                {p.line.type === "package" ? (
                  <PackageImage thumb alt="" className="w-20 sm:w-24" sizes="96px" />
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-lg font-medium leading-snug">
                      {p.href ? (
                        <Link href={p.href} className="hover:underline">
                          {p.title}
                        </Link>
                      ) : (
                        p.title
                      )}
                    </p>
                    <div className="flex shrink-0 items-center gap-1">
                      <span className="tabular text-base">
                        {p.removed.length > 0 && p.fullCents ? (
                          <span className="mr-1.5 text-sm text-muted line-through">{formatEuro(p.fullCents)}</span>
                        ) : null}
                        {formatEuro(p.baseCents)}
                        {p.recurringLabel && <span className="text-muted"> {p.recurringLabel}</span>}
                      </span>
                      <button type="button" onClick={() => remove(p.line.key)} className={removeBtn} aria-label={`${p.title} verwijderen`}>
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {p.line.type === "subscription" && p.detail && (
                    <p className="mt-1 text-sm leading-relaxed text-muted">{p.detail}</p>
                  )}
                  {p.line.type === "package" && (
                    <p className="mt-1 text-sm text-muted">
                      {p.removed.length > 0
                        ? `Zonder: ${p.removed.map((r) => r.name).join(", ")}. `
                        : "Voor stroom- en gasuitval, zonder eten en water. "}
                      <Link href={p.href ?? "/pakket"} className="font-medium text-pine underline underline-offset-4">
                        Bekijk de inhoud
                      </Link>
                    </p>
                  )}
                  {p.line.type === "package" && <RemoveItems className="mt-4" />}
                </div>
              </div>

              {p.line.type === "package" && p.extras.length > 0 && (
                <ul className="mt-5 space-y-3 sm:pl-[116px]">
                  {p.extras.map((e) => (
                    <li key={e.productId} className="flex items-center gap-3">
                      <ProductImage productId={e.productId} className="w-12 rounded-[12px]" inset="p-0.5" sizes="48px" />
                      <span className="min-w-0 flex-1 text-[15px] leading-snug">
                        <span className="tabular text-muted">{e.quantity}× </span>
                        {e.name}
                      </span>
                      <span className="tabular whitespace-nowrap text-[15px] text-ink/80">{formatEuro(e.totalCents)}</span>
                      <button type="button" onClick={() => setExtra(e.productId, 0)} className={removeBtn} aria-label={`${e.name} weghalen`}>
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <aside aria-label="Totaal" className="rounded-[20px] bg-surface p-6 sm:p-7 lg:sticky lg:top-24">
          <dl className="space-y-2.5 text-[15px]">
            {priced.map((p) => (
              <div key={p.line.key} className="flex items-baseline justify-between gap-4">
                <dt className="text-muted">{p.line.type === "package" ? "Pakket" : p.title}</dt>
                <dd className="tabular">{formatEuro(p.baseCents)}</dd>
              </div>
            ))}
            {packageLine && extrasTotal > 0 && (
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-muted">Extra&apos;s</dt>
                <dd className="tabular">{formatEuro(extrasTotal)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted">Verzending</dt>
              <dd className="font-medium text-pine">Gratis</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
              <dt className="font-medium">Totaal</dt>
              <dd className="tabular text-[1.75rem] font-semibold tracking-[-0.03em]">{formatEuro(oneTimeCents)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Incl. btw. {hasSubscription && "Inclusief de eerste termijn van je abonnement. "}Eventuele korting zie je
            bij het betalen.
          </p>
          {blocked && (
            <p className="mt-4 flex gap-2 rounded-xl bg-lamp-soft p-3 text-sm leading-relaxed">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Het abonnement Altijd vers hoort bij het noodpakket. Voeg eerst het pakket toe.
            </p>
          )}
          <Link
            href="/afrekenen"
            aria-disabled={blocked}
            tabIndex={blocked ? -1 : undefined}
            className={clsx(buttonClass("primary", "mt-6 h-14 w-full text-base"), blocked && "pointer-events-none opacity-50")}
          >
            Naar afrekenen <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          {!packageLine && (
            <Link href="/pakket" className={buttonClass("ghost", "mt-3 w-full")}>
              Naar het pakket
            </Link>
          )}
        </aside>
      </div>

      {packageLine && <UpsellCards className="mt-20" />}
      {hasStove && <CoWarning className="mt-12" />}
    </>
  );
}
