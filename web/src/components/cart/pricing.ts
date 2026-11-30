import { findAddOn, findBundle, findPlan, findProduct, shortName } from "@/components/catalog/lookup";
import { customBundlePrice } from "@/components/configurator/price";
import { configuratorHref } from "@/components/configurator/url";
import type { CartLine } from "@/hooks/useCart";
import type { Cents } from "@/lib/types";

export interface PricedLine {
  line: CartLine;
  title: string;
  /** Korte samenvatting in één regel (afrekenen). */
  detail?: string;
  /** Uitgesplitst voor de winkelwagen: weggevinkt en zelf toegevoegd. */
  removed?: string[];
  added?: Array<{ name: string; quantity: number; cents: Cents }>;
  /** Prijs per stuk; voor een abonnement de prijs per termijn. */
  unitCents: Cents;
  /** Totaal van deze regel; voor een abonnement de eerste termijn. */
  totalCents: Cents;
  recurringLabel?: string;
  href?: string;
}

export function priceLine(line: CartLine): PricedLine | null {
  if (line.type === "bundle") {
    const bundle = findBundle(line.slug);
    if (!bundle) return null;
    const price = customBundlePrice(bundle, line.excludeProductIds, line.extraItems);
    const removed = price.excludedIds.flatMap((id) => {
      const p = findProduct(id);
      return p ? [shortName(p)] : [];
    });
    const added = price.extraItems.flatMap((e) => {
      const p = findProduct(e.productId);
      return p ? [{ name: shortName(p), quantity: e.quantity, cents: p.priceCents * e.quantity }] : [];
    });
    const custom = removed.length > 0 || added.length > 0;
    const parts = [
      removed.length ? `Zonder: ${removed.join(", ")}` : "",
      added.length ? `Extra: ${added.map((a) => `${a.quantity}× ${a.name}`).join(", ")}` : "",
    ].filter(Boolean);
    return {
      line,
      title: custom ? `Pakket ${bundle.name}, op maat` : `Pakket ${bundle.name}`,
      detail: parts.length ? parts.join(" · ") : `Compleet · ${bundle.persons}`,
      removed,
      added,
      unitCents: price.unitCents,
      totalCents: price.unitCents * line.quantity,
      href: custom
        ? configuratorHref({ slug: bundle.slug, excluded: price.excludedIds, extras: price.extraItems })
        : `/pakketten/${bundle.slug}`,
    };
  }
  if (line.type === "addon") {
    const addOn = findAddOn(line.id);
    if (!addOn) return null;
    return {
      line,
      title: addOn.name,
      detail: addOn.description,
      unitCents: addOn.priceCents,
      totalCents: addOn.priceCents * line.quantity,
    };
  }
  const plan = findPlan(line.plan);
  if (!plan) return null;
  return {
    line,
    title: plan.name,
    detail: "Wij houden de houdbaarheid bij en vervangen op tijd.",
    unitCents: plan.priceCents,
    // De server rekent de eerste termijn mee in het totaal bij het afrekenen.
    totalCents: plan.priceCents,
    recurringLabel: plan.id === "altijd-vers-jaar" ? "per jaar" : "per maand",
    href: "/abonnement",
  };
}

export function priceCart(lines: CartLine[]) {
  const priced = lines.map(priceLine).filter((l): l is PricedLine => l !== null);
  const oneTimeCents = priced.reduce((sum, l) => sum + l.totalCents, 0);
  return { priced, oneTimeCents };
}
