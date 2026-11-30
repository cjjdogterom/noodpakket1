import { NextResponse } from "next/server";
import { site } from "@/config/site";
import { getCatalog } from "@/lib/catalog";
import { CheckoutError, createCheckout } from "@/lib/checkout/create-checkout";
import { errorResponse, jsonError } from "@/lib/http";
import { findDiscountCode, getOrderStore } from "@/lib/orders/supabase-store";
import { getPaymentGateway } from "@/lib/payments/mollie";
import { buildQuote, PricingError } from "@/lib/pricing/quote";
import { getServiceSupabase } from "@/lib/supabase/server";
import type { CheckoutResponse } from "@/lib/types";
import { parseCheckoutRequest } from "@/lib/validation/checkout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "Ongeldige JSON.");
  }

  const parsed = parseCheckoutRequest(body);
  if (!parsed.success) return jsonError(400, "Controleer je gegevens.", parsed.issues);

  try {
    // Bestelregels (pakket, personen, extra's, abonnement) eerst controleren, zodat een fout in de
    // bestelling altijd een 400 geeft, ook als Supabase/Mollie (nog) niet geconfigureerd zijn.
    buildQuote(parsed.data, getCatalog());

    const db = getServiceSupabase();
    const result: CheckoutResponse = await createCheckout(parsed.data, {
      store: getOrderStore(),
      gateway: getPaymentGateway(),
      catalog: getCatalog(),
      siteUrl: site.url,
      siteName: site.name,
      lookupDiscount: (code) => findDiscountCode(db, code),
    });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof PricingError) return jsonError(400, err.message, { code: err.code });
    if (err instanceof CheckoutError) return jsonError(err.status, err.message);
    return errorResponse(err, "checkout");
  }
}
