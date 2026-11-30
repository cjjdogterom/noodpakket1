import type { Metadata } from "next";
import clsx from "clsx";
import { site } from "@/config/site";
import { formatEuro, packagePrice, pkg, shortName, upsellOffers } from "@/components/catalog/lookup";
import { PackageView } from "@/components/package/PackageView";
import { JsonLd } from "@/components/ui/JsonLd";
import { container } from "@/components/ui/styles";

const price = packagePrice();

export const metadata: Metadata = {
  title: "Noodpakket bij stroom- en gasuitval",
  description: `${pkg.subtitle} ${formatEuro(price)} incl. btw.`,
  alternates: { canonical: "/pakket" },
};

export default function PakketPage() {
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
            "@type": "Offer",
            price: (price / 100).toFixed(2),
            priceCurrency: site.currency,
            availability: "https://schema.org/InStock",
          },
        }}
      />

      <PackageView />

      {offers.length > 0 && (
        <section aria-labelledby="extra-titel" className={clsx(container, "pb-6")}>
          <h2 id="extra-titel" className="font-display text-2xl font-extrabold">
            Extra&apos;s bij de kassa
          </h2>
          <p className="mt-1 text-[16px] text-ink/80">Optioneel, in je winkelwagen toe te voegen.</p>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {offers.map(({ product }) => (
              <li key={product.id} className="flex items-baseline gap-3 border-b border-dashed border-line py-2.5">
                <span className="min-w-0">{shortName(product)}</span>
                <span className="ml-auto shrink-0 font-mono text-[13px]">{formatEuro(product.priceCents)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
