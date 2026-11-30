import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { shipmentEmail } from "@/emails/customer";
import { sendEmail } from "@/lib/email/send";
import { env } from "@/lib/env";
import { errorResponse, jsonError } from "@/lib/http";
import { check, getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Generiek statusbericht van de fulfilmentpartner ("verzonden", "geleverd").
 * Elke partner heeft een eigen formaat: vertaal dat in de adapter of via een kleine
 * mapping hiervoor. Beveiligd met de header `x-webhook-secret: FULFILMENT_WEBHOOK_SECRET`.
 */
const schema = z.object({
  orderId: z.uuid(),
  provider: z.string().min(1).max(40).default("onbekend"),
  reference: z.string().max(120).optional(),
  status: z.enum(["shipped", "delivered", "returned"]),
  carrier: z.string().max(60).optional(),
  trackingCode: z.string().max(120).optional(),
  trackingUrl: z.url().optional(),
});

function authorized(request: Request): boolean | null {
  const secret = env.fulfilmentWebhookSecret();
  if (!secret) return null;
  const given = Buffer.from(request.headers.get("x-webhook-secret") ?? "");
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function POST(request: Request) {
  const auth = authorized(request);
  if (auth === null) return jsonError(503, "FULFILMENT_WEBHOOK_SECRET is niet ingesteld.");
  if (!auth) return jsonError(401, "Niet geautoriseerd.");

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Ongeldig bericht.", parsed.error.issues);
  const msg = parsed.data;

  try {
    const db = getServiceSupabase();
    const order = check(
      await db.from("orders").select("id, order_number, first_name, email").eq("id", msg.orderId).maybeSingle(),
      "order lezen",
    ) as { id: string; order_number: number; first_name: string; email: string } | null;
    if (!order) return jsonError(404, "Onbekende order.");

    const now = new Date().toISOString();
    const reference = msg.reference ?? `${msg.provider}-${order.order_number}`;
    const shipment = check(
      await db
        .from("shipments")
        .upsert(
          {
            order_id: order.id,
            provider: msg.provider,
            external_ref: reference,
            carrier: msg.carrier ?? null,
            tracking_code: msg.trackingCode ?? null,
            tracking_url: msg.trackingUrl ?? null,
            status: msg.status,
            ...(msg.status === "shipped" ? { shipped_at: now } : {}),
            ...(msg.status === "delivered" ? { delivered_at: now } : {}),
          },
          { onConflict: "provider,external_ref" },
        )
        .select("id, tracking_mail_sent_at")
        .single(),
      "zending opslaan",
    ) as { id: string; tracking_mail_sent_at: string | null };

    const fulfilmentStatus = msg.status === "returned" ? "canceled" : msg.status;
    check(await db.from("orders").update({ fulfilment_status: fulfilmentStatus }).eq("id", order.id), "orderstatus");

    if (msg.status === "shipped" && !shipment.tracking_mail_sent_at) {
      const mail = shipmentEmail({ firstName: order.first_name, orderNumber: order.order_number }, msg.trackingUrl ?? null, msg.carrier ?? null);
      await sendEmail({ to: order.email, ...mail, idempotencyKey: `shipment-${shipment.id}` });
      check(await db.from("shipments").update({ tracking_mail_sent_at: now }).eq("id", shipment.id), "track-and-trace markeren");
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err, "webhook:fulfilment");
  }
}
