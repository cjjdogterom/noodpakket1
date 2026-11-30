import type { OrderRecord } from "@/lib/orders/store";

/** Adapter naar het boekhoudpakket. Moet idempotent zijn op order.id. */
export interface InvoicingAdapter {
  readonly name: string;
  createInvoice(order: OrderRecord): Promise<{ reference: string }>;
}
