"use client";

import Image from "next/image";
import clsx from "clsx";
import { categoryMeta } from "@/components/catalog/categories";
import { findProduct } from "@/components/catalog/lookup";
import { useVisuals } from "./VisualsProvider";

/**
 * Productbeeld: vierkant, object-contain, op een licht getinte tegel.
 * Het pad komt uit de beeldenlijst (zie visuals.ts): eerst <id>.png, dan <id>.svg.
 * Is er geen beeld, dan een rustige tegel met het categorie-icoon.
 * `alt` is standaard leeg: meestal staat de productnaam er direct naast.
 */
export function ProductImage({
  productId,
  alt = "",
  sizes = "(min-width: 1024px) 280px, 45vw",
  priority = false,
  className,
  inset = "p-[6%]",
}: {
  productId: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Witruimte rond het beeld in de tegel. */
  inset?: string;
}) {
  const src = useVisuals().items[productId];
  const product = findProduct(productId);
  const Icon = product ? categoryMeta[product.category]?.icon : undefined;

  return (
    <div className={clsx("relative aspect-square shrink-0 overflow-hidden rounded-[20px] bg-tile", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={clsx("object-contain", inset, !src.endsWith(".svg") && "mix-blend-multiply")} />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-muted" role={alt ? "img" : undefined} aria-label={alt || undefined}>
          {Icon ? <Icon className="size-1/4 stroke-[1.25]" aria-hidden="true" /> : null}
        </div>
      )}
    </div>
  );
}

/** Het complete pakket als één beeld, in een tegel van 4:3 (of vierkant als kleine duim). */
export function PackageImage({
  priority = false,
  className,
  sizes = "(min-width: 1024px) 720px, 100vw",
  alt = "Alle onderdelen van het noodpakket bij elkaar",
  thumb = false,
}: {
  priority?: boolean;
  className?: string;
  sizes?: string;
  alt?: string;
  /** Kleine vierkante versie, bijvoorbeeld in de winkelwagen. */
  thumb?: boolean;
}) {
  const src = useVisuals().hero;
  return (
    <div
      className={clsx(
        "relative shrink-0 overflow-hidden bg-tile",
        thumb ? "aspect-square rounded-[16px]" : "aspect-[4/3] rounded-[28px]",
        className,
      )}
    >
      {src && <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={clsx("object-contain", thumb ? "p-1" : "p-[3%]")} />}
    </div>
  );
}
