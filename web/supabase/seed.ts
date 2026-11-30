/**
 * Genereert supabase/seed.sql uit src/data/catalog.ts en src/data/package.json (bron van waarheid voor prijzen).
 * Vereist migratie 20261130000002_package.sql (kolommen voor het schaalbare pakket).
 *
 *   npm run seed            → schrijft supabase/seed.sql
 *
 * Daarna: `supabase db reset` (lokaal; past migraties + seed.sql toe) of plak seed.sql in
 * de SQL-editor van je Supabase-project. De SQL is idempotent (upserts) en overschrijft
 * GEEN door de eigenaar beheerde velden (min_stock, reorder_qty, inkoopprijs, leverancier,
 * en is_dangerous_goods na de eerste keer).
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pkg, products, subscriptionPlans } from "@/data/catalog";
import { dangerousGoods, handlingNotes, PACKAGE_REF_ID } from "@/lib/catalog";
import type { PackageDef, Product } from "@/lib/types";

const q = (v: string | null | undefined) => (v === null || v === undefined ? "null" : `'${v.replace(/'/g, "''")}'`);
const n = (v: number | null | undefined) => (v === null || v === undefined ? "null" : String(v));
const b = (v: boolean) => (v ? "true" : "false");

export interface SeedSource {
  pkg: PackageDef;
  products: readonly Product[];
  subscriptionPlans: ReadonlyArray<{ id: string; name: string; priceCents: number; interval: string }>;
}

/** Standaard de echte catalogus; tests kunnen een vaste bron meegeven. */
export function buildSeedSql(source: SeedSource = { pkg, products, subscriptionPlans }): string {
  const { pkg, products, subscriptionPlans } = source;
  const out: string[] = [
    "-- GEGENEREERD door `npm run seed` uit src/data/catalog.ts. Niet met de hand bewerken.",
    `-- Gegenereerd op ${new Date().toISOString()}`,
    "begin;",
    "",
    "-- Producten",
  ];

  for (const p of products) {
    const dg = dangerousGoods[p.id];
    const note = dg ?? handlingNotes[p.id];
    out.push(
      `insert into public.products (id, name, category, description, price_cents, vat_rate, shelf_life_months, optional_in_configurator, is_dangerous_goods, dangerous_goods_note, active)
values (${q(p.id)}, ${q(p.name)}, ${q(p.category)}, ${q(p.description)}, ${n(p.priceCents)}, ${n(p.vatRate)}, ${n(p.shelfLifeMonths)}, ${b(p.optionalInConfigurator)}, ${b(!!dg)}, ${q(note)}, true)
on conflict (id) do update set name = excluded.name, category = excluded.category, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, shelf_life_months = excluded.shelf_life_months,
  optional_in_configurator = excluded.optional_in_configurator, active = true;`,
    );
  }
  out.push(
    `update public.products set active = false where id not in (${products.map((p) => q(p.id)).join(", ")});`,
    "",
    "-- Het ene noodpakket (bundles-rij 'noodpakket'; migratie 20261130000002_package.sql)",
  );

  const items = pkg.items.filter((i) => i.perHousehold + i.perPerson > 0);
  out.push(
    `insert into public.bundles (slug, name, subtitle, persons, price_cents, per_person_price_cents, min_persons, max_persons, default_persons, highlight, active)
values (${q(PACKAGE_REF_ID)}, ${q(pkg.name)}, ${q(pkg.subtitle)}, ${q(`${pkg.minPersons}-${pkg.maxPersons} personen`)}, ${n(pkg.basePriceCents)}, ${n(pkg.perPersonPriceCents)}, ${n(pkg.minPersons)}, ${n(pkg.maxPersons)}, ${n(pkg.defaultPersons)}, true, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, per_person_price_cents = excluded.per_person_price_cents,
  min_persons = excluded.min_persons, max_persons = excluded.max_persons, default_persons = excluded.default_persons,
  highlight = excluded.highlight, active = true;`,
    // Inhoud van het pakket: alleen de regels van 'noodpakket' worden ververst (oude bundels blijven intact).
    `delete from public.bundle_items where bundle_slug = ${q(PACKAGE_REF_ID)};`,
    `insert into public.bundle_items (bundle_slug, product_id, quantity, per_person, per_household) values\n  ${items
      .map((i) => `(${q(PACKAGE_REF_ID)}, ${q(i.productId)}, ${n(i.perHousehold + i.perPerson)}, ${n(i.perPerson)}, ${n(i.perHousehold)})`)
      .join(",\n  ")};`,
    "",
    "-- Vervallen bundels (basis/lite/pro/max) en alle add-ons: inactief, niet verwijderen (oude orders verwijzen ernaar).",
    `update public.bundles set active = false where slug <> ${q(PACKAGE_REF_ID)};`,
    "update public.add_ons set active = false;",
    "",
    "-- Abonnementen",
  );

  for (const plan of subscriptionPlans) {
    out.push(
      `insert into public.subscription_plans (id, name, price_cents, interval, vat_rate, active)
values (${q(plan.id)}, ${q(plan.name)}, ${n(plan.priceCents)}, ${q(plan.interval)}, 21, true)
on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents, interval = excluded.interval, active = true;`,
    );
  }

  out.push("", "commit;", "");
  return out.join("\n");
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const target = join(dirname(fileURLToPath(import.meta.url)), "seed.sql");
  writeFileSync(target, buildSeedSql());
  console.log(`seed.sql geschreven: ${target} (${products.length} producten, 1 pakket met ${pkg.items.length} regels, ${subscriptionPlans.length} abonnementen)`);
}
