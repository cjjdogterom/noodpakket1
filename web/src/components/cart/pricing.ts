import { findPlan, findProduct, personsLabel, pkg, priceFor, shortName } from "@/components/catalog/lookup";
import type { CartLine } from "@/hooks/useCart";
import type { Cents } from "@/lib/types";

export interface PricedExtra {
  productId: string;
  name: string;
  quantity: number;
  unitCents: Cents;
  totalCents: Cents;
}

export interface PricedLine {
  line: CartLine;
  title: string;
  detail?: string;
  /** Prijs van het pakket zelf, of van het abonnement per termijn. */
  baseCents: Cents;
  extras: PricedExtra[];
  /** Totaal van deze regel (pakket + extra's); voor een abonnement de eerste termijn. */
  totalCents: Cents;
  recurringLabel?: string;
  href?: string;
}

/** Indicatie voor de klant. De server rekent bij het afrekenen zelf de echte prijs uit. */
export function priceLine(line: CartLine): PricedLine | null {
  if (line.type === "package") {
    const baseCents = priceFor(line.persons);
    const extras = line.extraItems.flatMap((e) => {
      const p = findProduct(e.productId);
      return p
        ? [{ productId: p.id, name: shortName(p), quantity: e.quantity, unitCents: p.priceCents, totalCents: p.priceCents * e.quantity }]
        : [];
    });
    return {
      line,
      title: pkg.name,
      detail: `Voor ${personsLabel(line.persons)}`,
      baseCents,
      extras,
      totalCents: baseCents + extras.reduce((s, e) => s + e.totalCents, 0),
      href: `/pakket?personen=${line.persons}`,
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
