import clsx from "clsx";
import { categoryMeta } from "@/components/catalog/categories";
import { STOVE_ID, groupByCategory, packageLines, packageStats, pkg, ruleFor } from "@/components/catalog/lookup";
import { CoWarning } from "@/components/safety/CoWarning";
import { eyebrow } from "@/components/ui/styles";
import { AddPackageButton } from "./AddPackageButton";
import { FoodWaterNote } from "./FoodWaterNote";
import { PriceTag } from "./PriceTag";

function BuyBox({ className }: { className?: string }) {
  return (
    <div className={clsx("rounded-2xl border-2 border-ink bg-surface p-5 sm:p-6", className)}>
      <p className="text-[15px] font-bold">Eén pakket voor je hele huishouden</p>
      <PriceTag className="mt-3 border-t-2 border-dashed border-line pt-4" />
      <AddPackageButton className="mt-4" />
    </div>
  );
}

export function PackageView() {
  const lines = packageLines();
  const groups = groupByCategory(lines);
  const stats = packageStats();
  const hasStove = !!ruleFor(STOVE_ID);
  const hasCassettes = !!ruleFor("gascassettes-3");

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.25fr_0.75fr] lg:items-start lg:px-8">
          <div>
            <p className={eyebrow}>Eén pakket · comfort en gezelligheid bij stroom- en gasuitval</p>
            <h1 className="mt-3 font-display text-[2.6rem] font-extrabold leading-[0.98] sm:text-6xl">{pkg.name}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/80 sm:text-xl">{pkg.subtitle}</p>
            <p className="mt-4 hidden max-w-xl text-[16px] leading-relaxed text-ink/80 sm:block">
              Eén pakket met één prijs, voor je hele huishouden. Bij de kassa kies je eventueel extra&apos;s, zoals water,
              eten of een CO-melder.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2 font-mono text-[13px]">
              {hasCassettes && <li className="rounded-full bg-sage px-3 py-1.5">3 butaan-gascassettes inbegrepen</li>}
              <li className="rounded-full bg-sage px-3 py-1.5">
                {stats.pieces} spullen, {stats.kinds} soorten
              </li>
              {stats.minShelfLifeYears ? (
                <li className="rounded-full bg-sage px-3 py-1.5">minstens {stats.minShelfLifeYears} jaar houdbaar</li>
              ) : null}
            </ul>
          </div>
          <BuyBox className="lg:sticky lg:top-24" />
        </div>
      </section>

      <section aria-labelledby="inhoud-titel" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="inhoud-titel" className="font-display text-3xl font-extrabold sm:text-4xl">
          Dit zit erin
        </h2>
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
          Per onderwerp, met bij elk item waarom het erin zit. Geen opvulling.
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
                  {list.map(({ product, quantity }) => (
                    <li key={product.id} id={`item-${product.id}`} className="scroll-mt-24 p-5 target:bg-lamp-soft">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <p className="text-lg font-bold leading-snug">
                          <span className="mr-2 font-mono text-sm font-normal text-ink">
                            {quantity}×
                          </span>
                          {product.name}
                        </p>
                      </div>
                      <p className="mt-1 text-[15px] text-muted">{product.description}</p>
                      <p className="mt-3 border-l-4 border-lamp pl-3 text-[16px] leading-relaxed">
                        <span className="font-bold">Waarom het erin zit: </span>
                        {product.why}
                      </p>
                      {product.id === STOVE_ID && (
                        <p className="mt-3 text-[15px] font-bold text-co">
                          3 butaan-gascassettes inbegrepen. Alleen buiten of bij een open raam gebruiken (koolmonoxide).
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {hasStove && <CoWarning className="mt-14" />}

        <FoodWaterNote className="mt-8" />

        <div className="mt-14 grid gap-6 md:grid-cols-[1fr_minmax(0,380px)] md:items-start">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Alles in één keer in huis</h2>
            <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-ink/80">
              In je winkelwagen kun je nog losse extra&apos;s toevoegen, zoals water, eten of een CO-melder, tegen de
              gewone losse prijs.
            </p>
          </div>
          <BuyBox />
        </div>
      </section>
    </>
  );
}
