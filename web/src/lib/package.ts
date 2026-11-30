// Gedeelde rekenregels voor het ene noodpakket (frontend, backend en admin gebruiken deze).
import type { Cents, ItemQuantity, PackageDef } from "./types";

export function clampPersons(pkg: PackageDef, persons: number): number {
  const n = Math.floor(Number(persons));
  if (!Number.isFinite(n)) return pkg.defaultPersons;
  return Math.min(pkg.maxPersons, Math.max(pkg.minPersons, n));
}

/** Inhoud van het pakket voor een aantal personen: perHousehold + perPerson × personen (alleen > 0). */
export function packageItems(pkg: PackageDef, persons: number): ItemQuantity[] {
  const n = clampPersons(pkg, persons);
  return pkg.items
    .map((i) => ({ productId: i.productId, quantity: i.perHousehold + i.perPerson * n }))
    .filter((i) => i.quantity > 0);
}

/** Pakketprijs incl. btw: prijs voor 1 persoon + prijs per extra persoon. */
export function packagePriceCents(pkg: PackageDef, persons: number): Cents {
  const n = clampPersons(pkg, persons);
  return pkg.basePriceCents + pkg.perPersonPriceCents * (n - 1);
}
