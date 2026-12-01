import { isConfigured } from "@/lib/env";
import { formatEuro } from "@/lib/money";
import { getServiceSupabase } from "@/lib/supabase/server";
import { deleteStaleUnpaidOrders } from "../actions";
import { ActionForm } from "../_components/ActionForm";
import { orderStage, STAGE_FILTERS, STAGE_LABEL, type OrderStage } from "@/lib/orders/flow";
import Link from "next/link";
import { Badge, card, formatDate, input, NotConfigured, PageTitle, statusTone, td, TextLink, th } from "../_components/ui";

export const dynamic = "force-dynamic";

const PAYMENT = ["open", "paid", "failed", "expired", "canceled"];
const FULFILMENT = ["unfulfilled", "sent", "packed", "shipped", "delivered", "canceled"];

const STAGE_TONE: Record<OrderStage, "good" | "warn" | "bad" | "neutral"> = {
  open: "neutral",
  paid: "warn",
  packed: "warn",
  shipped: "good",
  delivered: "good",
  canceled: "bad",
};

export default async function AdminOrders({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const sp = await searchParams;
  const db = getServiceSupabase();
  let query = db
    .from("orders")
    .select("id, order_number, kind, created_at, first_name, last_name, email, total_cents, refunded_cents, payment_status, fulfilment_status, subscription_plan_id")
    .order("created_at", { ascending: false })
    .limit(200);
  if (sp.status && PAYMENT.includes(sp.status)) query = query.eq("payment_status", sp.status);
  if (sp.fulfilment && FULFILMENT.includes(sp.fulfilment)) query = query.eq("fulfilment_status", sp.fulfilment);
  const stageFilter = sp.stap ? STAGE_FILTERS[sp.stap] : undefined;
  if (stageFilter) query = query.eq("payment_status", "paid").in("fulfilment_status", stageFilter.fulfilment);
  if (sp.q) query = query.ilike("email", `%${sp.q.replace(/[%_]/g, "")}%`);
  const { data, error } = await query;
  const orders = (data ?? []) as Array<{
    id: string;
    order_number: number;
    kind: string;
    created_at: string;
    first_name: string;
    last_name: string;
    email: string;
    total_cents: number;
    refunded_cents: number;
    payment_status: string;
    fulfilment_status: string;
    subscription_plan_id: string | null;
  }>;

  return (
    <>
      <PageTitle sub="Laatste 200 orders. Werk ze af: betaald → ingepakt → verzonden.">Orders</PageTitle>
      {sp.verwijderd ? (
        <p role="status" className="mb-4 rounded-lg bg-sage px-3 py-2 text-sm">Order #{sp.verwijderd} is verwijderd.</p>
      ) : null}
      <nav className="mb-4 flex flex-wrap gap-2 text-sm" aria-label="Verwerkingsstap">
        {[["", "Alle orders"], ...Object.entries(STAGE_FILTERS).map(([k, v]) => [k, v.label])].map(([key, label]) => (
          <Link
            key={key}
            href={key ? `/admin/orders?stap=${key}` : "/admin/orders"}
            className={`rounded-full border px-3 py-1 font-semibold ${
              (sp.stap ?? "") === key ? "border-pine bg-pine text-white" : "border-line bg-white"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <form className="mb-4 flex flex-wrap items-end gap-3 text-sm">
        <label className="flex flex-col gap-1">
          Betaling
          <select name="status" defaultValue={sp.status ?? ""} className={input}>
            <option value="">Alle</option>
            {PAYMENT.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Fulfilment
          <select name="fulfilment" defaultValue={sp.fulfilment ?? ""} className={input}>
            <option value="">Alle</option>
            {FULFILMENT.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          E-mail bevat
          <input name="q" defaultValue={sp.q ?? ""} className={input} />
        </label>
        <button className="rounded-md border border-line bg-white px-3 py-1.5 font-semibold">Filter</button>
      </form>
      {error ? <p className="text-co">Fout: {error.message}</p> : null}
      <div className={`${card} overflow-x-auto p-0`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {["#", "Datum", "Klant", "Totaal", "Stap", "Betaling", ""].map((h) => (
                <th key={h} className={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className={td}>
                  {o.order_number}
                  {o.kind === "replacement" ? <span className="ml-1"><Badge>vervanging</Badge></span> : null}
                  {o.subscription_plan_id ? <span className="ml-1"><Badge tone="good">abonnement</Badge></span> : null}
                </td>
                <td className={td}>{formatDate(o.created_at, true)}</td>
                <td className={td}>
                  {o.first_name} {o.last_name}
                  <div className="text-xs text-muted">{o.email}</div>
                </td>
                <td className={td}>
                  {formatEuro(o.total_cents)}
                  {o.refunded_cents ? <div className="text-xs text-co">−{formatEuro(o.refunded_cents)} terug</div> : null}
                </td>
                <td className={td}>
                  <Badge tone={STAGE_TONE[orderStage(o.payment_status, o.fulfilment_status)]}>
                    {STAGE_LABEL[orderStage(o.payment_status, o.fulfilment_status)]}
                  </Badge>
                </td>
                <td className={td}><Badge tone={statusTone(o.payment_status)}>{o.payment_status}</Badge></td>
                <td className={td}><TextLink href={`/admin/orders/${o.id}`}>Verwerken</TextLink></td>
              </tr>
            ))}
            {!orders.length ? (
              <tr><td className={td} colSpan={7}>Geen orders gevonden.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <details className="mt-6 text-sm">
        <summary className="cursor-pointer font-semibold text-muted">Opruimen: onbetaalde orders</summary>
        <ActionForm action={deleteStaleUnpaidOrders} submitLabel="Onbetaalde orders ouder dan 1 dag verwijderen" className="mt-3 flex flex-wrap items-center gap-3">
          <p className="w-full text-xs text-muted">
            Verwijdert orders die nooit betaald zijn (open, mislukt, verlopen of geannuleerd), zoals testbestellingen en afgebroken
            betalingen. Betaalde orders blijven altijd staan.
          </p>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="confirm" value="ja" /> Ja, verwijderen
          </label>
        </ActionForm>
      </details>
    </>
  );
}
