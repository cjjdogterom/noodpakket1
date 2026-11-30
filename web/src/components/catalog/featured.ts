import { bundles } from "@/data/catalog";
import type { Bundle, BundleSlug } from "@/lib/types";

/** De twee pakketten die we het meest prominent tonen (volgorde = volgorde op de site). */
export const FEATURED_SLUGS: BundleSlug[] = ["gezin-72", "zonder-stroom-gas"];

export function featuredBundles(): { featured: Bundle[]; others: Bundle[] } {
  const featured = FEATURED_SLUGS.flatMap((s) => bundles.filter((b) => b.slug === s));
  const others = bundles.filter((b) => !FEATURED_SLUGS.includes(b.slug));
  return { featured, others };
}
