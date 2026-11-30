"use client";

import { useCallback, useEffect, useState } from "react";
import clsx from "clsx";
import { categoryMeta } from "@/components/catalog/categories";
import {
  formatNumber,
  groupByCategory,
  maxPersons,
  minPersons,
  packageLines,
  packageStats,
  personsLabel,
  pkg,
  ruleLabel,
} from "@/components/catalog/lookup";
import { eyebrow } from "@/components/ui/styles";
import { AddPackageButton } from "./AddPackageButton";
import { PriceTag } from "./PriceTag";
import { Stepper } from "./Stepper";

/** Houdt `?personen=` in de adresbalk gelijk aan de keuze, zonder de pagina te herladen. */
function useSyncPersonsToUrl(persons: number) {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("personen") === String(persons)) return;
    url.searchParams.set("personen", String(persons));
    window.history.replaceState(window.history.state, "", url);
  }, [persons]);
}

function BuyBox({
  persons,
  onChange,
  id,
  className,
}: {
  persons: number;
  onChange: (n: number) => void;
  id: string;
  className?: string;
}) {
  return (
    <div className={clsx("rounded-2xl border-2 border-ink bg-surface p-5 sm:p-6", className)}>
      <p id={id} className="text-[15px] font-bold">
        Voor hoeveel personen?
      </p>
      <Stepper
        value={persons}
        min={minPersons}
        max={maxPersons}
        onChange={onChange}
        label="Aantal personen"
        unit={(n) => (n === 1 ? "persoon" : "personen")}
        size="lg"
        decreaseLabel="Eén persoon minder"
        increaseLabel="Eén persoon meer"
        className="mt-3"
      />
      <p className="mt-2 text-sm text-muted">
        Van {minPersons} tot {maxPersons} personen. Tel iedereen mee die in huis woont, ook kinderen.
      </p>
      <PriceTag persons={persons} className="mt-5 border-t-2 border-dashed border-line pt-4" />
      <AddPackageButton persons={persons} className="mt-4" />
    </div>
  );
}

export function PackageView({ initialPersons }: { initialPersons: number }) {
  const [persons, setPersonsState] = useState(initialPersons);
  const setPersons = useCallback((n: number) => setPersonsState(n), []);
  useSyncPersonsToUrl(persons);

  const lines = packageLines(persons);
  const groups = groupByCategory(lines);
  const stats = packageStats(persons);

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.25fr_0.75fr] lg:items-start lg:px-8">
          <div>
            <p className={eyebrow}>Eén pakket · voor jouw huishouden</p>
            <h1 className="mt-3 font-display text-[2.6rem] font-extrabold leading-[0.98] sm:text-6xl">{pkg.name}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/80 sm:text-xl">{pkg.subtitle}</p>
            <p className="mt-4 hidden max-w-xl text-[16px] leading-relaxed text-ink/80 sm:block">
              Kies het aantal personen. Wat iedereen zelf nodig heeft, krijg je per persoon. De rest krijg je één keer
              voor het hele huishouden. De lijst hieronder rekent direct mee.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2 font-mono text-[13px]" aria-live="polite">
              {stats.liters > 0 && (
                <li className="rounded-full bg-sage px-3 py-1.5">{formatNumber(stats.liters)} L houdbaar drinkwater</li>
              )}
              <li className="rounded-full bg-sage px-3 py-1.5">
                {stats.pieces} spullen, {stats.kinds} soorten
              </li>
              {stats.minShelfLifeYears ? (
                <li className="rounded-full bg-sage px-3 py-1.5">minstens {stats.minShelfLifeYears} jaar houdbaar</li>
              ) : null}
            </ul>
          </div>
          <BuyBox persons={persons} onChange={setPersons} id="personen-boven" className="lg:sticky lg:top-24" />
        </div>
      </section>

      <section aria-labelledby="inhoud-titel" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="inhoud-titel" className="font-display text-3xl font-extrabold sm:text-4xl">
          Dit zit erin voor {personsLabel(persons)}
        </h2>
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
          Per onderwerp, met bij elk item hoe we het aantal bepalen en waarom het erin zit. Geen opvulling.
        </p>

        <div className="mt-10 space-y-12">
          {groups.map(([category, list]) => {
            const meta = categoryMeta[category];
            const Icon = meta.icon;
            return (
              <div key={category} className="grid gap-4 md:grid-cols-[200px_1fr]">
                <h3 className="flex items-center gap-2.5 self-start font-mono text-xs font-medium uppercase tracking-[0.14em] text-muted md:pt-5">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-sage text-pine">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  {meta.label}
                </h3>
                <ul className="divide-y divide-dashed divide-line rounded-2xl border-2 border-line bg-surface">
                  {list.map(({ product, quantity, rule }) => (
                    <li key={product.id} id={`item-${product.id}`} className="scroll-mt-24 p-5 target:bg-lamp-soft">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <p className="text-lg font-bold leading-snug">
                          <span key={quantity} className="price-tick mr-2 font-mono text-sm font-normal text-ink">
                            {quantity}×
                          </span>
                          {product.name}
                        </p>
                        <span
                          className={clsx(
                            "rounded-full px-2.5 py-0.5 font-mono text-[12px]",
                            rule.perPerson > 0 ? "bg-lamp-soft text-ink" : "bg-sage text-pine-deep",
                          )}
                        >
                          {ruleLabel(rule)}
                        </span>
                      </div>
                      <p className="mt-1 text-[15px] text-muted">{product.description}</p>
                      <p className="mt-3 border-l-4 border-lamp pl-3 text-[16px] leading-relaxed">
                        <span className="font-bold">Waarom het erin zit: </span>
                        {product.why}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-[1fr_minmax(0,380px)] md:items-start">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Klopt het aantal personen?</h2>
            <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-ink/80">
              Pas het hier nog aan, of later in je winkelwagen. Daar kun je ook losse extra&apos;s toevoegen, tegen de
              gewone losse prijs.
            </p>
          </div>
          <BuyBox persons={persons} onChange={setPersons} id="personen-onder" />
        </div>
      </section>
    </>
  );
}
