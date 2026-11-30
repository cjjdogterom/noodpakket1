"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { Check, RotateCcw, ShoppingBag } from "lucide-react";
import { addOns, bundles } from "@/data/catalog";
import { findBundle, formatEuro, hasCookingStove } from "@/components/catalog/lookup";
import { useCart } from "@/hooks/useCart";
import { CoWarning } from "@/components/safety/CoWarning";
import { buttonClass } from "@/components/ui/styles";
import type { BundleSlug } from "@/lib/types";
import { Paklijst } from "./Paklijst";
import { configuredBundlePrice, excludableIds } from "./price";

export function Configurator({ initialSlug, initialExcluded }: { initialSlug: BundleSlug; initialExcluded: string[] }) {
  const { add } = useCart();
  const [slug, setSlug] = useState<BundleSlug>(initialSlug);
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set(initialExcluded));
  const [selectedAddOns, setSelectedAddOns] = useState<Set<string>>(() => new Set());
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const summaryRef = useRef<HTMLElement>(null);
  const [summaryReached, setSummaryReached] = useState(false);

  // Verberg de mobiele prijsbalk zodra het overzicht in beeld is (of al voorbij gescrold).
  useEffect(() => {
    const el = summaryRef.current;
    if (!el) return;
    // setState met dezelfde waarde is goedkoop: React slaat de render dan over.
    const check = () => setSummaryReached(el.getBoundingClientRect().top < window.innerHeight - 80);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const bundle = findBundle(slug) ?? bundles[0];
  const allowed = useMemo(() => new Set(excludableIds(bundle)), [bundle]);
  // Alleen uitsluitingen die in dit pakket gelden tellen mee (bij wisselen van pakket blijft de rest bewaard).
  const activeExcluded = useMemo(() => new Set([...excluded].filter((id) => allowed.has(id))), [excluded, allowed]);
  const price = configuredBundlePrice(bundle, [...activeExcluded]);

  const bundleHasCoMelder = bundle.items.some((i) => i.productId === "co-melder");
  const visibleAddOns = addOns.filter((a) => !(a.id === "co-melder" && bundleHasCoMelder));
  const addOnTotal = visibleAddOns.filter((a) => selectedAddOns.has(a.id)).reduce((s, a) => s + a.priceCents, 0);
  const total = price.priceCents * quantity + addOnTotal;
  const showCo = hasCookingStove(bundle) && !activeExcluded.has("kooktoestel-cartouche");

  // Houd de URL deelbaar zonder de pagina opnieuw te laden.
  useEffect(() => {
    try {
      const q = new URLSearchParams({ pakket: slug });
      if (activeExcluded.size > 0) q.set("heb", [...activeExcluded].join(","));
      window.history.replaceState(null, "", `?${q.toString()}`);
    } catch {
      // niet kritisch
    }
  }, [slug, activeExcluded]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 5000);
    return () => clearTimeout(t);
  }, [added]);

  const toggle = (id: string) =>
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAddOn = (id: string) =>
    setSelectedAddOns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const addToCart = () => {
    add({ type: "bundle", slug: bundle.slug, quantity, excludeProductIds: [...activeExcluded] });
    for (const a of visibleAddOns) if (selectedAddOns.has(a.id)) add({ type: "addon", id: a.id, quantity: 1 });
    setAdded(true);
  };

  return (
    <div className="mt-10">
      <fieldset>
        <legend className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted">1 · Kies je pakket</legend>
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {bundles.map((b) => {
            const active = b.slug === bundle.slug;
            return (
              <label
                key={b.slug}
                className={clsx(
                  "relative cursor-pointer rounded-xl border-2 bg-surface p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-lamp",
                  active ? "border-pine bg-sage/50" : "border-line hover:border-pine/50",
                )}
              >
                <input
                  type="radio"
                  name="pakket"
                  value={b.slug}
                  checked={active}
                  onChange={() => setSlug(b.slug)}
                  className="sr-only"
                />
                <span className="block font-display text-lg font-extrabold leading-tight">{b.name}</span>
                <span className="mt-1 block font-mono text-xs text-muted">{b.persons}</span>
                <span className="mt-2 block font-mono text-sm">{formatEuro(b.priceCents)}</span>
                {active && (
                  <Check className="absolute right-3 top-3 size-5 text-pine" aria-hidden="true" />
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-10">
          <div>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted">2 · Wat heb je al?</h2>
              {activeExcluded.size > 0 && (
                <button
                  type="button"
                  onClick={() => setExcluded(new Set())}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-pine hover:underline"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" /> Alles weer aanzetten
                </button>
              )}
            </div>
            <Paklijst
              bundle={bundle}
              excluded={activeExcluded}
              onToggle={toggle}
              showWhy
              headingLevel="h3"
              className="mt-3"
            />
          </div>

          {showCo && <CoWarning compact />}

          <fieldset>
            <legend className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted">3 · Iets toevoegen? (optioneel)</legend>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {visibleAddOns.map((a) => {
                const on = selectedAddOns.has(a.id);
                return (
                  <li key={a.id}>
                    <label
                      className={clsx(
                        "flex h-full cursor-pointer gap-3 rounded-xl border-2 bg-surface p-4 transition-colors",
                        on ? "border-pine" : "border-line hover:border-pine/50",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggleAddOn(a.id)}
                        className="mt-1 size-5 shrink-0 accent-pine"
                      />
                      <span className="flex-1">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-bold">{a.name}</span>
                          <span className="font-mono text-[13px]">{formatEuro(a.priceCents)}</span>
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted">{a.description}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        </div>

        <aside ref={summaryRef} aria-label="Overzicht" className="lg:sticky lg:top-24">
          <div className="rounded-2xl border-2 border-ink bg-surface p-6">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted">Jouw pakket</h2>
            <p className="mt-2 font-display text-2xl font-extrabold">{bundle.name}</p>
            <p className="text-sm text-muted">
              {activeExcluded.size === 0
                ? "Compleet pakket"
                : `${activeExcluded.size} ${activeExcluded.size === 1 ? "item" : "items"} weggelaten`}
            </p>

            <dl className="mt-5 space-y-2 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Pakket</dt>
                <dd className="font-mono">{formatEuro(price.priceCents)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt>
                  <label htmlFor="aantal" className="text-muted">
                    Aantal
                  </label>
                </dt>
                <dd>
                  <select
                    id="aantal"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="rounded-lg border-2 border-line bg-surface px-2 py-1 font-mono text-sm"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Add-ons</dt>
                <dd className="font-mono">{formatEuro(addOnTotal)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3">
                <dt className="font-bold">Totaal</dt>
                <dd className="font-display text-3xl font-extrabold" aria-live="polite">
                  <span key={total} className="price-tick">
                    {formatEuro(total)}
                  </span>
                </dd>
              </div>
            </dl>
            <p className="mt-1 text-xs text-muted">Incl. btw, excl. verzendkosten. De definitieve prijs zie je bij het afrekenen.</p>

            <button type="button" onClick={addToCart} className={buttonClass("primary", "mt-5 w-full")}>
              {added ? <Check className="size-4" aria-hidden="true" /> : <ShoppingBag className="size-4" aria-hidden="true" />}
              {added ? "Toegevoegd" : "In winkelwagen"}
            </button>
            <p className="mt-3 min-h-5 text-center text-sm" role="status">
              {added && (
                <Link href="/winkelwagen" className="font-bold text-pine underline underline-offset-4">
                  Bekijk je winkelwagen
                </Link>
              )}
            </p>
          </div>
        </aside>
      </div>

      {/* Mobiel: prijs en knop altijd in beeld tijdens het doorlopen van de lange paklijst. */}
      <div
        className={clsx(
          "fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-surface px-4 py-3 transition-transform lg:hidden",
          summaryReached && "translate-y-full",
        )}
        aria-hidden={summaryReached || undefined}
        inert={summaryReached || undefined}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted">{bundle.name}{quantity > 1 ? ` × ${quantity}` : ""}</p>
            <p className="font-display text-2xl font-extrabold leading-none">
              <span key={total} className="price-tick">
                {formatEuro(total)}
              </span>
            </p>
          </div>
          <button type="button" onClick={addToCart} className={buttonClass("primary", "shrink-0")}>
            {added ? <Check className="size-4" aria-hidden="true" /> : <ShoppingBag className="size-4" aria-hidden="true" />}
            {added ? "Toegevoegd" : "In winkelwagen"}
          </button>
        </div>
      </div>
    </div>
  );
}
