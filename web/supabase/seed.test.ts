import { describe, expect, it } from "vitest";
import { pkg } from "@/data/catalog";
import { buildSeedSql } from "./seed";

describe("seed.sql voor het ene noodpakket", () => {
  const sql = buildSeedSql();

  it("maakt één bundles-rij 'noodpakket' met basisprijs, prijs per persoon en personenbereik", () => {
    expect(sql).toContain(
      `'noodpakket', '${pkg.name}', `,
    );
    expect(sql).toContain(`${pkg.basePriceCents}, ${pkg.perPersonPriceCents}, ${pkg.minPersons}, ${pkg.maxPersons}, ${pkg.defaultPersons}, true, true)`);
  });

  it("zet de inhoud met per_person en per_household in bundle_items", () => {
    for (const i of pkg.items) {
      expect(sql).toContain(`('noodpakket', '${i.productId}', ${i.perHousehold + i.perPerson}, ${i.perPerson}, ${i.perHousehold})`);
    }
  });

  it("zet vervallen bundels en add-ons op inactief en verwijdert ze niet", () => {
    expect(sql).toContain("update public.bundles set active = false where slug <> 'noodpakket';");
    expect(sql).toContain("update public.add_ons set active = false;");
    expect(sql).not.toMatch(/delete from public\.(bundles|add_ons|add_on_items|products)\b/);
    // Alleen de eigen inhoud van het noodpakket wordt ververst.
    expect(sql.match(/delete from public\.bundle_items[^;]*;/g)).toEqual(["delete from public.bundle_items where bundle_slug = 'noodpakket';"]);
  });
});
