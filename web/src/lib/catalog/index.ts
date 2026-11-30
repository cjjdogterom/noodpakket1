// Server-side toegang tot de catalogus. Prijzen komen bewust uit src/data/catalog.ts
// (en het pakket uit src/data/package.json): dat is ook wat de frontend toont, dus
// getoonde prijs = afgerekende prijs. De Supabase-tabellen worden hieruit geseed voor voorraad en admin.
import { pkg, products, subscriptionPlans } from "@/data/catalog";
import type { PackageDef, Product } from "@/lib/types";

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
 * Sleutel van het ene noodpakket: `order_items.ref_id` van de pakketregel en de rij in
 * `public.bundles` die de seed aanmaakt. Oude bundel-slugs (basis/lite/pro/max) staan daar op active=false.
 */
export const PACKAGE_REF_ID = "noodpakket";

/**
 * Producten die de klant niet als los extraatje kan bestellen.
 * De opbergtas hoort bij het pakket en heeft geen losse prijs. (Producten met prijs 0 worden
 * daarnaast altijd geweigerd, zie lib/pricing/quote.ts.)
 */
export const nonAddableProductIds: ReadonlySet<string> = new Set(["tas-noodpakket"]);

export interface Catalog {
  products: Map<string, Product>;
  pkg: PackageDef;
  plans: Map<string, SubscriptionPlan>;
}

export function buildCatalog(input: { products: Product[]; pkg: PackageDef; plans: readonly SubscriptionPlan[] }): Catalog {
  return {
    products: new Map(input.products.map((p) => [p.id, p])),
    pkg: input.pkg,
    plans: new Map(input.plans.map((p) => [p.id, { ...p }])),
  };
}

let cached: Catalog | null = null;

export function getCatalog(): Catalog {
  cached ??= buildCatalog({ products, pkg, plans: subscriptionPlans });
  return cached;
}

/**
 * Gevaarlijke goederen voor transport (zie docs/leveranciers.md §5). catalog.ts heeft
 * hier (nog) geen veld voor, dus de backend houdt het hier bij; de seed zet het in
 * products.is_dangerous_goods + dangerous_goods_note (alleen bij het eerste aanmaken van een
 * product; daarna beheert de eigenaar de vlag in /admin/voorraad).
 * Controleer dit met de vervoerder vóór livegang.
 *
 * Bewust NIET gevaarlijk: led-lantaarn en hoofdlamp-led (alkaline), batterijen-set (alkaline),
 * brandblusdeken, jerrycan-10l, fleece-deken, slaapzak, waterketel,
 * thermosfles, en kooktoestel-cartouche (het gasstel zelf; zonder gascassettes, zie handlingNotes).
 */
export const dangerousGoods: Record<string, string> = {
  "gascassettes-3": "Butaan-gascassettes (UN2037, gaspatronen). Alleen als Limited Quantity met een vervoerder die dit accepteert; niet per luchtvracht.",
  "kaarsen-aansteker": "Gasaansteker (UN1057). Alleen Limited Quantity / vervoerderscontract.",
  "powerbank-10000": "Li-ion-accu (UN3480). UN38.3-testrapport vereist.",
  "powerbank-solar-20000": "Li-ion-accu (UN3480/UN3481). UN38.3-testrapport vereist.",
  "noodradio-slinger": "Ingebouwde Li-ion-accu (UN3481, in apparatuur). UN38.3-testrapport vereist.",
  "co-melder": "CONTROLEREN: vaak een ingebouwde lithiumbatterij (UN3091). Navragen bij leverancier; is het alkaline, dan de vlag uitzetten in /admin/voorraad.",
};

/**
 * Verzendnotities voor producten die NIET als gevaarlijke goederen gelden, maar waar de
 * picker/vervoerder wel op moet letten. De seed zet de tekst in products.dangerous_goods_note
 * (met is_dangerous_goods=false); de fulfilment-opdracht krijgt hem als notitie mee.
 */
export const handlingNotes: Record<string, string> = {
  "kooktoestel-cartouche": "Gasstel zelf is geen gevaarlijke stof; de cassettes zitten apart in het pakket (product gascassettes-3).",
};

export function isDangerousGoods(productId: string): boolean {
  return productId in dangerousGoods;
}
