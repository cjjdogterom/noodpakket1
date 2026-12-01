import { NextResponse } from "next/server";
import { z } from "zod";
import { withdrawalConfirmationEmail } from "@/emails/customer";
import { withdrawalOwnerEmail } from "@/emails/owner";
import { env, isConfigured } from "@/lib/env";
import { jsonError } from "@/lib/http";
import { sendEmail } from "@/lib/email/send";
import { site } from "@/config/site";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  orderNumber: z.coerce.number().int().min(1).max(10_000_000),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  name: z.string().trim().min(1).max(80),
  scope: z.enum(["alles", "deel"]),
  items: z.string().trim().max(500).optional(),
  note: z.string().trim().max(1000).optional(),
  website: z.string().optional(),
});

/**
 * Functie "Overeenkomst ontbinden" (art. 6:230oa BW). Controleert dat bestelnummer en e-mailadres
 * bij elkaar horen, stuurt de klant direct een ontvangstbevestiging en meldt het bij de eigenaar.
 */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Vul je bestelnummer, e-mailadres en naam in.");
  const v = parsed.data;
  if (v.website) return NextResponse.json({ ok: true }); // onzichtbaar veld: bot
  if (!isConfigured("supabase")) return jsonError(503, `Dit lukt nu even niet. Mail je ontbinding naar ${site.email}.`);

  const { data: order, error } = await getServiceSupabase()
    .from("orders")
    .select("id, order_number, email, payment_status")
    .eq("order_number", v.orderNumber)
    .maybeSingle<{ id: string; order_number: number; email: string; payment_status: string }>();
  if (error) return jsonError(503, `Dit lukt nu even niet. Mail je ontbinding naar ${site.email}.`);
  if (!order || order.email.toLowerCase() !== v.email) {
    return jsonError(404, "We vinden geen bestelling met dit nummer en e-mailadres. Controleer je orderbevestiging.");
  }

  const receivedAt = new Date().toISOString();
  const scope = v.scope === "alles" ? "de hele bestelling" : `een deel: ${v.items || "niet opgegeven"}`;
  try {
    await sendEmail({
      to: order.email,
      ...withdrawalConfirmationEmail({ name: v.name, orderNumber: order.order_number, scope, receivedAt }),
      idempotencyKey: `withdrawal-${order.id}-${receivedAt.slice(0, 16)}`,
    });
  } catch (err) {
    console.error("[ontbinden] bevestiging aan klant mislukt", err instanceof Error ? err.message : err);
    return jsonError(503, `Je verzoek kon niet worden bevestigd. Mail je ontbinding naar ${site.email}.`);
  }
  const owner = env.orderNotifyEmail();
  if (owner) {
    try {
      await sendEmail({
        to: owner,
        replyTo: order.email,
        ...withdrawalOwnerEmail({
          orderId: order.id,
          orderNumber: order.order_number,
          name: v.name,
          email: order.email,
          scope,
          note: v.note || null,
          receivedAt,
        }),
      });
    } catch (err) {
      console.error("[ontbinden] melding aan eigenaar mislukt", err instanceof Error ? err.message : err);
    }
  }
  return NextResponse.json({ ok: true, receivedAt });
}
