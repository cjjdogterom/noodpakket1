import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { getPaymentDeps } from "@/lib/payments/deps";
import { processMolliePayment } from "@/lib/payments/process-payment";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Mollie stuurt `id=tr_...` (form-encoded). We vertrouwen de payload niet en halen de
 * status zelf op. 200 = verwerkt (of bewust genegeerd); 500 = Mollie probeert het later opnieuw.
 */
export async function POST(request: Request) {
  let paymentId: string | null = null;
  try {
    const text = await request.text();
    paymentId = new URLSearchParams(text).get("id");
    if (!paymentId && text.trim().startsWith("{")) paymentId = (JSON.parse(text) as { id?: string }).id ?? null;
  } catch {
    paymentId = null;
  }
  if (!paymentId) return new NextResponse("missing id", { status: 400 });

  try {
    const result = await processMolliePayment(paymentId, getPaymentDeps());
    if (result.kind === "ignored") console.info(`[webhook:mollie] ${paymentId} genegeerd: ${result.reason}`);
    if (result.kind !== "ignored" && result.retry) return new NextResponse("retry", { status: 500 });
    return new NextResponse("ok", { status: 200 });
  } catch (err) {
    return errorResponse(err, `webhook:mollie ${paymentId}`);
  }
}
