import { formatEuro } from "@/lib/money";
import type { OrderRecord } from "@/lib/orders/store";
import type { InvoicingAdapter } from "./types";

/** Logt de factuurgegevens. Standaard zolang Moneybird niet gekoppeld is. */
export class ConsoleInvoicing implements InvoicingAdapter {
  readonly name = "console";

  async createInvoice(order: OrderRecord) {
    console.info(
      `[facturatie:console] order #${order.orderNumber}: totaal ${formatEuro(order.totalCents)}, ` +
        `btw 9% ${formatEuro(order.vat9Cents)}, btw 21% ${formatEuro(order.vat21Cents)}`,
    );
    return { reference: `console-${order.orderNumber}` };
  }
}
