import type { Metadata } from "next";
import clsx from "clsx";
import { site } from "@/config/site";
import { formatEuro, packagePrice, pkg, upsellOffers } from "@/components/catalog/lookup";
import { ExtrasGrid } from "@/components/package/ExtrasGrid";
import { PackageView } from "@/components/package/PackageView";
import { StickyBuyBar } from "@/components/package/StickyBuyBar";
import { getVisualManifest } from "@/components/product/visuals";
import { WithProductVisuals } from "@/components/product/WithProductVisuals";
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
  const hero = getVisualManifest().hero;
  const foodOrWaterExtra = offers.some((o) => o.product.category === "water" || o.product.category === "voedsel");

  return (
    <WithProductVisuals>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: pkg.name,
          description: pkg.subtitle,
          brand: { "@type": "Brand", name: site.name },
          sku: "noodpakket",
          url: `${site.url}/pakket`,
          ...(hero ? { image: `${site.url}${hero}` } : {}),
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
        <section aria-labelledby="extra-titel" className={clsx(container, "mt-24 sm:mt-32")}>
          <h2 id="extra-titel" className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Extra&apos;s bij de kassa
          </h2>
          <p className="mt-3 max-w-xl text-base text-muted">
            {foodOrWaterExtra ? "Eten, water en handige aanvullingen. " : ""}Optioneel: je voegt ze toe in je winkelwagen.
          </p>
          <div className="mt-10">
            <ExtrasGrid />
          </div>
        </section>
      )}

      <StickyBuyBar title={pkg.name} price={formatEuro(price)} />
    </WithProductVisuals>
  );
}
