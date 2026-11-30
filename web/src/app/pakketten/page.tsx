import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, SlidersHorizontal, Users } from "lucide-react";
import { addOns, bundles, products } from "@/data/catalog";
import { LevelGrid } from "@/components/catalog/BundleCard";
import { categoryMeta } from "@/components/catalog/categories";
import { levelTheme } from "@/components/catalog/levels";
import { categoryOrder, formatEuro, previousBundle, quantityIn } from "@/components/catalog/lookup";
import type { Product } from "@/lib/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonClass, container } from "@/components/ui/styles";

const levelNames = bundles.map((b) => b.name);

export const metadata: Metadata = {
  title: "Noodpakketten vergelijken: Basis, Lite, Pro en Max",
  description: `Vier niveaus voor thuis zonder stroom en gas: ${levelNames.join(", ")}. Elk niveau bevat alles van het vorige. Vergelijk de inhoud per item of bouw je eigen pakket.`,
};

export default function PakkettenPage() {
  const used = products.filter((p) => bundles.some((b) => b.items.some((i) => i.productId === p.id)));
  const groups = [...new Set(used.map((p) => p.category))]
    .sort((a, b) => categoryOrder(a) - categoryOrder(b))
    .map((c) => [c, used.filter((p) => p.category === c)] as [Product["category"], Product[]]);
  const personAddOn = addOns.find((a) => a.id === "extra-persoon");
  const persons = bundles[0]?.persons;

  return (
    <div className={clsx(container, "py-14 sm:py-20")}>
      <SectionHeading
        as="h1"
        eyebrow="Pakketten"
        title="Vier niveaus, dezelfde spullen"
        intro={`Alle pakketten zijn voor thuis, als stroom, gas of kraanwater uitvallen en je binnen blijft. ${levelNames[0]} volgt het overheidsadvies; elk volgend niveau bevat alles van het vorige, plus meer.`}
      />

      <div className="mt-12">
        <LevelGrid bundles={bundles} headingLevel="h2" />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="flex gap-4 rounded-2xl bg-sage p-5">
          <Users className="mt-0.5 size-6 shrink-0 text-pine" aria-hidden="true" />
          <p className="text-[16px] leading-relaxed">
            <strong>Elk pakket is voor {persons}.</strong>{" "}
            {personAddOn
              ? `Met meer mensen in huis voeg je per extra persoon '${personAddOn.name}' toe (${formatEuro(personAddOn.priceCents)}).`
              : null}
          </p>
        </div>
        <div className="flex gap-4 rounded-2xl bg-lamp-soft p-5">
          <SlidersHorizontal className="mt-0.5 size-6 shrink-0 text-ink" aria-hidden="true" />
          <p className="text-[16px] leading-relaxed">
            <strong>Iets ertussenin?</strong> Start bij een niveau, vink weg wat je al hebt en voeg losse spullen toe.{" "}
            <Link href="/samenstellen" className="font-bold text-pine underline underline-offset-4">
              Bouw je eigen pakket
            </Link>
          </p>
        </div>
      </div>

      <section aria-labelledby="vergelijk-titel" className="mt-20">
        <h2 id="vergelijk-titel" className="font-display text-2xl font-extrabold sm:text-3xl">
          Wat zit waarin?
        </h2>
        <p className="mt-2 max-w-3xl text-[16px] text-ink/80">
          Aantallen per niveau, per onderwerp. <span className="rounded bg-lamp-soft px-1 font-semibold">Gemarkeerd</span>{" "}
          = nieuw of meer dan in het niveau ervoor. Een streepje betekent: zit er niet in. Uitleg per item vind je bij{" "}
          <Link href="/spullen" className="font-bold text-pine underline underline-offset-4">
            alle spullen
          </Link>
          .
        </p>
        <div className="mt-6 overflow-x-auto rounded-2xl border-2 border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <caption className="sr-only">Vergelijking van de inhoud van alle niveaus</caption>
            <thead>
              <tr className="border-b-2 border-ink">
                <th scope="col" className="px-5 py-3 align-bottom font-mono text-xs font-medium uppercase tracking-wider text-muted">
                  Item
                </th>
                {bundles.map((b) => (
                  <th
                    key={b.slug}
                    scope="col"
                    className={clsx("w-[15%] px-3 py-3 text-center align-bottom", b.highlight && "bg-sage/70")}
                  >
                    <span className="block font-mono text-[10px] font-normal uppercase tracking-[0.1em] text-muted">
                      {levelTheme[b.slug].theme}
                    </span>
                    <Link href={`/pakketten/${b.slug}`} className="font-display text-lg font-extrabold text-pine hover:underline">
                      {b.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map(([category, list]) => {
              const meta = categoryMeta[category];
              const Icon = meta.icon;
              return (
                <tbody key={category} className="divide-y divide-dashed divide-line">
                  <tr className="bg-sage/60">
                    <th colSpan={bundles.length + 1} scope="colgroup" className="px-5 py-2 text-left">
                      <span className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.14em] text-pine">
                        <Icon className="size-4" aria-hidden="true" /> {meta.label}
                      </span>
                    </th>
                  </tr>
                  {list.map((p) => (
                    <tr key={p.id}>
                      <th scope="row" className="px-5 py-2.5 font-normal">
                        <Link href={`/spullen#${p.id}`} className="hover:text-pine hover:underline">
                          {p.name}
                        </Link>
                      </th>
                      {bundles.map((b) => {
                        const q = quantityIn(b, p.id);
                        const prev = previousBundle(b);
                        const more = q > 0 && prev !== undefined && q > quantityIn(prev, p.id);
                        return (
                          <td key={b.slug} className={clsx("px-3 py-2.5 text-center font-mono text-[13px]", b.highlight && "bg-sage/30")}>
                            {q > 0 ? (
                              <span
                                className={clsx(
                                  "inline-flex min-w-9 justify-center rounded-full px-2 py-0.5 font-semibold",
                                  more ? "bg-lamp-soft text-ink ring-1 ring-lamp" : "bg-sage text-pine-deep",
                                )}
                              >
                                {q}×{more && <span className="sr-only"> (meer dan in {prev?.name})</span>}
                              </span>
                            ) : (
                              <span className="text-muted/60">
                                <span aria-hidden="true">–</span>
                                <span className="sr-only">niet inbegrepen</span>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              );
            })}
            <tfoot>
              <tr className="border-t-2 border-ink">
                <th scope="row" className="px-5 py-3 font-bold">
                  Pakketprijs
                  <span className="block text-sm font-normal text-muted">{persons}, incl. btw</span>
                </th>
                {bundles.map((b) => (
                  <td key={b.slug} className={clsx("px-3 py-3 text-center font-display text-lg font-extrabold", b.highlight && "bg-sage/70")}>
                    {formatEuro(b.priceCents)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
        <Link href="/samenstellen" className={buttonClass("primary", "mt-8")}>
          Bouw je eigen pakket <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
