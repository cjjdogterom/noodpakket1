import { ConfigError, env } from "@/lib/env";
import type { FulfilmentAdapter, FulfilmentOrder } from "./types";

/**
 * STUB voor Monta (https://developer.monta.nl). Nog niet tegen de echte API getest:
 * de eigenaar moet eerst een contract en API-gegevens hebben. De payload-opbouw staat
 * klaar; zet `FULFILMENT_PROVIDER=monta` pas als deze adapter is afgemaakt en getest
 * tegen de Monta-testomgeving.
 */
export class MontaFulfilment implements FulfilmentAdapter {
  readonly name = "monta";

  buildPayload(order: FulfilmentOrder) {
    return {
      WebshopOrderId: String(order.orderNumber),
      Reference: order.orderId,
      Origin: "webshop",
      ConsumerDetails: {
        DeliveryAddress: {
          FirstName: order.recipient.name,
          Street: order.recipient.street,
          HouseNumber: order.recipient.houseNumber,
          PostalCode: order.recipient.postalCode,
          City: order.recipient.city,
          CountryCode: order.recipient.country,
          EmailAddress: order.recipient.email,
          PhoneNumber: order.recipient.phone ?? undefined,
        },
      },
      Lines: order.items.map((i) => ({ Sku: i.productId, OrderedQuantity: i.quantity })),
      // Gevaarlijke goederen: Monta/vervoerder moet LQ-afhandeling inrichten (velden afstemmen met Monta).
      ContainsDangerousGoods: order.containsDangerousGoods,
      Comment:
        [...order.notes, ...order.items.filter((i) => i.isDangerousGoods).map((i) => `GEVAARLIJK: ${i.productId} – ${i.dangerousGoodsNote}`)]
          .join("\n") || undefined,
    };
  }

  async createShipment(order: FulfilmentOrder): Promise<{ reference: string }> {
    if (!env.montaApiUser() || !env.montaApiPassword()) {
      throw new ConfigError(["MONTA_API_USER", "MONTA_API_PASSWORD"]);
    }
    // TODO(eigenaar + backend): POST naar de Monta-orders-endpoint met basic auth en
    // this.buildPayload(order); referentie = WebshopOrderId. Bewust niet geactiveerd.
    void this.buildPayload(order);
    throw new Error("MontaFulfilment is nog een stub: koppeling nog niet afgerond.");
  }
}
