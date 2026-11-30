import { STOVE_ID, packageLines } from "@/components/catalog/lookup";
import { ProductImage } from "@/components/product/ProductImage";
import { StoveNote } from "@/components/safety/CoWarning";

/** Inhoud van het pakket met beeld, aantal, naam en korte omschrijving (pakketpagina). */
export function ContentsList() {
  const lines = packageLines();
  return (
    <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
      {lines.map(({ product, quantity }) => (
        <li key={product.id} className="flex items-start gap-5">
          <ProductImage productId={product.id} className="w-24 sm:w-28" sizes="112px" />
          <div className="min-w-0 pt-1">
            <p className="hyphens-auto break-words text-base font-medium leading-snug">
              <span className="tabular text-muted">{quantity}× </span>
              {product.name}
            </p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink/70">{product.description}</p>
            {product.id === STOVE_ID && <StoveNote className="mt-3" />}
          </div>
        </li>
      ))}
    </ul>
  );
}
