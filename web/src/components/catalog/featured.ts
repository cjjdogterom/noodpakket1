import { bundles } from "@/data/catalog";
import type { Bundle } from "@/lib/types";

/** Het uitgelichte niveau (highlight in de catalogus), anders het eerste. */
export function featuredBundle(): Bundle {
  return bundles.find((b) => b.highlight) ?? bundles[0];
}
