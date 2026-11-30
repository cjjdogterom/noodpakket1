import { runCron } from "@/lib/cron";
import { sendEmail } from "@/lib/email/send";
import { runFailedPayments } from "@/lib/jobs/failed-payments";
import { getPaymentGateway } from "@/lib/payments/mollie";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Dagelijks: abonnementen die te lang achterstallig zijn pauzeren. */
export function GET(request: Request) {
  return runCron(request, "mislukte-betalingen", () => runFailedPayments(getServiceSupabase(), getPaymentGateway(), sendEmail));
}
