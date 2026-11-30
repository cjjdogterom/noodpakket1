import { packageLines, shortName } from "@/components/catalog/lookup";
import { ProductImage } from "@/components/product/ProductImage";

/** Raster "Wat zit erin": beeld met aantal en naam. */
export function ContentsGrid() {
  const lines = packageLines();
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
      {lines.map(({ product, quantity }) => (
        <li key={product.id}>
          <ProductImage productId={product.id} sizes="(min-width: 1024px) 280px, (min-width: 640px) 30vw, 45vw" />
          <p className="mt-3 flex gap-2 text-[15px] leading-snug sm:text-base">
            <span className="tabular shrink-0 text-muted">{quantity}×</span>
            <span className="min-w-0 hyphens-auto break-words font-medium">{shortName(product)}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
