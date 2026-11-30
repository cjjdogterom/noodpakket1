"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getOrderStore } from "@/lib/orders/supabase-store";
import { getPaymentDeps } from "@/lib/payments/deps";
import { runPostPaymentSteps } from "@/lib/payments/post-payment";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { check, getServiceSupabase } from "@/lib/supabase/server";

export interface ActionState {
  ok: boolean;
  message: string;
}

/**
 * Server actions zijn via elke route aanroepbaar; de middleware alleen is dus niet genoeg.
 * Daarom hier opnieuw de admin-sessie (cookie) controleren.
 */
async function assertAdmin() {
  const jar = await cookies();
  if (!(await isValidAdminSession(jar.get(ADMIN_COOKIE)?.value))) throw new Error("Niet geautoriseerd");
}

function parseCents(value: FormDataEntryValue | null): number | null {
  if (value === null || String(value).trim() === "") return null;
  const n = Number(String(value).replace(",", "."));
  if (!Number.isFinite(n) || n < 0) throw new Error(`Ongeldig bedrag: ${value}`);
  return Math.round(n * 100);
}

function parseIntField(value: FormDataEntryValue | null, name: string): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) throw new Error(`Ongeldig getal voor ${name}`);
  return n;
}

async function guarded(fn: () => Promise<string>): Promise<ActionState> {
  try {
    await assertAdmin();
    return { ok: true, message: await fn() };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : String(err) };
  }
}

/** Mislukte of hangende vervolgstappen van een betaalde order opnieuw uitvoeren. */
export async function retryOrderSteps(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const orderId = String(formData.get("orderId"));
    const order = await getOrderStore().getOrder(orderId);
    if (!order) throw new Error("Order niet gevonden");
    const result = await runPostPaymentSteps(order, getPaymentDeps());
    revalidatePath(`/admin/orders/${orderId}`);
    return result.failed.length ? `Nog mislukt: ${result.failed.join(", ")}` : "Alle stappen afgerond.";
  });
}

/** (Gedeeltelijke) terugbetaling via Mollie. De webhook verwerkt daarna het terugbetaalde bedrag. */
export async function refundOrder(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const orderId = String(formData.get("orderId"));
    const amountCents = parseCents(formData.get("amount"));
    const reason = String(formData.get("reason") ?? "").slice(0, 200) || "Terugbetaling";
    if (formData.get("confirm") !== "ja") throw new Error("Vink de bevestiging aan.");
    const order = await getOrderStore().getOrder(orderId);
    if (!order || !order.molliePaymentId) throw new Error("Order of betaling niet gevonden");
    if (order.paymentStatus !== "paid") throw new Error("Alleen betaalde orders kunnen worden terugbetaald");
    if (!amountCents || amountCents <= 0) throw new Error("Vul een bedrag in");
    if (amountCents > order.totalCents - order.refundedCents) throw new Error("Bedrag is hoger dan wat nog terug te betalen is");
    const refund = await getPaymentDeps().gateway.createRefund(order.molliePaymentId, amountCents, `${reason} (order ${order.orderNumber})`);
    revalidatePath(`/admin/orders/${orderId}`);
    return `Terugbetaling aangemaakt (${refund.id}). De status wordt bijgewerkt zodra Mollie de webhook stuurt.`;
  });
}

/** Nieuwe batch ontvangen (voorraad erbij, met houdbaarheidsdatum). */
export async function receiveBatch(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const db = getServiceSupabase();
    const expires = String(formData.get("expiresOn") ?? "").trim();
    const id = check(
      await db.rpc("receive_batch", {
        p_product_id: String(formData.get("productId")),
        p_batch_code: String(formData.get("batchCode")).trim(),
        p_expires_on: expires || null,
        p_quantity: parseIntField(formData.get("quantity"), "aantal"),
        p_purchase_price_cents: parseCents(formData.get("purchasePrice")),
        p_notes: String(formData.get("notes") ?? "").trim() || null,
      }),
      "batch ontvangen",
    );
    revalidatePath("/admin/batches");
    revalidatePath("/admin/voorraad");
    return `Batch opgeslagen (${id}).`;
  });
}

/** Voorraad van een batch afschrijven (bijv. verlopen of beschadigd). */
export async function writeOffBatch(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const db = getServiceSupabase();
    const batchId = String(formData.get("batchId"));
    const batch = check(
      await db.from("product_batches").select("id, product_id, quantity_available").eq("id", batchId).single(),
      "batch lezen",
    ) as { id: string; product_id: string; quantity_available: number };
    if (batch.quantity_available <= 0) return "Batch is al leeg.";
    check(
      await db.from("product_batches").update({ quantity_available: 0 }).eq("id", batchId).eq("quantity_available", batch.quantity_available),
      "batch afschrijven",
    );
    check(
      await db.from("inventory_movements").insert({
        product_id: batch.product_id,
        batch_id: batch.id,
        kind: "writeoff",
        quantity: -batch.quantity_available,
        note: String(formData.get("reason") ?? "afgeschreven via admin"),
      }),
      "afschrijving vastleggen",
    );
    revalidatePath("/admin/batches");
    revalidatePath("/admin/voorraad");
    return `${batch.quantity_available} st. afgeschreven.`;
  });
}

/** Voorraadparameters en vertrouwelijke inkoopgegevens van een product bijwerken. */
export async function updateProductSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const db = getServiceSupabase();
    const productId = String(formData.get("productId"));
    check(
      await db
        .from("products")
        .update({
          min_stock: parseIntField(formData.get("minStock"), "minimum"),
          reorder_qty: parseIntField(formData.get("reorderQty"), "bestelhoeveelheid"),
          purchase_price_cents: parseCents(formData.get("purchasePrice")),
          supplier: String(formData.get("supplier") ?? "").trim() || null,
          is_dangerous_goods: formData.get("dangerous") === "on",
        })
        .eq("id", productId),
      "product bijwerken",
    );
    revalidatePath("/admin/voorraad");
    return "Opgeslagen.";
  });
}
