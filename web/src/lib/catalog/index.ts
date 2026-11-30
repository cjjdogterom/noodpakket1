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
  // Water (3 L), 2 noodrantsoenen en een nooddeken voor nog één persoon.
  "extra-persoon": [
    { productId: "water-pakje-500", quantity: 6 },
    { productId: "noodrantsoen-3600", quantity: 2 },
    { productId: "nooddeken", quantity: 1 },
  ],
};

/**
 * Producten die de klant niet als los extraatje bij een pakket kan bestellen ("zelf bouwen").
 * De opbergtas hoort bij elk pakket en heeft geen losse prijs.
 */
export const nonAddableProductIds: ReadonlySet<string> = new Set(["tas-noodpakket"]);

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
 * products.is_dangerous_goods + dangerous_goods_note (alleen bij het eerste aanmaken van een
 * product; daarna beheert de eigenaar de vlag in /admin/voorraad).
 * Controleer dit met de vervoerder vóór livegang.
 *
 * Bewust NIET gevaarlijk: led-lantaarn en hoofdlamp-led (alkaline), batterijen-set (alkaline),
 * zonnepaneel-60w (geen accu), brandblusdeken, jerrycan-10l, fleece-deken, slaapzak, waterketel,
 * thermosfles, en kooktoestel-cartouche (het gasstel zelf; zonder gascassettes, zie handlingNotes).
 */
export const dangerousGoods: Record<string, string> = {
  "kaarsen-aansteker": "Gasaansteker (UN1057). Alleen Limited Quantity / vervoerderscontract.",
  "powerbank-10000": "Li-ion-accu (UN3480). UN38.3-testrapport vereist.",
  "powerbank-solar-20000": "Li-ion-accu (UN3480/UN3481). UN38.3-testrapport vereist.",
  "powerstation-300": "Grote Li-ion-accu (ca. 300 Wh, > 100 Wh): waarschijnlijk UN3480/UN3481 volledig gereguleerd (klasse 9). Vervoerder moet bevestigen of en hoe hij dit vervoert. UN38.3-testrapport en MSDS vereist.",
  "noodradio-slinger": "Ingebouwde Li-ion-accu (UN3481, in apparatuur). UN38.3-testrapport vereist.",
  "co-melder": "CONTROLEREN: vaak een ingebouwde lithiumbatterij (UN3091). Navragen bij leverancier; is het alkaline, dan de vlag uitzetten in /admin/voorraad.",
};

/**
 * Verzendnotities voor producten die NIET als gevaarlijke goederen gelden, maar waar de
 * picker/vervoerder wel op moet letten. De seed zet de tekst in products.dangerous_goods_note
 * (met is_dangerous_goods=false); de fulfilment-opdracht krijgt hem als notitie mee.
 */
export const handlingNotes: Record<string, string> = {
  "kooktoestel-cartouche": "Gascassettes niet meesturen (gasstel wordt zonder cassettes geleverd).",
};

export function isDangerousGoods(productId: string): boolean {
  return productId in dangerousGoods;
}
