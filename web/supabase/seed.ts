/**
 * Genereert supabase/seed.sql uit src/data/catalog.ts (bron van waarheid voor prijzen).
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
import { addOns, bundles, products, subscriptionPlans } from "@/data/catalog";
import { addOnComponents, dangerousGoods, handlingNotes } from "@/lib/catalog";

const q = (v: string | null | undefined) => (v === null || v === undefined ? "null" : `'${v.replace(/'/g, "''")}'`);
const n = (v: number | null | undefined) => (v === null || v === undefined ? "null" : String(v));
const b = (v: boolean) => (v ? "true" : "false");

export function buildSeedSql(): string {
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
    "-- Pakketten",
  );

  for (const bundle of bundles) {
    out.push(
      `insert into public.bundles (slug, name, subtitle, persons, price_cents, highlight, active)
values (${q(bundle.slug)}, ${q(bundle.name)}, ${q(bundle.subtitle)}, ${q(bundle.persons)}, ${n(bundle.priceCents)}, ${b(!!bundle.highlight)}, true)
on conflict (slug) do update set name = excluded.name, subtitle = excluded.subtitle, persons = excluded.persons,
  price_cents = excluded.price_cents, highlight = excluded.highlight, active = true;`,
      `delete from public.bundle_items where bundle_slug = ${q(bundle.slug)};`,
      `insert into public.bundle_items (bundle_slug, product_id, quantity) values\n  ${bundle.items
        .map((i) => `(${q(bundle.slug)}, ${q(i.productId)}, ${n(i.quantity)})`)
        .join(",\n  ")};`,
    );
  }
  out.push(`update public.bundles set active = false where slug not in (${bundles.map((x) => q(x.slug)).join(", ")});`, "", "-- Add-ons");

  for (const a of addOns) {
    out.push(
      `insert into public.add_ons (id, name, description, price_cents, vat_rate, active)
values (${q(a.id)}, ${q(a.name)}, ${q(a.description)}, ${n(a.priceCents)}, ${n(a.vatRate)}, true)
on conflict (id) do update set name = excluded.name, description = excluded.description,
  price_cents = excluded.price_cents, vat_rate = excluded.vat_rate, active = true;`,
      `delete from public.add_on_items where add_on_id = ${q(a.id)};`,
    );
    const comps = addOnComponents[a.id] ?? [];
    if (comps.length) {
      out.push(
        `insert into public.add_on_items (add_on_id, product_id, quantity) values ${comps
          .map((c) => `(${q(a.id)}, ${q(c.productId)}, ${n(c.quantity)})`)
          .join(", ")};`,
      );
    }
  }
  out.push(`update public.add_ons set active = false where id not in (${addOns.map((a) => q(a.id)).join(", ")});`, "", "-- Abonnementen");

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
  console.log(`seed.sql geschreven: ${target} (${products.length} producten, ${bundles.length} pakketten, ${addOns.length} add-ons, ${subscriptionPlans.length} abonnementen)`);
}
