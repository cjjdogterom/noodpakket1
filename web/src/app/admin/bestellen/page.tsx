import { pkg, products } from "@/data/catalog";
import { sourcing, sourcingUpdatedAt, suppliers } from "@/data/admin/sourcing";
import { ShoppingList, type OpenOrders, type ShoppingRow } from "@/components/admin/ShoppingList";
import { isConfigured } from "@/lib/env";
import { getServiceSupabase } from "@/lib/supabase/server";
import { PageTitle, TextLink } from "../_components/ui";

export const metadata = { title: "Bestellen" };
export const dynamic = "force-dynamic";

/** Wat er nog ingepakt moet worden: betaalde orders die nog niet ingepakt of verzonden zijn. */
async function loadOpenOrders(): Promise<OpenOrders> {
  if (!isConfigured("supabase")) return { count: 0, units: {}, available: false };
  try {
    const { data, error } = await getServiceSupabase()
      .from("orders")
      .select("id, order_items(components)")
      .eq("payment_status", "paid")
      .in("fulfilment_status", ["unfulfilled", "sent"]);
    if (error) throw error;
    const rows = (data ?? []) as Array<{ order_items: Array<{ components: Array<{ productId: string; quantity: number }> | null }> }>;
    const units: Record<string, number> = {};
    for (const o of rows) {
      for (const item of o.order_items ?? []) {
        for (const c of item.components ?? []) units[c.productId] = (units[c.productId] ?? 0) + c.quantity;
      }
    }
    return { count: rows.length, units, available: true };
  } catch (err) {
    console.error("[admin/bestellen] openstaande orders lezen mislukt", err);
    return { count: 0, units: {}, available: false };
  }
}

export default async function AdminBestellen() {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const supplierMap = new Map(suppliers.map((s) => [s.id, s]));

  // Alleen de onderdelen van het pakket zoals het nu in admin → Pakket staat.
  const rows: ShoppingRow[] = [];
  const missing: string[] = [];
  for (const item of pkg.items) {
    const product = productMap.get(item.productId);
    const qty = item.perHousehold + item.perPerson;
    const chosen = sourcing.filter((s) => s.productId === item.productId && s.chosen);
    if (!chosen.length) {
      missing.push(product?.name ?? item.productId);
      continue;
    }
    for (const s of chosen) {
      const supplier = supplierMap.get(s.supplierId);
      rows.push({
        productId: item.productId,
        productName: product?.name ?? item.productId,
        component: s.component,
        perPackage: s.perProduct * qty,
        perProduct: s.perProduct,
        supplierId: s.supplierId,
        supplierName: supplier?.name ?? s.supplierId,
        supplierUrl: supplier?.url ?? s.url,
        article: s.article,
        url: s.url,
        packSize: s.packSize,
        packPriceCents: s.packPriceCents,
        moq: s.moq,
        leadTimeWorkdays: s.leadTimeWorkdays ?? null,
        confidence: s.confidence,
        note: s.note ?? null,
      });
    }
  }

  const openOrders = await loadOpenOrders();

  return (
    <>
      <PageTitle
        sub={
          <>
            Alleen wat er in het pakket zit, per winkel. Verander je het pakket in <TextLink href="/admin/pakket">Pakket</TextLink>, dan verandert
            deze lijst mee. Bedragen excl. btw, inkoopgegevens van {sourcingUpdatedAt}.
          </>
        }
      >
        Bestellen
      </PageTitle>
      <ShoppingList rows={rows} missing={missing} openOrders={openOrders} />
    </>
  );
}
