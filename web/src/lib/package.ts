// Gedeelde rekenregels voor het ene noodpakket (frontend, backend en admin gebruiken deze).
import type { Cents, ItemQuantity, PackageDef } from "./types";

export function clampPersons(pkg: PackageDef, persons: number): number {
  const n = Math.floor(Number(persons));
  if (!Number.isFinite(n)) return pkg.defaultPersons;
  return Math.min(pkg.maxPersons, Math.max(pkg.minPersons, n));
}

/** Inhoud van het pakket voor een aantal personen: perHousehold + perPerson × personen (alleen > 0), zonder weggelaten onderdelen. */
export function packageItems(pkg: PackageDef, persons: number, removed: readonly string[] = []): ItemQuantity[] {
  const n = clampPersons(pkg, persons);
  const skip = new Set(removed);
  return pkg.items
    .filter((i) => !skip.has(i.productId))
    .map((i) => ({ productId: i.productId, quantity: i.perHousehold + i.perPerson * n }))
    .filter((i) => i.quantity > 0);
}

/** Laagste pakketprijs die we accepteren, hoeveel er ook wordt weggelaten. */
export const MIN_PACKAGE_PRICE_CENTS: Cents = 100;

/** Onderdelen die de klant mag weglaten (korting > 0), in de volgorde van het pakket. */
export function removablePackageItems(pkg: PackageDef) {
  return pkg.items.filter((i) => (i.removeCreditCents ?? 0) > 0);
}

/**
 * Maakt een lijst weggelaten onderdelen schoon: alleen bestaande, weglaatbare onderdelen, zonder dubbelen,
 * in de volgorde van het pakket. Er blijft altijd minstens één onderdeel in het pakket.
 */
export function cleanRemovedItems(pkg: PackageDef, removed: unknown): string[] {
  if (!Array.isArray(removed)) return [];
  const wanted = new Set(removed.filter((r): r is string => typeof r === "string"));
  const clean = removablePackageItems(pkg)
    .map((i) => i.productId)
    .filter((id) => wanted.has(id));
  return clean.length >= pkg.items.length ? clean.slice(0, pkg.items.length - 1) : clean;
}

/** Totale korting (incl. btw) voor de weggelaten onderdelen. */
export function removalCreditCents(pkg: PackageDef, removed: readonly string[]): Cents {
  const skip = new Set(removed);
  return pkg.items.reduce((sum, i) => sum + (skip.has(i.productId) ? (i.removeCreditCents ?? 0) : 0), 0);
}

/** Pakketprijs incl. btw: prijs voor 1 persoon + prijs per extra persoon, min de korting voor weggelaten onderdelen. */
export function packagePriceCents(pkg: PackageDef, persons: number, removed: readonly string[] = []): Cents {
  const n = clampPersons(pkg, persons);
  const full = pkg.basePriceCents + pkg.perPersonPriceCents * (n - 1);
  if (removed.length === 0) return full;
  return Math.max(MIN_PACKAGE_PRICE_CENTS, full - removalCreditCents(pkg, removed));
}
