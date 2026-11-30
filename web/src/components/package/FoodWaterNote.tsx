import clsx from "clsx";
import { Droplets, Wheat } from "lucide-react";
import { findUpsell, formatEuro, lcFirst, ruleFor, shortName } from "@/components/catalog/lookup";

const FOOD_WATER_EXTRAS = ["water-pakje-500", "noodrantsoen-3600", "maaltijd-gevriesdroogd"];

/** Waarom eten en water niet in het pakket zitten, met een korte tip en de extra's bij de kassa. */
export function FoodWaterNote({ className, headingLevel = "h2" }: { className?: string; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const hasJerrycan = !!ruleFor("jerrycan-10l");
  const extras = FOOD_WATER_EXTRAS.flatMap((id) => {
    const offer = findUpsell(id);
    return offer ? [offer.product] : [];
  });

  return (
    <div className={clsx("rounded-2xl border-2 border-line bg-surface p-6 sm:p-8", className)}>
      <Heading className="font-display text-2xl font-extrabold">Eten en water zitten er bewust niet in</Heading>
      <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
        Water en houdbaar eten koop je goedkoper zelf in de supermarkt, en vaak heb je al genoeg in huis. Wij betalen
        daar dus niet aan mee. Liever kant-en-klaar? Dan voeg je het bij de kassa toe.
      </p>
      <ul className="mt-5 grid gap-5 md:grid-cols-2">
        <li className="flex gap-3">
          <Droplets className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
          <p className="text-[16px] leading-relaxed">
            <strong>Water.</strong> Reken op 3 liter per persoon per dag.
            {hasJerrycan
              ? " De opvouwbare jerrycan zit in het pakket: vul hem met kraanwater zodra een storing dreigt."
              : " Vul flessen en pannen met kraanwater zodra een storing dreigt."}
          </p>
        </li>
        <li className="flex gap-3">
          <Wheat className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
          <p className="text-[16px] leading-relaxed">
            <strong>Eten.</strong> Houdbaar eten uit je voorraadkast, voor 3 dagen: blikken, crackers, noten, pasta. Op
            het gasstel maak je er gewoon een warme maaltijd van.
          </p>
        </li>
      </ul>
      {extras.length > 0 && (
        <p className="mt-5 border-t border-dashed border-line pt-4 text-[15px] leading-relaxed text-muted">
          Bij de kassa:{" "}
          {extras.map((p, i) => (
            <span key={p.id}>
              {i > 0 && (i === extras.length - 1 ? " en " : ", ")}
              {lcFirst(shortName(p))} ({formatEuro(p.priceCents)})
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}
