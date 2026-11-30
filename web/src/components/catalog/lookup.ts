import { addOns, bundles, products, subscriptionPlans } from "@/data/catalog";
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
