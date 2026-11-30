"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { defaultPersons, maxPersons, minPersons, packageLines, pkg, ruleLabel } from "@/components/catalog/lookup";
import { useCart } from "@/hooks/useCart";
import { AddPackageButton } from "./AddPackageButton";
import { PriceTag } from "./PriceTag";
import { Stepper } from "./Stepper";

const HOUSEHOLD_PREVIEW = 3;

/**
 * De paklijst in de hero: kies het aantal personen en zie de aantallen en de prijs meebewegen.
 * Eerst alles wat per persoon meeschaalt, daarna een paar spullen voor het hele huishouden.
 */
export function HeroSlip() {
  const [persons, setPersons] = useState(defaultPersons);
  const { ready, packageLine } = useCart();
  const synced = useRef(false);

  // Staat het pakket al in de winkelwagen, begin dan bij dat aantal personen.
  useEffect(() => {
    if (!ready || synced.current) return;
    synced.current = true;
    if (packageLine) setPersons(packageLine.persons);
  }, [ready, packageLine]);
  const lines = packageLines(persons);
  const perPerson = lines.filter((l) => l.rule.perPerson > 0);
  const household = lines.filter((l) => l.rule.perPerson === 0);
  const shown = [...perPerson, ...household.slice(0, HOUSEHOLD_PREVIEW)];
  const hidden = lines.length - shown.length;

  return (
    <div className="slip-shadow">
      <div className="slip rounded-b-2xl px-5 pb-6 pt-7 sm:px-7">
        <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-3">
          <h2 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink">Paklijst · {pkg.name}</h2>
          <span className="shrink-0 font-mono text-xs text-muted">72 uur</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p id="hero-personen" className="text-[15px] font-bold">
            Voor hoeveel personen?
          </p>
          <Stepper
            value={persons}
            min={minPersons}
            max={maxPersons}
            onChange={setPersons}
            label="Aantal personen"
            unit={(n) => (n === 1 ? "persoon" : "personen")}
            decreaseLabel="Eén persoon minder"
            increaseLabel="Eén persoon meer"
          />
        </div>

        <ul className="mt-3 divide-y divide-dashed divide-line" aria-label={`Een deel van de inhoud voor ${persons} personen`}>
          {shown.map(({ product, quantity, rule }) => (
            <li key={product.id} className="flex items-baseline gap-2 py-2.5">
              <span key={quantity} className="price-tick w-8 shrink-0 text-right font-mono text-[13px] text-ink">
                {quantity}×
              </span>
              <span className="min-w-0 text-[15px] leading-snug">{product.name}</span>
              <span className="leader hidden sm:block" aria-hidden="true" />
              <span className="ml-auto hidden shrink-0 whitespace-nowrap font-mono text-[12px] text-muted sm:inline">
                {ruleLabel(rule)}
              </span>
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <p className="border-t border-dashed border-line pt-2.5 font-mono text-[13px] text-muted">
            + {hidden} andere spullen voor het hele huishouden
          </p>
        )}

        <div className="mt-4 border-t-2 border-ink pt-4">
          <PriceTag persons={persons} />
          <AddPackageButton persons={persons} className="mt-4" />
          <Link
            href={`/pakket?personen=${persons}`}
            className="mt-1 inline-flex w-full items-center justify-center gap-1.5 text-[15px] font-bold text-pine underline-offset-4 hover:underline"
          >
            Bekijk alles wat erin zit <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
