import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { site } from "@/config/site";
import { STOVE_ID, formatEuro, personsFromParam, pkg, priceFor, shortName, upsellOffers } from "@/components/catalog/lookup";
import { PackageView } from "@/components/package/PackageView";
import { SelfTodo } from "@/components/package/SelfTodo";
import { JsonLd } from "@/components/ui/JsonLd";
import { container } from "@/components/ui/styles";

const minPrice = priceFor(pkg.minPersons);

export const metadata: Metadata = {
  title: `${pkg.name}: één noodpakket, voor jouw huishouden`,
  description: `${pkg.subtitle} Kies voor hoeveel personen (${pkg.minPersons}–${pkg.maxPersons}); inhoud en prijs rekenen mee. Vanaf ${formatEuro(minPrice)} incl. btw.`,
  alternates: { canonical: "/pakket" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PakketPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const persons = personsFromParam(sp.personen);
  const offers = upsellOffers();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: pkg.name,
          description: pkg.subtitle,
          brand: { "@type": "Brand", name: site.name },
          sku: "noodpakket",
          url: `${site.url}/pakket`,
          offers: {
            "@type": "AggregateOffer",
            lowPrice: (priceFor(pkg.minPersons) / 100).toFixed(2),
            highPrice: (priceFor(pkg.maxPersons) / 100).toFixed(2),
            offerCount: pkg.maxPersons - pkg.minPersons + 1,
            priceCurrency: site.currency,
            availability: "https://schema.org/InStock",
          },
        }}
      />

      <PackageView initialPersons={persons} />

      {offers.length > 0 && (
        <section aria-labelledby="extra-titel" className={clsx(container, "pb-14")}>
          <div className="rounded-2xl border-2 border-line bg-surface p-6 sm:p-8">
            <h2 id="extra-titel" className="font-display text-2xl font-extrabold">
              Losse extra&apos;s bij de kassa
            </h2>
            <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink/80">
              Niet nodig voor het 72-uursadvies, wel handig. In je winkelwagen voeg je ze toe tegen de gewone losse prijs.
            </p>
            <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {offers.map(({ product, pitch }) => (
                <li key={product.id} className="flex items-baseline gap-2 border-b border-dashed border-line pb-3">
                  <span className="min-w-0">
                    <span className="font-bold">{shortName(product)}</span>
                    <span className="block text-sm text-muted">{pitch}</span>
                    {product.id === STOVE_ID && (
                      <span className="mt-1 block text-sm font-bold text-co">
                        Zonder gascassettes. Alleen buiten of bij een open raam gebruiken (koolmonoxide).
                      </span>
                    )}
                  </span>
                  <span className="ml-auto shrink-0 font-mono text-[13px]">{formatEuro(product.priceCents)}</span>
                </li>
              ))}
            </ul>
            <Link href="/spullen" className="mt-5 inline-flex items-center gap-1.5 font-bold text-pine underline-offset-4 hover:underline">
              Alle spullen op een rij <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section className={clsx(container, "pb-6")}>
        <SelfTodo />
      </section>
    </>
  );
}
