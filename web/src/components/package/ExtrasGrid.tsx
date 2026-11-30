import { formatEuro, shortName, upsellOffers } from "@/components/catalog/lookup";
import { ProductImage } from "@/components/product/ProductImage";

/** De extra's als tegels met beeld, naam, korte uitleg en prijs (pakketpagina). */
export function ExtrasGrid() {
  const offers = upsellOffers();
  if (offers.length === 0) return null;
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {offers.map(({ product, pitch }) => (
        <li key={product.id}>
          <ProductImage productId={product.id} sizes="(min-width: 1024px) 280px, (min-width: 640px) 30vw, 45vw" />
          <div className="mt-3 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <p className="min-w-0 hyphens-auto break-words font-medium leading-snug">{shortName(product)}</p>
            <p className="tabular shrink-0 text-muted">{formatEuro(product.priceCents)}</p>
          </div>
          {pitch && pitch !== product.name && <p className="mt-1 text-sm leading-relaxed text-ink/65">{pitch}</p>}
        </li>
      ))}
    </ul>
  );
}
