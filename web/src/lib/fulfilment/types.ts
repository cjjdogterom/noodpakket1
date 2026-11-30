import { dangerousGoods, handlingNotes } from "@/lib/catalog";
import type { OrderRecord } from "@/lib/orders/store";

export interface FulfilmentOrder {
  orderId: string;
  orderNumber: number;
  kind: OrderRecord["kind"];
  recipient: {
    name: string;
    email: string;
    phone: string | null;
    street: string;
    houseNumber: string;
    postalCode: string;
    city: string;
    country: "NL" | "BE";
  };
  /**
   * Geaggregeerde producten (SKU = product-id) die de deur uit moeten: de pakketinhoud voor het
   * gekozen aantal personen (packageItems) plus de extra's (upsells), opgeteld per SKU.
   */
  items: Array<{ productId: string; quantity: number; isDangerousGoods: boolean; dangerousGoodsNote?: string }>;
  /** True als minstens één item gevaarlijke goederen bevat (vervoerder/LQ-afhandeling). */
  containsDangerousGoods: boolean;
  /** Regels zonder voorraadcomponenten (alleen bij oude orders) en verzendnotities (handlingNotes) ter info voor de picker. */
  notes: string[];
}

/**
 * Adapter naar een fulfilmentpartner. Implementaties moeten idempotent zijn op orderId
 * (geef bij een tweede aanroep dezelfde referentie terug of gooi een herkenbare fout).
 */
export interface FulfilmentAdapter {
  readonly name: string;
  createShipment(order: FulfilmentOrder): Promise<{ reference: string }>;
}

/**
 * @param dangerous product-id → toelichting voor gevaarlijke goederen. Komt bij voorkeur uit
 *   products.is_dangerous_goods in de database; valt terug op de lijst in lib/catalog.
 */
export function toFulfilmentOrder(order: OrderRecord, dangerous: Record<string, string> = dangerousGoods): FulfilmentOrder {
  const totals = new Map<string, number>();
  const notes: string[] = [];
  for (const item of order.items) {
    if (item.lineType === "subscription") continue;
    if (!item.components.length) notes.push(`${item.quantity}× ${item.name} (geen voorraadartikel)`);
    for (const c of item.components) totals.set(c.productId, (totals.get(c.productId) ?? 0) + c.quantity);
  }
  for (const productId of totals.keys()) {
    if (handlingNotes[productId] && !(productId in dangerous)) notes.push(`${productId}: ${handlingNotes[productId]}`);
  }
  const items = [...totals.entries()].map(([productId, quantity]) => ({
    productId,
    quantity,
    isDangerousGoods: productId in dangerous,
    dangerousGoodsNote: dangerous[productId],
  }));
  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    kind: order.kind,
    recipient: {
      name: `${order.firstName} ${order.lastName}`,
      email: order.email,
      phone: order.phone,
      street: order.street,
      houseNumber: order.houseNumber,
      postalCode: order.postalCode,
      city: order.city,
      country: order.country,
    },
    items,
    containsDangerousGoods: items.some((i) => i.isDangerousGoods),
    notes,
  };
}
