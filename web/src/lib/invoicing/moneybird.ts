import { ConfigError, env } from "@/lib/env";
import type { OrderRecord } from "@/lib/orders/store";
import type { InvoicingAdapter } from "./types";

/**
 * STUB voor Moneybird (https://developer.moneybird.com). Nog niet tegen de echte API getest.
 *
 * Afmaken vereist:
 *  1. Contact zoeken/aanmaken (POST /api/v2/{administratie}/contacts.json).
 *  2. De tax_rate_id's voor 9% en 21% opzoeken (GET /tax_rates.json) en in env zetten.
 *  3. Verkoopfactuur aanmaken met per orderregel de bruto-bedragen per btw-tarief
 *     (prices_are_incl_tax: true), daarna /send_invoice met delivery_method "Manual"
 *     of "Email". Gebruik reference = ordernummer zodat dubbel aanmaken te detecteren is.
 */
export class MoneybirdInvoicing implements InvoicingAdapter {
  readonly name = "moneybird";

  buildInvoiceDetails(order: OrderRecord) {
    const details: Array<{ description: string; price: string; amount: string; vat: 9 | 21 }> = [];
    for (const item of order.items) {
      if (item.gross9Cents) details.push({ description: `${item.name} (9%)`, price: (item.gross9Cents / 100).toFixed(2), amount: "1", vat: 9 });
      if (item.gross21Cents) details.push({ description: `${item.name} (21%)`, price: (item.gross21Cents / 100).toFixed(2), amount: "1", vat: 21 });
    }
    return details;
  }

  async createInvoice(order: OrderRecord): Promise<{ reference: string }> {
    if (!env.moneybirdToken() || !env.moneybirdAdministrationId()) {
      throw new ConfigError(["MONEYBIRD_API_TOKEN", "MONEYBIRD_ADMINISTRATION_ID"]);
    }
    void this.buildInvoiceDetails(order);
    throw new Error("MoneybirdInvoicing is nog een stub: koppeling nog niet afgerond.");
  }
}
