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

// ---------------------------------------------------------------------------
// Niveaus (Basis ⊂ Lite ⊂ Pro ⊂ Max). Volgorde = volgorde in de catalogus.
// ---------------------------------------------------------------------------

/** Productnaam zonder toelichting tussen haakjes, voor compacte lijsten. */
export function shortName(product: Product): string {
  return product.name.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

export function levelIndex(slug: BundleSlug): number {
  return bundles.findIndex((b) => b.slug === slug);
}

export function previousBundle(bundle: Bundle): Bundle | undefined {
  const i = levelIndex(bundle.slug);
  return i > 0 ? bundles[i - 1] : undefined;
}

export function nextBundle(bundle: Bundle): Bundle | undefined {
  const i = levelIndex(bundle.slug);
  return i >= 0 && i < bundles.length - 1 ? bundles[i + 1] : undefined;
}

export function quantityIn(bundle: Bundle, productId: string): number {
  return bundle.items.find((i) => i.productId === productId)?.quantity ?? 0;
}

export interface LevelDiffItem {
  product: Product;
  /** Aantal in het vorige niveau (0 = nieuw). */
  from: number;
  /** Aantal in dit niveau. */
  to: number;
}

/** Wat een niveau méér heeft dan het vorige: nieuwe producten en grotere aantallen (in catalogusvolgorde). */
export function levelDiff(previous: Bundle, bundle: Bundle): LevelDiffItem[] {
  return bundleItems(bundle)
    .map(({ product, quantity }) => ({ product, from: quantityIn(previous, product.id), to: quantity }))
    .filter((d) => d.to > d.from)
    .sort((a, b) => categoryOrder(a.product.category) - categoryOrder(b.product.category));
}

/** Het laagste niveau boven `bundle` waarin een product (meer stuks dan nu) zit. */
export function firstHigherLevelWith(bundle: Bundle, productId: string): { bundle: Bundle; quantity: number } | undefined {
  const own = quantityIn(bundle, productId);
  for (const b of bundles.slice(levelIndex(bundle.slug) + 1)) {
    const q = quantityIn(b, productId);
    if (q > own) return { bundle: b, quantity: q };
  }
  return undefined;
}

/** Het laagste niveau waarin een product zit. */
export function firstLevelWith(productId: string): Bundle | undefined {
  return bundles.find((b) => quantityIn(b, productId) > 0);
}

/** Namen van de niveaus met een gasstel, bijv. "Lite, Pro en Max". */
export function stoveLevelNames(): string {
  const names = bundles.filter(hasCookingStove).map((b) => b.name);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} en ${names.at(-1)}` : (names[0] ?? "");
}
