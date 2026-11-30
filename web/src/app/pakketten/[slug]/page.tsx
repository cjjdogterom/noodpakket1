import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { ArrowLeft, ArrowRight, Banknote, Droplets, Flame, Pill, SlidersHorizontal, Users } from "lucide-react";
import { addOns, bundles } from "@/data/catalog";
import { site } from "@/config/site";
import { categoryMeta } from "@/components/catalog/categories";
import { BundleAtAGlance } from "@/components/catalog/BundleAtAGlance";
import { levelTheme } from "@/components/catalog/levels";
import {
  bundleItems,
  findBundle,
  formatEuro,
  hasCookingStove,
  levelDiff,
  levelIndex,
  nextBundle,
  previousBundle,
  quantityIn,
  shortName,
  waterLiters,
} from "@/components/catalog/lookup";
import { PERSONS_IN_BUNDLE, configuratorHref } from "@/components/configurator/url";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { CoWarning } from "@/components/safety/CoWarning";
import { JsonLd } from "@/components/ui/JsonLd";
import { buttonClass, container, eyebrow } from "@/components/ui/styles";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return bundles.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const bundle = findBundle(slug);
  if (!bundle) return {};
  return {
    title: `${bundle.name} noodpakket (${bundle.persons})`,
    description: `${levelTheme[bundle.slug].theme}: ${bundle.subtitle} Per item uitgelegd waarom het erin zit. ${formatEuro(bundle.priceCents)} incl. btw, of pas het zelf aan.`,
  };
}

export default async function BundlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const bundle = findBundle(slug);
  if (!bundle) notFound();

  const items = bundleItems(bundle);
  const grouped = Object.entries(
    items.reduce<Record<string, typeof items>>((acc, item) => {
      (acc[item.product.category] ??= []).push(item);
      return acc;
    }, {}),
  ).sort(([a], [b]) => categoryMeta[a as keyof typeof categoryMeta].order - categoryMeta[b as keyof typeof categoryMeta].order);

  const stove = hasCookingStove(bundle);
  const liters = waterLiters(bundle);
  const jerrycans = quantityIn(bundle, "jerrycan-10l");
  const prev = previousBundle(bundle);
  const next = nextBundle(bundle);
  const diff = prev ? levelDiff(prev, bundle) : [];
  const nextDiff = next ? levelDiff(bundle, next) : [];
  const nextNew = nextDiff.filter((d) => d.from === 0);
  const nextMore = nextDiff.filter((d) => d.from > 0);
  const theme = levelTheme[bundle.slug];
  const personAddOn = addOns.find((a) => a.id === "extra-persoon");
  const customizeHref = configuratorHref({ slug: bundle.slug });

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: `${bundle.name} noodpakket`,
          description: bundle.subtitle,
          brand: { "@type": "Brand", name: site.name },
          sku: bundle.slug,
          url: `${site.url}/pakketten/${bundle.slug}`,
          offers: {
            "@type": "Offer",
            price: (bundle.priceCents / 100).toFixed(2),
            priceCurrency: site.currency,
            availability: "https://schema.org/InStock",
            url: `${site.url}/pakketten/${bundle.slug}`,
          },
        }}
      />

      <section className="border-b border-line">
        <div className={clsx(container, "py-10 sm:py-14")}>
          <Link href="/pakketten" className="inline-flex items-center gap-1.5 text-[15px] font-bold text-pine hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" /> Alle pakketten
          </Link>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <div>
              <p className={eyebrow}>
                Niveau {levelIndex(bundle.slug) + 1} van {bundles.length} · {theme.theme} · {bundle.persons}
              </p>
              <h1 className="mt-3 font-display text-5xl font-extrabold leading-[0.98] sm:text-6xl">{bundle.name}</h1>
              <p className="mt-5 max-w-xl text-xl leading-relaxed text-ink/80">{bundle.subtitle}</p>
              <ul className="mt-6 flex flex-wrap gap-2 font-mono text-[13px]">
                <li className="rounded-full bg-sage px-3 py-1.5">{items.length} soorten items</li>
                {liters > 0 && <li className="rounded-full bg-sage px-3 py-1.5">{liters.toLocaleString("nl-NL")} L drinkwater</li>}
                {stove && <li className="rounded-full bg-co-soft px-3 py-1.5 text-co">met gasstel: lees de CO-waarschuwing</li>}
              </ul>
            </div>
            <div className="rounded-2xl border-2 border-line bg-surface p-6">
              <p className="text-[15px] text-muted">Compleet pakket</p>
              <p className="font-display text-4xl font-extrabold">{formatEuro(bundle.priceCents)}</p>
              <p className="mt-1 text-sm text-muted">incl. btw</p>
              <AddToCartButton line={{ type: "bundle", slug: bundle.slug }} className="mt-5" />
              <Link href={customizeHref} className={buttonClass("secondary", "w-full")}>
                <SlidersHorizontal className="size-4" aria-hidden="true" /> Zelf aanpassen
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Vink weg wat je al hebt, voeg spullen toe of kies het aantal personen.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="overzicht-titel" className={clsx(container, "pt-12")}>
        <h2 id="overzicht-titel" className="font-display text-3xl font-extrabold">
          In één oogopslag
        </h2>
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
          Alles wat in {bundle.name} zit, per onderwerp. Klik op een item voor de uitleg.
        </p>
        <div className="mt-6">
          <BundleAtAGlance bundle={bundle} />
        </div>
      </section>

      {prev && diff.length > 0 && (
        <section aria-labelledby="extra-titel" className={clsx(container, "pt-14")}>
          <h2 id="extra-titel" className="font-display text-3xl font-extrabold">
            Wat je extra krijgt ten opzichte van {prev.name}
          </h2>
          <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
            {bundle.name} bevat alles uit {prev.name}, plus dit. {theme.question}
          </p>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {diff.map(({ product, from, to }) => (
              <li key={product.id} className="rounded-2xl border-2 border-line bg-surface p-4">
                <p className="flex items-baseline gap-2 font-bold leading-snug">
                  <span className="shrink-0 rounded-full bg-lamp-soft px-2 py-0.5 font-mono text-[13px] font-semibold">
                    {from > 0 ? `${from} → ${to}×` : `+${to}×`}
                  </span>
                  <a href={`#item-${product.id}`} className="hover:text-pine hover:underline">
                    {product.name}
                  </a>
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{product.why}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {stove && (
        <div className={clsx(container, "pt-10")}>
          <CoWarning />
        </div>
      )}

      <section aria-labelledby="inhoud-titel" className={clsx(container, "py-14")}>
        <h2 id="inhoud-titel" className="font-display text-3xl font-extrabold">
          Per item: wat het is en waarom
        </h2>
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
          Geen opvulling: bij elk item staat waarvoor het is. Prijzen zijn de losse prijs per regel.
        </p>

        <div className="mt-10 space-y-12">
          {grouped.map(([category, list]) => {
            const meta = categoryMeta[category as keyof typeof categoryMeta];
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
                    <li key={product.id} id={`item-${product.id}`} className="grid scroll-mt-24 gap-2 p-5 sm:grid-cols-[1fr_auto] sm:gap-6 target:bg-lamp-soft">
                      <div>
                        <p className="text-lg font-bold leading-snug">
                          <span className="mr-2 font-mono text-sm font-normal text-muted">{quantity}×</span>
                          {product.name}
                        </p>
                        <p className="mt-1 text-[15px] text-muted">{product.description}</p>
                        <p className="mt-3 border-l-4 border-lamp pl-3 text-[16px] leading-relaxed">
                          <span className="font-bold">Waarom het erin zit: </span>
                          {product.why}
                        </p>
                      </div>
                      <p className="font-mono text-[13px] text-muted sm:text-right">
                        {product.priceCents === 0 ? "inbegrepen" : formatEuro(product.priceCents * quantity)}
                        {!product.optionalInConfigurator && <span className="block">zit er altijd in</span>}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="zelf-titel" className={clsx(container, "pb-6")}>
        <div className="rounded-2xl bg-sage p-6 sm:p-8">
          <h2 id="zelf-titel" className="font-display text-2xl font-extrabold">
            Dit moet je zelf nog toevoegen
          </h2>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2">
            {liters > 0 && (
              <li className="flex gap-3">
                <Droplets className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
                <p className="text-[16px] leading-relaxed">
                  <strong>Water tappen:</strong> in dit pakket zit {liters.toLocaleString("nl-NL")} liter houdbaar water
                  {jerrycans > 0 && (
                    <>
                      {" "}
                      en {jerrycans === 1 ? "een opvouwbare jerrycan" : `${jerrycans} opvouwbare jerrycans`} van 10 liter
                    </>
                  )}
                  . Het advies is 3 liter per persoon per dag, dus 9 liter per persoon voor drie dagen. Dreigt er een
                  storing? Vul dan de jerrycan met kraanwater: dat is gratis en het meeste water heb je zo binnen.
                  Zuiveringstabletten zitten erbij voor als het water langer moet staan.
                </p>
              </li>
            )}
            {stove && (
              <li className="flex gap-3">
                <Flame className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
                <p className="text-[16px] leading-relaxed">
                  <strong>Gascassettes:</strong> het gasstel wordt zonder gascassettes geleverd, vanwege de verzendregels
                  voor gevaarlijke stoffen. Butaan-gascassettes koop je bij de supermarkt of de bouwmarkt.
                </p>
              </li>
            )}
            {personAddOn && (
              <li className="flex gap-3">
                <Users className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
                <p className="text-[16px] leading-relaxed">
                  <strong>Meer dan {PERSONS_IN_BUNDLE} personen:</strong> dit pakket is voor {PERSONS_IN_BUNDLE} personen. Voeg per extra persoon
                  &lsquo;{personAddOn.name}&rsquo; toe ({formatEuro(personAddOn.priceCents)}):{" "}
                  {personAddOn.description.charAt(0).toLowerCase() + personAddOn.description.slice(1)}
                </p>
              </li>
            )}
            <li className="flex gap-3">
              <Banknote className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
              <p className="text-[16px] leading-relaxed">
                <strong>Contant geld:</strong> het advies is €70 per volwassene en €30 per kind. Er zit een geldenvelop in de
                documentenmap.
              </p>
            </li>
            <li className="flex gap-3">
              <Pill className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
              <p className="text-[16px] leading-relaxed">
                <strong>Eigen medicijnen</strong> voor minstens 3 dagen, plus een kopie van je recepten of medicijnpaspoort.
              </p>
            </li>
          </ul>
        </div>

        {next && (
          <div className="mt-10 grid gap-6 rounded-2xl border-2 border-ink bg-surface p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                Volgende niveau · {levelTheme[next.slug].theme}
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold">
                {next.name}: alles uit {bundle.name}, plus {nextDiff.length} {nextDiff.length === 1 ? "aanvulling" : "aanvullingen"}
              </h2>
              <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">{levelTheme[next.slug].question}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/80">
                <span className="font-bold">Nieuw:</span>{" "}
                {nextNew
                  .slice(0, 5)
                  .map((d) => shortName(d.product))
                  .join(", ")}
                {nextNew.length > 5 ? " en meer" : ""}
                {nextMore.length > 0 ? `, plus meer ${nextMore.map((d) => shortName(d.product)).slice(0, 3).join(", ")}` : ""}
                {nextMore.length > 3 ? " en andere" : ""}.
              </p>
            </div>
            <div className="md:text-right">
              <p className="font-display text-3xl font-extrabold">{formatEuro(next.priceCents)}</p>
              <Link href={`/pakketten/${next.slug}`} className={buttonClass("secondary", "mt-3")}>
                Bekijk {next.name} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href={customizeHref} className={buttonClass("primary")}>
            <SlidersHorizontal className="size-4" aria-hidden="true" /> {bundle.name} zelf aanpassen
          </Link>
          <Link href="/pakketten" className={buttonClass("secondary")}>
            Vergelijk alle niveaus
          </Link>
        </div>
      </section>
    </>
  );
}
