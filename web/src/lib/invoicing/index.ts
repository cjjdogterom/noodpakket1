import { env } from "@/lib/env";
import { ConsoleInvoicing } from "./console";
import { MoneybirdInvoicing } from "./moneybird";
import type { InvoicingAdapter } from "./types";

export type { InvoicingAdapter } from "./types";

/** Kies het boekhoudpakket via INVOICING_PROVIDER (console | moneybird). */
export function getInvoicingAdapter(): InvoicingAdapter {
  return env.invoicingProvider() === "moneybird" ? new MoneybirdInvoicing() : new ConsoleInvoicing();
}
