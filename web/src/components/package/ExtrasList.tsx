import { formatEuro, shortName, upsellOffers } from "@/components/catalog/lookup";
import { ProductImage } from "@/components/product/ProductImage";

/**
 * Compact blok met de extra's die bij de kassa worden aangeboden (home).
 * Mobiel: horizontaal vegen. Vanaf sm: een lijst in twee of drie kolommen.
 */
export function ExtrasList() {
  const offers = upsellOffers();
  if (offers.length === 0) return null;
  return (
    <ul className="no-scrollbar -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
      {offers.map(({ product }) => (
        <li key={product.id} className="flex w-36 shrink-0 snap-start flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
          <ProductImage productId={product.id} className="w-full rounded-[16px] sm:w-16 sm:rounded-[14px]" inset="p-[8%] sm:p-1" sizes="(min-width: 640px) 64px, 144px" />
          <span className="min-w-0 text-[15px] leading-snug sm:flex-1">{shortName(product)}</span>
          <span className="tabular shrink-0 text-[15px] text-muted">{formatEuro(product.priceCents)}</span>
        </li>
      ))}
    </ul>
  );
}
