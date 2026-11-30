import type { SupabaseClient } from "@supabase/supabase-js";
import { stockAlertEmail, type StockAlertLine } from "@/emails/owner";
import { sendOwnerEmail, type Mailer } from "@/lib/email/send";
import { check } from "@/lib/supabase/server";

/** Voorstel: aanvullen tot 2× minimum, of minstens de ingestelde bestelhoeveelheid. */
export function suggestOrderQty(available: number, minStock: number, reorderQty: number): number {
  return Math.max(reorderQty, minStock * 2 - available, 0);
}

/**
 * Dagelijkse voorraadbewaking. Stuurt een inkoopVOORSTEL naar de eigenaar.
 * Er wordt NOOIT automatisch iets besteld.
 */
export async function runStockAlerts(db: SupabaseClient, mailer?: Mailer) {
  const levels = check(
    await db
      .from("stock_levels")
      .select("product_id, name, min_stock, reorder_qty, active, available, expiring_6m, first_expiry"),
    "voorraadniveaus",
  ) as Array<{
    product_id: string;
    name: string;
    min_stock: number;
    reorder_qty: number;
    active: boolean;
    available: number;
    expiring_6m: number;
    first_expiry: string | null;
  }>;
  const suppliers = check(await db.from("products").select("id, supplier"), "leveranciers") as Array<{ id: string; supplier: string | null }>;
  const supplierOf = new Map(suppliers.map((s) => [s.id, s.supplier]));

  const toLine = (l: (typeof levels)[number]): StockAlertLine => ({
    productId: l.product_id,
    name: l.name,
    available: l.available,
    minStock: l.min_stock,
    suggestedOrderQty: suggestOrderQty(l.available, l.min_stock, l.reorder_qty),
    expiring6m: l.expiring_6m,
    firstExpiry: l.first_expiry,
    supplier: supplierOf.get(l.product_id) ?? null,
  });

  const active = levels.filter((l) => l.active);
  const below = active.filter((l) => l.min_stock > 0 && l.available < l.min_stock).map(toLine);
  const expiring = active.filter((l) => l.expiring_6m > 0).map(toLine);

  if (!below.length && !expiring.length) return { below: 0, expiring: 0, mailed: false };
  await sendOwnerEmail(stockAlertEmail(below, expiring), mailer);
  return { below: below.length, expiring: expiring.length, mailed: true };
}
