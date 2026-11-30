import { describe, expect, it } from "vitest";
import { pkg, products, subscriptionPlans } from "@/data/catalog";
import { testPackage } from "@/lib/__tests__/fixtures";
import { buildSeedSql } from "./seed";

// De seed-logica wordt getest met het vaste testpakket (met per-persoon-items en 1–10 personen),
// zodat de tests niet afhangen van wat de eigenaar in package.json zet.
describe("seed.sql voor het ene noodpakket (vast testpakket)", () => {
  const sql = buildSeedSql({ pkg: testPackage, products, subscriptionPlans });

  it("maakt één bundles-rij 'noodpakket' met basisprijs, prijs per persoon en personenbereik", () => {
    expect(sql).toContain(`'noodpakket', '${testPackage.name}', '${testPackage.subtitle}', '1-10 personen', `);
    expect(sql).toContain(`${testPackage.basePriceCents}, ${testPackage.perPersonPriceCents}, 1, 10, 2, true, true)`);
  });

  it("zet de inhoud met per_person en per_household in bundle_items", () => {
    for (const i of testPackage.items) {
      expect(sql).toContain(`('noodpakket', '${i.productId}', ${i.perHousehold + i.perPerson}, ${i.perPerson}, ${i.perHousehold})`);
    }
    expect(sql).toContain("('noodpakket', 'water-pakje-500', 6, 6, 0)");
    expect(sql).toContain("('noodpakket', 'nooddeken', 2, 1, 1)");
  });

  it("laat pakketregels zonder inhoud (0 per persoon en 0 per huishouden) weg", () => {
    const withEmpty = { ...testPackage, items: [...testPackage.items, { productId: "slaapzak", perPerson: 0, perHousehold: 0 }] };
    expect(buildSeedSql({ pkg: withEmpty, products, subscriptionPlans })).not.toContain("('noodpakket', 'slaapzak'");
  });

  it("zet vervallen bundels en add-ons op inactief en verwijdert ze niet", () => {
    expect(sql).toContain("update public.bundles set active = false where slug <> 'noodpakket';");
    expect(sql).toContain("update public.add_ons set active = false;");
    expect(sql).not.toMatch(/delete from public\.(bundles|add_ons|add_on_items|products)\b/);
    // Alleen de eigen inhoud van het noodpakket wordt ververst.
    expect(sql.match(/delete from public\.bundle_items[^;]*;/g)).toEqual(["delete from public.bundle_items where bundle_slug = 'noodpakket';"]);
  });
});

describe("rooktest: seed.sql uit de echte package.json", () => {
  it("bevat de bundles-rij en alle pakketregels met inhoud", () => {
    const sql = buildSeedSql();
    expect(sql).toContain(`${pkg.basePriceCents}, ${pkg.perPersonPriceCents}, ${pkg.minPersons}, ${pkg.maxPersons}, ${pkg.defaultPersons}, true, true)`);
    for (const i of pkg.items.filter((x) => x.perHousehold + x.perPerson > 0)) {
      expect(sql).toContain(`('noodpakket', '${i.productId}', ${i.perHousehold + i.perPerson}, ${i.perPerson}, ${i.perHousehold})`);
    }
  });
});
