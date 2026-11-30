import { addOns, bundles, products, subscriptionPlans } from "@/data/catalog";
import { categoryMeta } from "./categories";
import type { AddOn, Bundle, BundleSlug, Cents, Product } from "@/lib/types";

const productMap = new Map<string, Product>(products.map((p) => [p.id, p]));

export function findProduct(id: string): Product | undefined {
  return productMap.get(id);
}

export function findBundle(slug: string): Bundle | undefined {
  return bundles.find((b) => b.slug === slug);
}

export function isBundleSlug(slug: string): slug is BundleSlug {
  return bundles.some((b) => b.slug === slug);
}

export function findAddOn(id: string): AddOn | undefined {
  return addOns.find((a) => a.id === id);
}

export type SubscriptionPlanId = (typeof subscriptionPlans)[number]["id"];

export function findPlan(id: string) {
  return subscriptionPlans.find((p) => p.id === id);
}

export interface DetailedItem {
  product: Product;
  quantity: number;
}

/** Items van een pakket met volledige productgegevens (onbekende ids worden overgeslagen). */
export function bundleItems(bundle: Bundle): DetailedItem[] {
  return bundle.items.flatMap((item) => {
    const product = productMap.get(item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
}

/** Som van de losse prijzen van alle items in het pakket. */
export function looseTotalCents(bundle: Bundle): Cents {
  return bundleItems(bundle).reduce((sum, { product, quantity }) => sum + product.priceCents * quantity, 0);
}

export function itemCount(bundle: Bundle): number {
  return bundle.items.length;
}

const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

export function formatEuro(cents: Cents): string {
  return euro.format(cents / 100);
}

/** Totaal aantal liters water in een pakket (pakjes van 0,5 L). */
export function waterLiters(bundle: Bundle): number {
  const item = bundle.items.find((i) => i.productId === "water-pakje-500");
  return item ? item.quantity * 0.5 : 0;
}

export function hasCookingStove(bundle: Bundle): boolean {
  return bundle.items.some((i) => i.productId === "kooktoestel-cartouche");
}

/** Producten gegroepeerd per categorie, in vaste volgorde (water, eten, licht, ...). */
export function groupByCategory<T extends { product: Product }>(items: T[]): Array<[Product["category"], T[]]> {
  const groups = new Map<Product["category"], T[]>();
  for (const item of items) groups.set(item.product.category, [...(groups.get(item.product.category) ?? []), item]);
  return [...groups.entries()].sort(([a], [b]) => categoryOrder(a) - categoryOrder(b));
}

export function categoryOrder(c: Product["category"]): number {
  return categoryMeta[c]?.order ?? 99;
}

/** Kerncijfers van een pakket voor het "in één oogopslag"-blok. */
export function bundleStats(bundle: Bundle) {
  const qty = (id: string) => bundle.items.find((i) => i.productId === id)?.quantity ?? 0;
  const rations = qty("noodrantsoen-3600");
  const items = bundleItems(bundle);
  const shelfLives = items.map((i) => i.product.shelfLifeMonths).filter((m): m is number => m !== null);
  return {
    liters: waterLiters(bundle),
    rations,
    kcal: rations * 2430,
    warmMeals: qty("maaltijd-gevriesdroogd"),
    pieces: items.reduce((sum, i) => sum + i.quantity, 0),
    kinds: items.length,
    minShelfLifeYears: shelfLives.length ? Math.floor(Math.min(...shelfLives) / 12) : null,
  };
}

/** In welke pakketten zit een product, en hoeveel. */
export function bundlesContaining(productId: string) {
  return bundles.flatMap((b) => {
    const item = b.items.find((i) => i.productId === productId);
    return item ? [{ bundle: b, quantity: item.quantity }] : [];
  });
}
