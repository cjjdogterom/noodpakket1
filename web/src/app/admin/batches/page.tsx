import { isConfigured } from "@/lib/env";
import { formatEuro } from "@/lib/money";
import { getServiceSupabase } from "@/lib/supabase/server";
import { receiveBatch, writeOffBatch } from "../actions";
import { ActionForm } from "../_components/ActionForm";
import { Badge, card, formatDate, input, NotConfigured, PageTitle, td, th } from "../_components/ui";

export const dynamic = "force-dynamic";

interface BatchRow {
  id: string;
  product_id: string;
  batch_code: string;
  expires_on: string | null;
  quantity_received: number;
  quantity_available: number;
  purchase_price_cents: number | null;
  received_at: string;
  products: { name: string } | null;
}

export default async function AdminBatches({ searchParams }: { searchParams: Promise<{ alle?: string }> }) {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const { alle } = await searchParams;
  const db = getServiceSupabase();
  let query = db
    .from("product_batches")
    .select("id, product_id, batch_code, expires_on, quantity_received, quantity_available, purchase_price_cents, received_at, products(name)")
    .order("expires_on", { ascending: true, nullsFirst: false })
    .limit(500);
  if (!alle) query = query.gt("quantity_available", 0);
  const [batches, products] = await Promise.all([query, db.from("products").select("id, name").order("name")]);
  const rows = (batches.data ?? []) as unknown as BatchRow[];
  const productList = (products.data ?? []) as Array<{ id: string; name: string }>;
  const today = new Date().toISOString().slice(0, 10);
  const sixMonths = new Date(Date.now() + 182 * 86_400_000).toISOString().slice(0, 10);

  return (
    <>
      <PageTitle sub="Gesorteerd op houdbaarheid: de bovenste batch gaat als eerste de deur uit (FEFO).">Batches</PageTitle>

      <section className={`${card} mb-6`}>
        <h2 className="mb-3 font-semibold">Batch ontvangen</h2>
        <ActionForm action={receiveBatch} submitLabel="Inboeken" className="flex flex-wrap items-end gap-3 text-sm">
          <label className="flex flex-col gap-1">
            Product
            <select name="productId" required className={input}>
              {productList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1">Batch-/lotcode<input name="batchCode" required className={input} /></label>
          <label className="flex flex-col gap-1">THT (leeg = onbeperkt)<input name="expiresOn" type="date" className={input} /></label>
          <label className="flex flex-col gap-1">Aantal<input name="quantity" type="number" min={1} required className={`${input} w-24`} /></label>
          <label className="flex flex-col gap-1">Inkoop € excl. btw/st.<input name="purchasePrice" inputMode="decimal" className={`${input} w-24`} /></label>
          <label className="flex flex-col gap-1">Notitie<input name="notes" className={input} /></label>
        </ActionForm>
      </section>

      <p className="mb-2 text-sm">
        {alle ? <a className="underline" href="/admin/batches">Alleen batches met voorraad</a> : <a className="underline" href="/admin/batches?alle=1">Ook lege batches tonen</a>}
      </p>
      <div className={`${card} overflow-x-auto p-0`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>{["Product", "Batch", "THT", "Beschikbaar", "Inkoop/st.", "Ontvangen", ""].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((b) => {
              const expired = b.expires_on !== null && b.expires_on <= today;
              const soon = !expired && b.expires_on !== null && b.expires_on <= sixMonths;
              return (
                <tr key={b.id}>
                  <td className={td}>{b.products?.name ?? b.product_id}</td>
                  <td className={td}>{b.batch_code}</td>
                  <td className={td}>
                    {formatDate(b.expires_on)} {expired ? <Badge tone="bad">verlopen</Badge> : soon ? <Badge tone="warn">&lt; 6 mnd</Badge> : null}
                  </td>
                  <td className={td}>{b.quantity_available} / {b.quantity_received}</td>
                  <td className={td}>{b.purchase_price_cents !== null ? formatEuro(b.purchase_price_cents) : "-"}</td>
                  <td className={td}>{formatDate(b.received_at)}</td>
                  <td className={td}>
                    {b.quantity_available > 0 ? (
                      <ActionForm action={writeOffBatch} submitLabel="Afschrijven" className="text-xs">
                        <input type="hidden" name="batchId" value={b.id} />
                        <input type="hidden" name="reason" value={expired ? "verlopen" : "afgeschreven via admin"} />
                      </ActionForm>
                    ) : null}
                  </td>
                </tr>
              );
            })}
            {!rows.length ? <tr><td className={td} colSpan={7}>Geen batches.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
