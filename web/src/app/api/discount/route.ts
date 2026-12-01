import { NextResponse } from "next/server";
import { z } from "zod";
import { getCatalog } from "@/lib/catalog";
import { isConfigured } from "@/lib/env";
import { errorResponse, jsonError } from "@/lib/http";
import { formatEuro } from "@/lib/money";
import { findDiscountCode } from "@/lib/orders/supabase-store";
import { buildQuote, PricingError } from "@/lib/pricing/quote";
import { getServiceSupabase } from "@/lib/supabase/server";
import { checkoutLinesSchema } from "@/lib/validation/checkout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bodySchema = z.object({
  code: z.string().trim().min(1).max(40),
  lines: checkoutLinesSchema,
});

export interface DiscountCheckResponse {
  code: string;
  /** Wat de code doet, bijv. "10%" of "€ 5,00". */
  label: string;
  discountCents: number;
  subtotalCents: number;
  totalCents: number;
}

/**
 * Controleert een kortingscode voor de huidige winkelwagen en rekent uit hoeveel korting het geeft.
 * Er wordt niets opgeslagen of verzilverd; dat gebeurt pas bij een betaalde bestelling.
 */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "Vul een kortingscode in.");
  if (!isConfigured("supabase")) return jsonError(503, "Kortingscodes kunnen nu niet worden gecontroleerd. Probeer het later opnieuw.");

  try {
    const discount = await findDiscountCode(getServiceSupabase(), parsed.data.code);
    if (!discount) return jsonError(404, "Deze kortingscode bestaat niet of is verlopen.");
    const quote = buildQuote({ lines: parsed.data.lines }, getCatalog(), discount);
    if (quote.discountCents <= 0) return jsonError(422, "Deze kortingscode geeft geen korting op je bestelling.");
    const body: DiscountCheckResponse = {
      code: discount.code,
      label: discount.percentOff ? `${discount.percentOff}%` : formatEuro(discount.amountOffCents ?? 0),
      discountCents: quote.discountCents,
      subtotalCents: quote.subtotalCents,
      totalCents: quote.totalCents,
    };
    return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof PricingError) return jsonError(400, err.message);
    return errorResponse(err, "discount");
  }
}
