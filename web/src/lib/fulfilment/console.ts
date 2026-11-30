import type { FulfilmentAdapter, FulfilmentOrder } from "./types";

/** Logt de zending alleen. Standaard zolang er geen fulfilmentpartner gekoppeld is. */
export class ConsoleFulfilment implements FulfilmentAdapter {
  readonly name = "console";

  async createShipment(order: FulfilmentOrder) {
    console.info(
      `[fulfilment:console] order #${order.orderNumber} (${order.kind}) naar ${order.recipient.name}, ` +
        `${order.recipient.postalCode} ${order.recipient.city}:`,
      order.items.map((i) => `${i.quantity}× ${i.productId}`).join(", "),
      order.notes.length ? `| notities: ${order.notes.join("; ")}` : "",
      order.containsDangerousGoods
        ? `| GEVAARLIJKE GOEDEREN: ${order.items.filter((i) => i.isDangerousGoods).map((i) => i.productId).join(", ")}`
        : "",
    );
    return { reference: `console-${order.orderNumber}` };
  }
}
