// Vast testpakket voor de unit-tests.
//
// Het echte pakket (src/data/package.json) past de eigenaar via de admin regelmatig aan; de tests
// voor prijs, personen, btw, extra's, orderregels, FEFO, fulfilment en webhook mogen daar niet van
// afhangen. Ze gebruiken dit pakket via de Catalog-injectie ({ products, pkg, plans }).
// Product-ids, prijzen en btw-tarieven komen wel uit src/data/catalog.ts.
//
// Dit bestand importeert bewust niets (runtime) uit "@/lib/catalog", zodat tests die module met
// vi.mock kunnen vervangen door een versie waarin getCatalog() deze testcatalogus teruggeeft:
//
//   vi.mock("@/lib/catalog", async (importOriginal) => ({
//     ...(await importOriginal<typeof import("@/lib/catalog")>()),
//     getCatalog: (await import("./fixtures")).getTestCatalog,
//   }));
import { products, subscriptionPlans } from "@/data/catalog";
import type { Catalog, SubscriptionPlan } from "@/lib/catalog";
import type { PackageDef } from "@/lib/types";

/**
 * Schaalbaar pakket: 1 t/m 10 personen, met per-persoon-items (9% én 21%), per-huishouden-items,
 * de opbergtas (niet los te bestellen) en upsells.
 */
export const testPackage: PackageDef = {
  name: "Testnoodpakket",
  subtitle: "Vast pakket voor de tests",
  minPersons: 1,
  maxPersons: 10,
  defaultPersons: 2,
  basePriceCents: 8995,
  perPersonPriceCents: 2495,
  items: [
    { productId: "water-pakje-500", perPerson: 6, perHousehold: 0 }, // 9%, per persoon
    { productId: "noodrantsoen-3600", perPerson: 1, perHousehold: 0 }, // 9%, per persoon
    { productId: "hoofdlamp-led", perPerson: 1, perHousehold: 0 }, // 21%, per persoon
    { productId: "nooddeken", perPerson: 1, perHousehold: 1 }, // 21%, beide
    { productId: "jerrycan-10l", perPerson: 0, perHousehold: 1 },
    { productId: "led-lantaarn", perPerson: 0, perHousehold: 1 },
    { productId: "batterijen-set", perPerson: 0, perHousehold: 1 },
    { productId: "ehbo-compact", perPerson: 0, perHousehold: 1 },
    { productId: "tas-noodpakket", perPerson: 0, perHousehold: 1 }, // prijs 0, niet los te bestellen
  ],
  upsells: [
    { productId: "maaltijd-gevriesdroogd", pitch: "Warme maaltijd." },
    { productId: "co-melder", pitch: "Waarschuwt voor koolmonoxide." },
    { productId: "powerbank-solar-20000", pitch: "Opladen met zonlicht." },
    { productId: "thermosfles", pitch: "Spaart gas." },
  ],
};

export const testPlans: readonly SubscriptionPlan[] = subscriptionPlans;

/** Zelfde vorm als buildCatalog() in lib/catalog (hier nagebouwd, zie de toelichting bovenaan). */
export function makeTestCatalog(pkg: PackageDef = testPackage): Catalog {
  return {
    products: new Map(products.map((p) => [p.id, p])),
    pkg,
    plans: new Map(testPlans.map((p) => [p.id, { ...p }])),
  };
}

export const testCatalog: Catalog = makeTestCatalog();

/** Voor vi.mock: vervangt getCatalog(). */
export const getTestCatalog = (): Catalog => testCatalog;
