import { findPlan, findProduct, packagePrice, pkg, removableLines, shortName } from "@/components/catalog/lookup";
import type { CartLine } from "@/hooks/useCart";
import type { Cents } from "@/lib/types";

export interface PricedExtra {
  productId: string;
  name: string;
  quantity: number;
  unitCents: Cents;
  totalCents: Cents;
}

export interface PricedRemoved {
  productId: string;
  name: string;
  creditCents: Cents;
}

export interface PricedLine {
  line: CartLine;
  title: string;
  detail?: string;
  /** Prijs van het pakket zelf, of van het abonnement per termijn. */
  baseCents: Cents;
  extras: PricedExtra[];
  /** Weggelaten onderdelen ("heb ik al") met hun korting; alleen bij het pakket. */
  removed: PricedRemoved[];
  /** Pakketprijs vóór het weglaten van onderdelen. */
  fullCents?: Cents;
  /** Totaal van deze regel (pakket + extra's); voor een abonnement de eerste termijn. */
  totalCents: Cents;
  recurringLabel?: string;
  href?: string;
}

/** Indicatie voor de klant. De server rekent bij het afrekenen zelf de echte prijs uit. */
export function priceLine(line: CartLine): PricedLine | null {
  if (line.type === "package") {
    const baseCents = packagePrice(line.removedItems);
    const credits = new Map(removableLines().map((r) => [r.product.id, r.creditCents]));
    const removed = line.removedItems.flatMap((id) => {
      const p = findProduct(id);
      return p ? [{ productId: id, name: shortName(p), creditCents: credits.get(id) ?? 0 }] : [];
    });
    const extras = line.extraItems.flatMap((e) => {
      const p = findProduct(e.productId);
      return p
        ? [{ productId: p.id, name: shortName(p), quantity: e.quantity, unitCents: p.priceCents, totalCents: p.priceCents * e.quantity }]
        : [];
    });
    return {
      line,
      title: pkg.name,
      baseCents,
      extras,
      removed,
      fullCents: packagePrice(),
      totalCents: baseCents + extras.reduce((s, e) => s + e.totalCents, 0),
      href: "/pakket",
    };
  }
  const plan = findPlan(line.plan);
  if (!plan) return null;
  return {
    line,
    title: plan.name,
    detail: "Wij houden de houdbaarheid bij en vervangen op tijd.",
    baseCents: plan.priceCents,
    extras: [],
    removed: [],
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
