// Weergavehulpjes voor het ene noodpakket. Rekenen (inhoud en prijs) gebeurt altijd in
// src/lib/package.ts; hier alleen opzoeken, groeperen en teksten maken.
import { pkg, products, subscriptionPlans } from "@/data/catalog";
import { clampPersons, packageItems, packagePriceCents } from "@/lib/package";
import type { Cents, PackageItem, Product, Upsell } from "@/lib/types";
import { categoryMeta } from "./categories";

export { pkg };

const productMap = new Map<string, Product>(products.map((p) => [p.id, p]));

export function findProduct(id: string): Product | undefined {
  return productMap.get(id);
}

export type SubscriptionPlanId = (typeof subscriptionPlans)[number]["id"];

export function findPlan(id: string) {
  return subscriptionPlans.find((p) => p.id === id);
}

const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

export function formatEuro(cents: Cents): string {
  return euro.format(cents / 100);
}

/** Productnaam zonder toelichting tussen haakjes, voor compacte lijsten. */
export function shortName(product: Product): string {
  return product.name.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

export function categoryOrder(c: Product["category"]): number {
  return categoryMeta[c]?.order ?? 99;
}

/** Items gegroepeerd per categorie, in vaste volgorde (water, eten, licht, ...). */
export function groupByCategory<T extends { product: Product }>(items: T[]): Array<[Product["category"], T[]]> {
  const groups = new Map<Product["category"], T[]>();
  for (const item of items) groups.set(item.product.category, [...(groups.get(item.product.category) ?? []), item]);
  return [...groups.entries()].sort(([a], [b]) => categoryOrder(a) - categoryOrder(b));
}

// ---------------------------------------------------------------------------
// Het pakket
// ---------------------------------------------------------------------------

export const minPersons = pkg.minPersons;
export const maxPersons = pkg.maxPersons;
export const defaultPersons = pkg.defaultPersons;

/** Leest `?personen=` uit de URL; ongeldig of leeg = standaard. */
export function personsFromParam(value: string | string[] | undefined): number {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !/^\d{1,3}$/.test(v)) return pkg.defaultPersons;
  return clampPersons(pkg, Number(v));
}

export function priceFor(persons: number): Cents {
  return packagePriceCents(pkg, persons);
}

export function personsLabel(persons: number): string {
  return persons === 1 ? "1 persoon" : `${persons} personen`;
}

export interface PackageLine {
  product: Product;
  quantity: number;
  rule: PackageItem;
}

/** Inhoud voor een aantal personen, met productgegevens en de rekenregel per item. */
export function packageLines(persons: number): PackageLine[] {
  const rules = new Map(pkg.items.map((i) => [i.productId, i]));
  return packageItems(pkg, persons).flatMap(({ productId, quantity }) => {
    const product = productMap.get(productId);
    const rule = rules.get(productId);
    return product && rule ? [{ product, quantity, rule }] : [];
  });
}

/** De rekenregel van een product in het pakket, of undefined als het er niet in zit. */
export function ruleFor(productId: string): PackageItem | undefined {
  const rule = pkg.items.find((i) => i.productId === productId);
  return rule && (rule.perPerson > 0 || rule.perHousehold > 0) ? rule : undefined;
}

/** "6 per persoon", "1 per huishouden" of "1 per huishouden + 2 per persoon". */
export function ruleLabel(rule: Pick<PackageItem, "perPerson" | "perHousehold">): string {
  const parts: string[] = [];
  if (rule.perHousehold > 0) parts.push(`${rule.perHousehold} per huishouden`);
  if (rule.perPerson > 0) parts.push(`${rule.perPerson} per persoon`);
  return parts.join(" + ");
}

export interface UpsellOffer extends Upsell {
  product: Product;
}

/** De extra's die bij de kassa worden aangeboden, in de volgorde uit de admin. */
export function upsellOffers(): UpsellOffer[] {
  return pkg.upsells.flatMap((u) => {
    const product = productMap.get(u.productId);
    return product && product.priceCents > 0 ? [{ ...u, product }] : [];
  });
}

export function findUpsell(productId: string): UpsellOffer | undefined {
  return upsellOffers().find((u) => u.productId === productId);
}

export const STOVE_ID = "kooktoestel-cartouche";
export const CO_ALARM_ID = "co-melder";

/** Waar een product te vinden is: in het pakket, als extra bij de kassa, of niet. */
export function availability(productId: string): "pakket" | "extra" | null {
  if (ruleFor(productId)) return "pakket";
  if (findUpsell(productId)) return "extra";
  return null;
}

/** Liters per verpakking voor water dat in het pakket kan zitten (pakjes van 0,5 L). */
const LITERS_PER_UNIT: Record<string, number> = { "water-pakje-500": 0.5 };

/** Kerncijfers voor een aantal personen. */
export function packageStats(persons: number) {
  const lines = packageLines(persons);
  const liters = lines.reduce((sum, l) => sum + (LITERS_PER_UNIT[l.product.id] ?? 0) * l.quantity, 0);
  const shelfLives = lines.map((l) => l.product.shelfLifeMonths).filter((m): m is number => m !== null);
  return {
    liters,
    pieces: lines.reduce((sum, l) => sum + l.quantity, 0),
    kinds: lines.length,
    minShelfLifeYears: shelfLives.length ? Math.floor(Math.min(...shelfLives) / 12) : null,
  };
}

export function formatNumber(n: number): string {
  return n.toLocaleString("nl-NL");
}

/** "a, b en c" */
export function joinNl(parts: string[]): string {
  if (parts.length <= 1) return parts[0] ?? "";
  return `${parts.slice(0, -1).join(", ")} en ${parts.at(-1)}`;
}

/** Eerste letter klein voor gebruik midden in een zin ("Nooddeken" → "nooddeken", "LED-lamp" blijft). */
export function lcFirst(s: string): string {
  return /^\p{Lu}\p{Ll}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
}
