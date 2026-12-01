"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getOrderStore } from "@/lib/orders/supabase-store";
import { getPaymentDeps } from "@/lib/payments/deps";
import { runPostPaymentSteps } from "@/lib/payments/post-payment";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { check, getServiceSupabase } from "@/lib/supabase/server";
import { shipmentEmail } from "@/emails/customer";
import { sendEmail } from "@/lib/email/send";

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

const MIGRATION_HINT =
  "De database kent de stap 'ingepakt' nog niet. Draai eenmalig web/supabase/migrations/20261201000004_order_flow.sql in de Supabase SQL Editor.";

function friendlyDbError(err: unknown): never {
  const msg = err instanceof Error ? err.message : String(err);
  if (/check constraint|packed_at|column .* does not exist/i.test(msg)) throw new Error(MIGRATION_HINT);
  throw err instanceof Error ? err : new Error(msg);
}

async function loadPaidOrder(orderId: string) {
  const db = getServiceSupabase();
  const order = check(
    await db.from("orders").select("id, order_number, first_name, email, payment_status, fulfilment_status").eq("id", orderId).maybeSingle(),
    "order lezen",
  ) as { id: string; order_number: number; first_name: string; email: string; payment_status: string; fulfilment_status: string } | null;
  if (!order) throw new Error("Order niet gevonden");
  if (order.payment_status !== "paid") throw new Error("Deze order is (nog) niet betaald.");
  return { db, order };
}

/** Stap 2: de order is ingepakt. */
export async function markOrderPacked(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const orderId = String(formData.get("orderId"));
    const { db, order } = await loadPaidOrder(orderId);
    if (["shipped", "delivered"].includes(order.fulfilment_status)) throw new Error("Deze order is al verzonden.");
    try {
      check(
        await db.from("orders").update({ fulfilment_status: "packed", packed_at: new Date().toISOString() }).eq("id", order.id),
        "ingepakt opslaan",
      );
    } catch (err) {
      friendlyDbError(err);
    }
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/orders");
    return `Order #${order.order_number} staat op ingepakt.`;
  });
}

/** Stap 3: de order is verzonden. Maakt een zending aan en mailt de klant (eenmalig) met track & trace. */
export async function markOrderShipped(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const orderId = String(formData.get("orderId"));
    const carrier = String(formData.get("carrier") ?? "").trim().slice(0, 60) || null;
    const trackingCode = String(formData.get("trackingCode") ?? "").trim().slice(0, 120) || null;
    let trackingUrl = String(formData.get("trackingUrl") ?? "").trim() || null;
    if (trackingUrl && !/^https:\/\/\S+$/.test(trackingUrl)) throw new Error("De track & trace-link moet met https:// beginnen.");
    if (trackingUrl && trackingUrl.length > 500) trackingUrl = trackingUrl.slice(0, 500);
    const sendMail = formData.get("sendMail") === "ja";

    const { db, order } = await loadPaidOrder(orderId);
    const now = new Date().toISOString();
    const shipment = check(
      await db
        .from("shipments")
        .upsert(
          {
            order_id: order.id,
            provider: "handmatig",
            external_ref: `handmatig-${order.order_number}`,
            carrier,
            tracking_code: trackingCode,
            tracking_url: trackingUrl,
            status: "shipped",
            shipped_at: now,
          },
          { onConflict: "provider,external_ref" },
        )
        .select("id, tracking_mail_sent_at")
        .single(),
      "zending opslaan",
    ) as { id: string; tracking_mail_sent_at: string | null };
    check(await db.from("orders").update({ fulfilment_status: "shipped" }).eq("id", order.id), "verzonden opslaan");

    let mailNote = "Geen mail verstuurd.";
    if (sendMail && !shipment.tracking_mail_sent_at) {
      const mail = shipmentEmail({ firstName: order.first_name, orderNumber: order.order_number }, trackingUrl, carrier);
      await sendEmail({ to: order.email, ...mail, idempotencyKey: `shipment-${shipment.id}` });
      check(await db.from("shipments").update({ tracking_mail_sent_at: now }).eq("id", shipment.id), "mail markeren");
      mailNote = `Verzendmail gestuurd naar ${order.email}.`;
    } else if (shipment.tracking_mail_sent_at) {
      mailNote = "De verzendmail was al eerder verstuurd.";
    }
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/orders");
    return `Order #${order.order_number} staat op verzonden. ${mailNote}`;
  });
}

/** Per ongeluk op de verkeerde knop gedrukt: zet de order een stap terug. */
export async function undoOrderStage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(async () => {
    const orderId = String(formData.get("orderId"));
    const { db, order } = await loadPaidOrder(orderId);
    const back = order.fulfilment_status === "shipped" ? "packed" : order.fulfilment_status === "packed" ? "unfulfilled" : null;
    if (!back) throw new Error("Er is geen stap om terug te zetten.");
    try {
      check(await db.from("orders").update({ fulfilment_status: back }).eq("id", order.id), "stap terugzetten");
      if (order.fulfilment_status === "shipped") {
        check(await db.from("shipments").update({ status: "created" }).eq("order_id", order.id).eq("provider", "handmatig"), "zending terugzetten");
      }
    } catch (err) {
      friendlyDbError(err);
    }
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/orders");
    return back === "packed" ? "Teruggezet naar ingepakt." : "Teruggezet naar betaald.";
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
