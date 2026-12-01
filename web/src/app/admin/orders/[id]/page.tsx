import { notFound } from "next/navigation";
import { isConfigured } from "@/lib/env";
import { formatEuro } from "@/lib/money";
import { getOrderStore } from "@/lib/orders/supabase-store";
import { getServiceSupabase } from "@/lib/supabase/server";
import { products } from "@/data/catalog";
import { refundOrder, retryOrderSteps } from "../../actions";
import { ActionForm } from "../../_components/ActionForm";
import { OrderFlow } from "../../_components/OrderFlow";
import { OrderManage } from "../../_components/OrderManage";
import { Badge, card, formatDate, input, NotConfigured, PageTitle, statusTone, td, TextLink, th } from "../../_components/ui";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const order = await getOrderStore().getOrder(id);
  if (!order) notFound();

  const db = getServiceSupabase();
  const [steps, shipments, movements, subscription] = await Promise.all([
    db.from("order_steps").select("step, status, attempts, result, last_error, updated_at").eq("order_id", id),
    db.from("shipments").select("provider, external_ref, carrier, tracking_url, status, shipped_at, delivered_at").eq("order_id", id),
    db
      .from("inventory_movements")
      .select("id, product_id, quantity, kind, product_batches(batch_code, expires_on)")
      .eq("order_id", id)
      .order("id"),
    db.from("subscriptions").select("id, status, plan_id, mollie_subscription_id, next_replacement_at, failed_payment_count").eq("origin_order_id", id).maybeSingle(),
  ]);

  const stepRows = (steps.data ?? []) as Array<{ step: string; status: string; attempts: number; result: string | null; last_error: string | null; updated_at: string }>;
  const shipmentRows = (shipments.data ?? []) as Array<{ provider: string; external_ref: string | null; carrier: string | null; tracking_url: string | null; status: string; shipped_at: string | null; delivered_at: string | null }>;
  const movementRows = (movements.data ?? []) as unknown as Array<{ id: number; product_id: string; quantity: number; kind: string; product_batches: { batch_code: string; expires_on: string | null } | null }>;
  const sub = subscription.data as null | { status: string; plan_id: string; mollie_subscription_id: string | null; next_replacement_at: string; failed_payment_count: number };

  // Pakbon: alle onderdelen van alle regels (pakket + extra's) bij elkaar opgeteld.
  const packingList = new Map<string, number>();
  for (const item of order.items) {
    for (const c of item.components) packingList.set(c.productId, (packingList.get(c.productId) ?? 0) + c.quantity * item.quantity);
  }
  const productName = (id: string) => products.find((p) => p.id === id)?.name ?? id;

  return (
    <>
      <p className="mb-2 text-sm"><TextLink href="/admin/orders">← Alle orders</TextLink></p>
      <PageTitle sub={`Aangemaakt ${formatDate(order.createdAt, true)} · Mollie ${order.molliePaymentId ?? "-"}`}>
        Order #{order.orderNumber} {order.kind === "replacement" ? "(vervanging)" : ""}
      </PageTitle>

      <OrderFlow
        orderId={order.id}
        paymentStatus={order.paymentStatus}
        fulfilmentStatus={order.fulfilmentStatus}
        paidAt={order.paidAt}
        shippedAt={shipmentRows.find((s) => s.shipped_at)?.shipped_at ?? null}
        email={order.email}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className={card}>
          <h2 className="mb-2 font-semibold">Klant & adres</h2>
          <p className="text-sm">
            {order.firstName} {order.lastName}<br />
            {order.email}{order.phone ? <><br />{order.phone}</> : null}<br />
            {order.street} {order.houseNumber}<br />
            {order.postalCode} {order.city} ({order.country})
          </p>
        </div>
        <div className={card}>
          <h2 className="mb-2 font-semibold">Status</h2>
          <p className="flex flex-wrap gap-2 text-sm">
            <Badge tone={statusTone(order.paymentStatus)}>betaling: {order.paymentStatus}</Badge>
            <Badge tone={statusTone(order.fulfilmentStatus)}>fulfilment: {order.fulfilmentStatus}</Badge>
          </p>
          <p className="mt-2 text-sm text-muted">Betaald: {formatDate(order.paidAt, true)}</p>
          <p className="text-sm text-muted">Factuur: {order.invoiceRef ?? "-"} · Fulfilment: {order.fulfilmentRef ?? "-"}</p>
          {sub ? (
            <p className="mt-2 text-sm">
              Abonnement {sub.plan_id}: <Badge tone={statusTone(sub.status)}>{sub.status}</Badge>
              <br />
              <span className="text-muted">Volgende vervanging {formatDate(sub.next_replacement_at)} · mislukte incasso&apos;s {sub.failed_payment_count}</span>
            </p>
          ) : null}
        </div>
        <div className={card}>
          <h2 className="mb-2 font-semibold">Bedragen</h2>
          <dl className="grid grid-cols-2 gap-y-1 text-sm">
            <dt className="text-muted">Subtotaal</dt><dd className="text-right">{formatEuro(order.subtotalCents)}</dd>
            <dt className="text-muted">Korting {order.discountCode ? `(${order.discountCode})` : ""}</dt><dd className="text-right">−{formatEuro(order.discountCents)}</dd>
            <dt className="text-muted">Verzending</dt><dd className="text-right">{formatEuro(order.shippingCents)}</dd>
            <dt className="font-semibold">Totaal</dt><dd className="text-right font-semibold">{formatEuro(order.totalCents)}</dd>
            <dt className="text-muted">btw 9%</dt><dd className="text-right">{formatEuro(order.vat9Cents)}</dd>
            <dt className="text-muted">btw 21%</dt><dd className="text-right">{formatEuro(order.vat21Cents)}</dd>
            <dt className="text-muted">Terugbetaald</dt><dd className="text-right">{formatEuro(order.refundedCents)}</dd>
          </dl>
        </div>
      </div>

      <section className={`${card} mt-4`}>
        <h2 className="mb-2 font-semibold">Pakbon: dit moet in de doos</h2>
        <ul className="grid gap-1 text-sm sm:grid-cols-2">
          {[...packingList.entries()].map(([id, qty]) => (
            <li key={id} className="flex gap-2">
              <span className="tabular w-8 shrink-0 text-right font-semibold">{qty}×</span>
              <span>{productName(id)}</span>
            </li>
          ))}
          {!packingList.size ? <li className="text-muted">Geen onderdelen gevonden.</li> : null}
        </ul>
      </section>

      <section className={`${card} mt-4 overflow-x-auto p-0`}>
        <table className="w-full border-collapse">
          <thead><tr>{["Regel", "Aantal", "Stukprijs", "Totaal", "Weggelaten"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
          <tbody>
            {order.items.map((i, idx) => (
              <tr key={idx}>
                <td className={td}>{i.name}<div className="text-xs text-muted">{i.lineType}: {i.refId}</div></td>
                <td className={td}>{i.quantity}</td>
                <td className={td}>{formatEuro(i.unitPriceCents)}</td>
                <td className={td}>{formatEuro(i.totalCents)}</td>
                <td className={td}>{i.excludedProductIds.join(", ") || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-2 font-semibold">Vervolgstappen</h2>
          <ul className="space-y-1 text-sm">
            {stepRows.map((s) => (
              <li key={s.step}>
                <Badge tone={statusTone(s.status)}>{s.status}</Badge> <b>{s.step}</b> · {s.attempts}× · {formatDate(s.updated_at, true)}
                {s.result ? <span className="text-muted"> · {s.result}</span> : null}
                {s.last_error ? <div className="text-xs text-co">{s.last_error}</div> : null}
              </li>
            ))}
            {!stepRows.length ? <li className="text-muted">Nog geen stappen uitgevoerd.</li> : null}
          </ul>
          {order.paymentStatus === "paid" ? (
            <ActionForm action={retryOrderSteps} submitLabel="Mislukte stappen opnieuw proberen" className="mt-3">
              <input type="hidden" name="orderId" value={order.id} />
            </ActionForm>
          ) : null}
        </section>

        <section className={card}>
          <h2 className="mb-2 font-semibold">Voorraadmutaties (FEFO)</h2>
          <ul className="space-y-1 text-sm">
            {movementRows.map((m) => (
              <li key={m.id}>
                {m.kind === "backorder" ? <Badge tone="bad">backorder</Badge> : null} {m.product_id}: {m.quantity}
                {m.product_batches ? <span className="text-muted"> · batch {m.product_batches.batch_code} (THT {formatDate(m.product_batches.expires_on)})</span> : null}
              </li>
            ))}
            {!movementRows.length ? <li className="text-muted">Nog niets afgeboekt.</li> : null}
          </ul>
          <h2 className="mb-2 mt-4 font-semibold">Zendingen</h2>
          <ul className="space-y-1 text-sm">
            {shipmentRows.map((s, idx) => (
              <li key={idx}>
                <Badge tone={statusTone(s.status)}>{s.status}</Badge> {s.provider} {s.carrier ?? ""} {s.external_ref ?? ""}
                {s.tracking_url ? <> · <a className="underline" href={s.tracking_url}>track &amp; trace</a></> : null}
              </li>
            ))}
            {!shipmentRows.length ? <li className="text-muted">Nog geen zending gemeld.</li> : null}
          </ul>
        </section>
      </div>

      {order.paymentStatus === "paid" && order.molliePaymentId && order.totalCents > order.refundedCents ? (
        <section className={`${card} mt-4`}>
          <h2 className="mb-2 font-semibold">Terugbetalen via Mollie</h2>
          <ActionForm action={refundOrder} submitLabel="Terugbetaling aanmaken" className="flex flex-wrap items-end gap-3 text-sm">
            <input type="hidden" name="orderId" value={order.id} />
            <label className="flex flex-col gap-1">
              Bedrag (€)
              <input name="amount" inputMode="decimal" defaultValue={((order.totalCents - order.refundedCents) / 100).toFixed(2)} className={input} />
            </label>
            <label className="flex flex-col gap-1">
              Reden
              <input name="reason" placeholder="Retour binnen 14 dagen" className={input} />
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="confirm" value="ja" /> Ik weet zeker dat dit bedrag terug moet
            </label>
          </ActionForm>
        </section>
      ) : null}
      <OrderManage
        order={{
          id: order.id,
          orderNumber: order.orderNumber,
          paymentStatus: order.paymentStatus,
          fulfilmentStatus: order.fulfilmentStatus,
          firstName: order.firstName,
          lastName: order.lastName,
          email: order.email,
          phone: order.phone,
          street: order.street,
          houseNumber: order.houseNumber,
          postalCode: order.postalCode,
          city: order.city,
          country: order.country,
        }}
      />
    </>
  );
}
