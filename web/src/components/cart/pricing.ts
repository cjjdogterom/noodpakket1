import { findAddOn, findBundle, findPlan, findProduct } from "@/components/catalog/lookup";
import { configuredBundlePrice } from "@/components/configurator/price";
import type { CartLine } from "@/hooks/useCart";
import type { Cents } from "@/lib/types";

export interface PricedLine {
  line: CartLine;
  title: string;
  detail?: string;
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
    const price = configuredBundlePrice(bundle, line.excludeProductIds);
    const names = price.excludedIds.map((id) => findProduct(id)?.name).filter(Boolean);
    return {
      line,
      title: bundle.name,
      detail: names.length > 0 ? `Zonder: ${names.join(", ")}` : "Compleet pakket",
      unitCents: price.priceCents,
      totalCents: price.priceCents * line.quantity,
      href: `/pakketten/${bundle.slug}`,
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
