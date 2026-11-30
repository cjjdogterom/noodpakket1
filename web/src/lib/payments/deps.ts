import { site } from "@/config/site";
import { sendEmail } from "@/lib/email/send";
import { getFulfilmentAdapter } from "@/lib/fulfilment";
import { getInvoicingAdapter } from "@/lib/invoicing";
import { getOrderStore } from "@/lib/orders/supabase-store";
import { getPaymentGateway } from "./mollie";
import type { PaymentDeps } from "./post-payment";

/** Productie-afhankelijkheden. Gooit ConfigError als Supabase of Mollie niet ingesteld is. */
export function getPaymentDeps(): PaymentDeps {
  return {
    gateway: getPaymentGateway(),
    store: getOrderStore(),
    fulfilment: getFulfilmentAdapter(),
    invoicing: getInvoicingAdapter(),
    mailer: sendEmail,
    siteUrl: site.url,
  };
}
