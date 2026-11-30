import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { ArrowLeft, ArrowRight, Banknote, Droplets, Flame, Pill } from "lucide-react";
import { bundles } from "@/data/catalog";
import { site } from "@/config/site";
import { categoryMeta } from "@/components/catalog/categories";
import { BundleAtAGlance } from "@/components/catalog/BundleAtAGlance";
import { bundleItems, findBundle, formatEuro, hasCookingStove, waterLiters } from "@/components/catalog/lookup";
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
    description: `${bundle.subtitle} Per item uitgelegd waarom het erin zit. ${formatEuro(bundle.priceCents)} incl. btw, of minder met 'Heb je al?'.`,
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
  const hasFilter = bundle.items.some((i) => i.productId === "waterfilter");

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
              <p className={eyebrow}>{bundle.persons}</p>
              <h1 className="mt-3 font-display text-5xl font-extrabold leading-[0.98] sm:text-6xl">{bundle.name}</h1>
              <p className="mt-5 max-w-xl text-xl leading-relaxed text-ink/80">{bundle.subtitle}</p>
              <ul className="mt-6 flex flex-wrap gap-2 font-mono text-[13px]">
                <li className="rounded-full bg-sage px-3 py-1.5">{items.length} soorten items</li>
                {liters > 0 && <li className="rounded-full bg-sage px-3 py-1.5">{liters.toLocaleString("nl-NL")} L drinkwater</li>}
                {stove && <li className="rounded-full bg-co-soft px-3 py-1.5 text-co">met gasbrander: lees de CO-waarschuwing</li>}
              </ul>
            </div>
            <div className="rounded-2xl border-2 border-line bg-surface p-6">
              <p className="text-[15px] text-muted">Compleet pakket</p>
              <p className="font-display text-4xl font-extrabold">{formatEuro(bundle.priceCents)}</p>
              <p className="mt-1 text-sm text-muted">incl. btw</p>
              <AddToCartButton line={{ type: "bundle", slug: bundle.slug }} className="mt-5" />
              <Link href={`/samenstellen?pakket=${bundle.slug}`} className={buttonClass("secondary", "w-full")}>
                Ik heb al een paar dingen
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Vink aan wat je al hebt en betaal alleen voor de rest.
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
                  <strong>Water aanvullen:</strong> in dit pakket zit {liters.toLocaleString("nl-NL")} liter houdbaar water,
                  plus {hasFilter ? "een waterfilter" : "zuiveringstabletten"} als back-up. Het advies is 3 liter per persoon
                  per dag, dus 9 liter per persoon voor drie dagen. De rest tap je gratis zelf: kraanwater in schone, goed
                  afsluitbare flessen. Ververs dat bij je halfjaarlijkse controle.
                </p>
              </li>
            )}
            {stove && (
              <li className="flex gap-3">
                <Flame className="mt-0.5 size-5 shrink-0 text-pine" aria-hidden="true" />
                <p className="text-[16px] leading-relaxed">
                  <strong>Gascartouche:</strong> de brander wordt zonder cartouche geleverd vanwege de verzendregels voor
                  gevaarlijke stoffen. Hij past op een standaard schroefcartouche van de bouwmarkt of outdoorwinkel.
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
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href={`/samenstellen?pakket=${bundle.slug}`} className={buttonClass("primary")}>
            Stel {bundle.name} samen <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/pakketten" className={buttonClass("secondary")}>
            Vergelijk met andere pakketten
          </Link>
        </div>
      </section>
    </>
  );
}
