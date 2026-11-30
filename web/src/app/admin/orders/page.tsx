import { isConfigured } from "@/lib/env";
import { formatEuro } from "@/lib/money";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Badge, card, formatDate, input, NotConfigured, PageTitle, statusTone, td, TextLink, th } from "../_components/ui";

export const dynamic = "force-dynamic";

const PAYMENT = ["open", "paid", "failed", "expired", "canceled"];
const FULFILMENT = ["unfulfilled", "sent", "shipped", "delivered", "canceled"];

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
      <PageTitle sub="Laatste 200 orders.">Orders</PageTitle>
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
              {["#", "Datum", "Klant", "Totaal", "Betaling", "Fulfilment", ""].map((h) => (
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
                <td className={td}><Badge tone={statusTone(o.payment_status)}>{o.payment_status}</Badge></td>
                <td className={td}><Badge tone={statusTone(o.fulfilment_status)}>{o.fulfilment_status}</Badge></td>
                <td className={td}><TextLink href={`/admin/orders/${o.id}`}>Details</TextLink></td>
              </tr>
            ))}
            {!orders.length ? (
              <tr><td className={td} colSpan={7}>Geen orders gevonden.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
