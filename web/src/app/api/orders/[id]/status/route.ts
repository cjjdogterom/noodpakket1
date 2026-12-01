import { NextResponse } from "next/server";
import { isConfigured } from "@/lib/env";
import { errorResponse, jsonError } from "@/lib/http";
import { getOrderStore } from "@/lib/orders/supabase-store";
import { getPaymentDeps } from "@/lib/payments/deps";
import { processMolliePayment } from "@/lib/payments/process-payment";
import type { OrderStatusResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Alleen de betaalstatus; nooit persoonsgegevens. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return jsonError(404, "Onbekende bestelling.");

  try {
    const store = getOrderStore();
    let order = await store.getOrder(id);
    if (!order) return jsonError(404, "Onbekende bestelling.");

    // Vangnet als de webhook (nog) niet is aangekomen, bijv. lokaal op localhost:
    // haal de status zelf bij Mollie op. Idempotent, dus veilig om vaker te doen.
    if (order.paymentStatus === "open" && order.molliePaymentId && isConfigured("mollie")) {
      try {
        await processMolliePayment(order.molliePaymentId, getPaymentDeps());
        order = (await store.getOrder(id)) ?? order;
      } catch (err) {
        console.error(`[order-status] synchroniseren met Mollie mislukt voor ${id}`, err);
      }
    }

    const body: OrderStatusResponse = { status: order.paymentStatus, orderNumber: order.orderNumber };
    return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return errorResponse(err, "order-status");
  }
}
