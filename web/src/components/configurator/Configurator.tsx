"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowUpRight, Check, Minus, Plus, RotateCcw, ShoppingBag, Users } from "lucide-react";
import { addOns, bundles, products } from "@/data/catalog";
import { categoryMeta } from "@/components/catalog/categories";
import {
  findAddOn,
  findBundle,
  firstHigherLevelWith,
  firstLevelWith,
  formatEuro,
  groupByCategory,
  hasCookingStove,
  levelIndex,
  quantityIn,
  waterLiters,
} from "@/components/catalog/lookup";
import { useCart } from "@/hooks/useCart";
import { CoWarning } from "@/components/safety/CoWarning";
import { buttonClass } from "@/components/ui/styles";
import type { Bundle, BundleSlug, ExtraItem, Product } from "@/lib/types";
import { Paklijst } from "./Paklijst";
import { EXTRA_MAX_LINES, EXTRA_MAX_QTY, customBundlePrice, excludableIds, isAddable } from "./price";
import {
  EXTRA_PERSON_ADDON_ID,
  MAX_PERSONS,
  MIN_PERSONS,
  PERSONS_IN_BUNDLE,
  clampPersons,
  configuratorQuery,
  extraPersons,
} from "./url";

/** Vanaf dit deel van de prijs van een hoger niveau wijzen we op dat complete pakket. */
const UPGRADE_HINT_RATIO = 0.9;

const legendClass = "font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted";

const addableProducts = products.filter((p) => isAddable(p.id));

function Stepper({
  value,
  min,
  max,
  onChange,
  label,
  size = "md",
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
  size?: "sm" | "md";
}) {
  const btn = clsx(
    "inline-flex shrink-0 items-center justify-center rounded-full border-2 border-line bg-surface hover:border-pine disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line",
    size === "sm" ? "size-9" : "size-11",
  );
  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Eén minder">
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <output className={clsx("text-center font-mono", size === "sm" ? "w-8 text-[15px]" : "w-10 text-lg")} aria-live="polite">
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Eén meer">
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Chip die laat zien in welk niveau een product (meer) zit, zodat je een tussenvorm kunt maken. */
function LevelChip({ bundle, product }: { bundle: Bundle; product: Product }) {
  const own = quantityIn(bundle, product.id);
  const higher = firstHigherLevelWith(bundle, product.id);
  const chips: Array<{ text: string; tone: "sage" | "lamp" | "paper" }> = [];
  if (own > 0) chips.push({ text: `${own}× in ${bundle.name}`, tone: "sage" });
  if (higher) chips.push({ text: own > 0 ? `${higher.quantity}× in ${higher.bundle.name}` : `zit in ${higher.bundle.name}`, tone: "lamp" });
  if (own === 0 && !higher) {
    const first = firstLevelWith(product.id);
    chips.push({ text: first ? `zit in ${first.name}` : "alleen los", tone: "paper" });
  }
  return (
    <span className="flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <span
          key={c.text}
          className={clsx(
            "rounded-full px-2 py-0.5 font-mono text-[11px] leading-5",
            c.tone === "sage" && "bg-sage text-pine-deep",
            c.tone === "lamp" && "bg-lamp-soft text-ink",
            c.tone === "paper" && "bg-paper text-muted",
          )}
        >
          {c.text}
        </span>
      ))}
    </span>
  );
}

export function Configurator({
  initialSlug,
  initialExcluded,
  initialExtras,
  initialPersons,
}: {
  initialSlug: BundleSlug;
  initialExcluded: string[];
  initialExtras: ExtraItem[];
  initialPersons: number;
}) {
  const { add } = useCart();
  const [slug, setSlug] = useState<BundleSlug>(initialSlug);
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set(initialExcluded));
  const [extras, setExtras] = useState<ExtraItem[]>(initialExtras);
  const [persons, setPersons] = useState(() => clampPersons(initialPersons));
  const [selectedAddOns, setSelectedAddOns] = useState<Set<string>>(() => new Set());
  const [onlyHigher, setOnlyHigher] = useState(true);
  const [absorbedNote, setAbsorbedNote] = useState("");
  const [added, setAdded] = useState(false);
  const summaryRef = useRef<HTMLElement>(null);
  const [summaryReached, setSummaryReached] = useState(false);

  // Verberg de mobiele prijsbalk zodra het overzicht in beeld is (of al voorbij gescrold).
  useEffect(() => {
    const el = summaryRef.current;
    if (!el) return;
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
  // Alleen uitsluitingen die in dit pakket gelden tellen mee (bij wisselen van niveau blijft de rest bewaard).
  // Een product dat je extra toevoegt, kan niet tegelijk weggevinkt zijn.
  const activeExcluded = useMemo(() => {
    const extraIds = new Set(extras.map((e) => e.productId));
    return new Set([...excluded].filter((id) => allowed.has(id) && !extraIds.has(id)));
  }, [excluded, allowed, extras]);
  const price = customBundlePrice(bundle, [...activeExcluded], extras);
  const extraQty = (id: string) => price.extraItems.find((e) => e.productId === id)?.quantity ?? 0;
  const extraCount = price.extraItems.reduce((s, e) => s + e.quantity, 0);
  const customized = activeExcluded.size > 0 || price.extraItems.length > 0;

  const personAddOn = findAddOn(EXTRA_PERSON_ADDON_ID);
  const nExtraPersons = personAddOn ? extraPersons(persons) : 0;
  const personsCents = personAddOn ? personAddOn.priceCents * nExtraPersons : 0;
  const otherAddOns = addOns.filter((a) => a.id !== EXTRA_PERSON_ADDON_ID);
  const addOnTotal = otherAddOns.filter((a) => selectedAddOns.has(a.id)).reduce((s, a) => s + a.priceCents, 0);
  const total = price.unitCents + personsCents + addOnTotal;

  const showCo =
    (hasCookingStove(bundle) && !activeExcluded.has("kooktoestel-cartouche")) || extraQty("kooktoestel-cartouche") > 0;

  // Hint: komt de eigen samenstelling dicht bij een hoger niveau, wijs dan op dat complete pakket.
  const higherLevels = bundles.slice(levelIndex(bundle.slug) + 1);
  const nearLevels = higherLevels.filter((b) => price.unitCents > b.priceCents * UPGRADE_HINT_RATIO);
  const hintLevel = nearLevels.find((b) => b.priceCents >= price.unitCents) ?? nearLevels.at(-1);
  const hintDiff = hintLevel ? hintLevel.priceCents - price.unitCents : 0;

  // Catalogus om zelf toe te voegen: standaard alleen wat in een hoger niveau (meer) zit.
  const higherIds = new Set(addableProducts.filter((p) => firstHigherLevelWith(bundle, p.id)).map((p) => p.id));
  const filterHigher = onlyHigher && higherIds.size > 0;
  const catalogue = addableProducts
    .filter((p) => !filterHigher || higherIds.has(p.id) || extraQty(p.id) > 0)
    .map((product) => ({ product }));
  const catalogueGroups = groupByCategory(catalogue);

  // Houd de URL deelbaar zonder de pagina opnieuw te laden.
  const query = configuratorQuery({ slug, excluded: [...activeExcluded], extras: price.extraItems, persons });
  useEffect(() => {
    try {
      window.history.replaceState(null, "", `?${query}`);
    } catch {
      // niet kritisch
    }
  }, [query]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 5000);
    return () => clearTimeout(t);
  }, [added]);

  const toggle = (id: string) => {
    const willExclude = !activeExcluded.has(id);
    setExcluded((prev) => {
      const next = new Set(prev);
      if (willExclude) next.add(id);
      else next.delete(id);
      return next;
    });
    // Weggevinkt en tegelijk extra kan niet: haal de extra's van dit product dan weg.
    if (willExclude) setExtras((prev) => prev.filter((e) => e.productId !== id));
  };

  const setExtraQty = (productId: string, qty: number) => {
    const quantity = Math.max(0, Math.min(EXTRA_MAX_QTY, Math.round(qty)));
    setExtras((prev) => {
      const exists = prev.some((e) => e.productId === productId);
      if (quantity === 0) return prev.filter((e) => e.productId !== productId);
      if (exists) return prev.map((e) => (e.productId === productId ? { ...e, quantity } : e));
      if (prev.length >= EXTRA_MAX_LINES) return prev;
      return [...prev, { productId, quantity }];
    });
    if (quantity > 0) {
      setExcluded((prev) => {
        if (!prev.has(productId)) return prev;
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  /**
   * Wissel van niveau. Ga je omhoog, dan verrekenen we extra's die het nieuwe niveau al bevat,
   * zodat je niet dubbel betaalt voor iets dat nu in het pakket zit.
   */
  const switchLevel = (to: BundleSlug) => {
    const target = findBundle(to);
    if (!target || to === slug) return;
    if (levelIndex(to) > levelIndex(slug)) {
      let absorbed = 0;
      const next = extras.flatMap((e) => {
        const gained = Math.max(0, quantityIn(target, e.productId) - quantityIn(bundle, e.productId));
        const left = e.quantity - gained;
        absorbed += Math.min(gained, e.quantity);
        return left > 0 ? [{ ...e, quantity: left }] : [];
      });
      setExtras(next);
      setAbsorbedNote(
        absorbed > 0
          ? `${absorbed} ${absorbed === 1 ? "stuk" : "stuks"} van je extra's ${absorbed === 1 ? "zit" : "zitten"} al in ${target.name} en ${absorbed === 1 ? "is" : "zijn"} van je extra's afgehaald.`
          : "",
      );
    } else {
      setAbsorbedNote("");
    }
    setSlug(to);
  };

  const toggleAddOn = (id: string) =>
    setSelectedAddOns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const reset = () => {
    setExcluded(new Set());
    setExtras([]);
    setAbsorbedNote("");
  };

  const addToCart = () => {
    add({ type: "bundle", slug: bundle.slug, quantity: 1, excludeProductIds: [...activeExcluded], extraItems: price.extraItems });
    if (personAddOn && nExtraPersons > 0) add({ type: "addon", id: personAddOn.id, quantity: nExtraPersons });
    for (const a of otherAddOns) if (selectedAddOns.has(a.id)) add({ type: "addon", id: a.id, quantity: 1 });
    setAdded(true);
  };

  const summaryLine = [
    activeExcluded.size > 0 && `${activeExcluded.size} weggevinkt`,
    extraCount > 0 && `${extraCount} extra`,
    `${persons} ${persons === 1 ? "persoon" : "personen"}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mt-10">
      {/* 1. STARTNIVEAU */}
      <fieldset>
        <legend className={legendClass}>1 · Kies je startniveau</legend>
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
                  onChange={() => switchLevel(b.slug)}
                  className="sr-only"
                />
                <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  Niveau {levelIndex(b.slug) + 1}
                </span>
                <span className="mt-0.5 block font-display text-xl font-extrabold leading-tight">{b.name}</span>
                <span className="mt-1 block font-mono text-xs text-muted">
                  {b.items.length} soorten · {waterLiters(b).toLocaleString("nl-NL")} L water
                </span>
                <span className="mt-2 block font-mono text-sm">{formatEuro(b.priceCents)}</span>
                {active && <Check className="absolute right-3 top-3 size-5 text-pine" aria-hidden="true" />}
              </label>
            );
          })}
        </div>
        <p className="mt-3 min-h-5 text-sm text-pine">{absorbedNote}</p>
      </fieldset>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="min-w-0 space-y-12">
          {/* 2. PERSONEN */}
          <section aria-labelledby="stap-personen">
            <h2 id="stap-personen" className={legendClass}>
              2 · Voor hoeveel personen?
            </h2>
            <div className="mt-3 flex flex-col gap-4 rounded-2xl border-2 border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-sage text-pine">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <p className="text-[15px] leading-relaxed">
                  <span className="font-bold">Elk pakket is voor {PERSONS_IN_BUNDLE} personen.</span>{" "}
                  {personAddOn ? (
                    <span className="text-ink/80">
                      Per persoon meer tellen we &lsquo;{personAddOn.name}&rsquo; mee ({formatEuro(personAddOn.priceCents)}):{" "}
                      {personAddOn.description.charAt(0).toLowerCase() + personAddOn.description.slice(1)}
                    </span>
                  ) : null}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
                <Stepper
                  value={persons}
                  min={MIN_PERSONS}
                  max={MAX_PERSONS}
                  onChange={(n) => setPersons(clampPersons(n))}
                  label="Aantal personen"
                />
              </div>
            </div>
            <p className="mt-2 text-sm text-muted" aria-live="polite">
              {nExtraPersons > 0 && personAddOn
                ? `${persons} personen: pakket + ${nExtraPersons} × ${personAddOn.name} (${formatEuro(personsCents)}).`
                : persons === 1
                  ? "Ook alleen krijg je het pakket voor 2 personen: dan heb je wat reserve."
                  : "2 personen: het pakket is precies goed."}
            </p>
          </section>

          {/* 3. HEB JE AL */}
          <section aria-labelledby="stap-heb">
            <div className="flex items-center justify-between gap-4">
              <h2 id="stap-heb" className={legendClass}>
                3 · Vink weg wat je al hebt
              </h2>
              {customized && (
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-pine hover:underline"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" /> Terug naar {bundle.name}
                </button>
              )}
            </div>
            <Paklijst
              bundle={bundle}
              excluded={activeExcluded}
              onToggle={toggle}
              extraItems={price.extraItems}
              onRemoveExtra={(id) => setExtraQty(id, 0)}
              showWhy
              headingLevel="h3"
              className="mt-3"
            />
            {showCo && <CoWarning compact className="mt-6" />}
          </section>

          {/* 4. ZELF TOEVOEGEN */}
          <section aria-labelledby="stap-extra">
            <h2 id="stap-extra" className={legendClass}>
              4 · Voeg zelf spullen toe
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink/80">
              Wil je iets uit een hoger niveau, of meer van iets? Voeg het toe tegen de losse prijs. Zo maak je je eigen
              tussenvorm.
            </p>

            {higherIds.size > 0 && (
              <div className="mt-4 inline-flex rounded-full border-2 border-line bg-surface p-1" role="group" aria-label="Welke spullen tonen">
                {[
                  { value: true, label: `Uit hogere niveaus (${higherIds.size})` },
                  { value: false, label: `Alles (${addableProducts.length})` },
                ].map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    aria-pressed={onlyHigher === opt.value}
                    onClick={() => setOnlyHigher(opt.value)}
                    className={clsx(
                      "rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors",
                      onlyHigher === opt.value ? "bg-pine text-white" : "text-ink/75 hover:text-pine",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5 space-y-6">
              {catalogueGroups.map(([category, list]) => {
                const meta = categoryMeta[category];
                const Icon = meta.icon;
                return (
                  <div key={category}>
                    <h3 className="flex items-center gap-2 text-sm font-bold">
                      <span className="inline-flex size-6 items-center justify-center rounded-md bg-sage text-pine">
                        <Icon className="size-3.5" aria-hidden="true" />
                      </span>
                      {meta.label}
                    </h3>
                    <ul className="mt-2 divide-y divide-dashed divide-line rounded-2xl border-2 border-line bg-surface">
                      {list.map(({ product }) => {
                        const qty = extraQty(product.id);
                        return (
                          <li
                            key={product.id}
                            className={clsx(
                              "flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:flex-nowrap",
                              qty > 0 && "bg-sage/40",
                            )}
                          >
                            <div className="min-w-0 flex-1 basis-56">
                              <p className="text-[15px] font-bold leading-snug">{product.name}</p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="font-mono text-[13px] text-muted">{formatEuro(product.priceCents)} p.st.</span>
                                <LevelChip bundle={bundle} product={product} />
                              </div>
                            </div>
                            <div className="ml-auto flex items-center gap-3">
                              {qty > 0 && (
                                <span className="hidden font-mono text-[13px] text-pine sm:inline">
                                  + {formatEuro(product.priceCents * qty)}
                                </span>
                              )}
                              <Stepper
                                size="sm"
                                value={qty}
                                min={0}
                                max={EXTRA_MAX_QTY}
                                onChange={(n) => setExtraQty(product.id, n)}
                                label={`Aantal extra ${product.name}`}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. MODULES */}
          {otherAddOns.length > 0 && (
            <fieldset>
              <legend className={legendClass}>5 · Iets voor jouw huishouden? (optioneel)</legend>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {otherAddOns.map((a) => {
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
          )}
        </div>

        {/* OVERZICHT */}
        <aside ref={summaryRef} aria-label="Overzicht" className="lg:sticky lg:top-24">
          <div className="rounded-2xl border-2 border-ink bg-surface p-6">
            <h2 className={legendClass}>Jouw pakket</h2>
            <p className="mt-2 font-display text-2xl font-extrabold">
              {bundle.name}
              {customized ? <span className="text-pine">, op maat</span> : null}
            </p>
            <p className="text-sm text-muted">{summaryLine}</p>
            <p className="text-sm text-pine" role="status">
              {absorbedNote}
            </p>

            <dl className="mt-5 space-y-2 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Pakket {bundle.name}</dt>
                <dd className="font-mono">{formatEuro(bundle.priceCents)}</dd>
              </div>
              {activeExcluded.size > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Heb je al ({activeExcluded.size})</dt>
                  <dd className="font-mono text-pine">− {formatEuro(bundle.priceCents - price.priceCents)}</dd>
                </div>
              )}
              {price.extraItems.length > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Zelf toegevoegd ({extraCount})</dt>
                  <dd className="font-mono">+ {formatEuro(price.extrasCents)}</dd>
                </div>
              )}
              {nExtraPersons > 0 && personAddOn && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">
                    {personAddOn.name} × {nExtraPersons}
                  </dt>
                  <dd className="font-mono">+ {formatEuro(personsCents)}</dd>
                </div>
              )}
              {addOnTotal > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Modules</dt>
                  <dd className="font-mono">+ {formatEuro(addOnTotal)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3">
                <dt className="font-bold">Totaal</dt>
                <dd className="font-display text-3xl font-extrabold" aria-live="polite">
                  <span key={total} className="price-tick">
                    {formatEuro(total)}
                  </span>
                </dd>
              </div>
            </dl>
            <p className="mt-1 text-xs text-muted">Incl. btw. De definitieve prijs zie je bij het afrekenen.</p>

            {hintLevel && (
              <div className="mt-4 rounded-xl bg-lamp-soft p-4 text-[15px] leading-relaxed" role="status">
                <p>
                  {hintDiff > 0 ? (
                    <>
                      Voor <strong>{formatEuro(hintDiff)}</strong> meer heb je het complete {hintLevel.name}-pakket.
                    </>
                  ) : (
                    <>
                      Het complete {hintLevel.name}-pakket kost <strong>{formatEuro(-hintDiff)}</strong> minder dan jouw
                      samenstelling.
                    </>
                  )}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <button
                    type="button"
                    onClick={() => switchLevel(hintLevel.slug)}
                    className="font-bold text-pine underline underline-offset-4"
                  >
                    Start met {hintLevel.name}
                  </button>
                  <Link
                    href={`/pakketten/${hintLevel.slug}`}
                    className="inline-flex items-center gap-1 font-bold text-pine underline underline-offset-4"
                  >
                    Wat zit erin <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}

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

      {/* Mobiel: prijs en knop altijd in beeld tijdens het doorlopen van de lange lijsten. */}
      <div
        className={clsx(
          "fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-surface px-4 py-3 transition-transform lg:hidden",
          summaryReached && "translate-y-full",
        )}
        aria-hidden={summaryReached || undefined}
        inert={summaryReached || undefined}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted">
              {bundle.name}
              {customized ? ", op maat" : ""} · {persons} {persons === 1 ? "persoon" : "personen"}
            </p>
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
