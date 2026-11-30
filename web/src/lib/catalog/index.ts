// Server-side toegang tot de catalogus. Prijzen komen bewust uit src/data/catalog.ts:
// dat is ook wat de frontend toont, dus getoonde prijs = afgerekende prijs.
// (De Supabase-tabellen worden hieruit geseed voor voorraad en admin.)
import { addOns, bundles, products, subscriptionPlans } from "@/data/catalog";
import type { AddOn, Bundle, Product } from "@/lib/types";

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceCents: number;
  /** Mollie-intervalnotatie, bijv. "1 month" of "12 months". */
  interval: string;
}

export interface ProductComponent {
  productId: string;
  quantity: number;
}

/**
 * Welke voorraadproducten een add-on verbruikt. Add-ons zonder entry worden
 * (nog) niet via de eigen voorraad beheerd, bijv. omdat ze dropship zijn.
 */
export const addOnComponents: Record<string, ProductComponent[]> = {
  "co-melder": [{ productId: "co-melder", quantity: 1 }],
  "extra-water-6l": [{ productId: "water-pakje-500", quantity: 12 }],
};

export interface Catalog {
  products: Map<string, Product>;
  bundles: Map<string, Bundle>;
  addOns: Map<string, AddOn>;
  plans: Map<string, SubscriptionPlan>;
  addOnComponents: Record<string, ProductComponent[]>;
}

export function buildCatalog(input: {
  products: Product[];
  bundles: Bundle[];
  addOns: AddOn[];
  plans: readonly SubscriptionPlan[];
  addOnComponents?: Record<string, ProductComponent[]>;
}): Catalog {
  return {
    products: new Map(input.products.map((p) => [p.id, p])),
    bundles: new Map(input.bundles.map((b) => [b.slug, b])),
    addOns: new Map(input.addOns.map((a) => [a.id, a])),
    plans: new Map(input.plans.map((p) => [p.id, { ...p }])),
    addOnComponents: input.addOnComponents ?? {},
  };
}

let cached: Catalog | null = null;

export function getCatalog(): Catalog {
  cached ??= buildCatalog({ products, bundles, addOns, plans: subscriptionPlans, addOnComponents });
  return cached;
}

/**
 * Gevaarlijke goederen voor transport (zie docs/leveranciers.md §5). catalog.ts heeft
 * hier (nog) geen veld voor, dus de backend houdt het hier bij; de seed zet het in
 * products.is_dangerous_goods. Controleer dit met de vervoerder vóór livegang.
 */
export const dangerousGoods: Record<string, string> = {
  "kaarsen-aansteker": "Gasaansteker (UN1057). Alleen Limited Quantity / vervoerderscontract.",
  "powerbank-solar-20000": "Li-ion-accu (UN3480/UN3481). UN38.3-testrapport vereist.",
  "noodradio-slinger": "Ingebouwde Li-ion-accu (UN3481, in apparatuur). UN38.3-testrapport vereist.",
  "co-melder": "Vermoedelijk ingebouwde lithiumbatterij (UN3091). Controleer bij leverancier.",
};

export function isDangerousGoods(productId: string): boolean {
  return productId in dangerousGoods;
}
