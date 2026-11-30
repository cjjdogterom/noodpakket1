import { isConfigured } from "@/lib/env";
import { formatEuro } from "@/lib/money";
import { getServiceSupabase } from "@/lib/supabase/server";
import { updateProductSettings } from "../actions";
import { ActionForm } from "../_components/ActionForm";
import { Badge, card, formatDate, input, NotConfigured, PageTitle, td, th } from "../_components/ui";

export const dynamic = "force-dynamic";

interface Row {
  id: string;
  name: string;
  price_cents: number;
  vat_rate: number;
  min_stock: number;
  reorder_qty: number;
  supplier: string | null;
  purchase_price_cents: number | null;
  is_dangerous_goods: boolean;
  active: boolean;
}

interface Level {
  product_id: string;
  available: number;
  expiring_6m: number;
  expired: number;
  first_expiry: string | null;
}

/** Marge per stuk: verkoopprijs excl. btw − inkoopprijs excl. btw. Alleen zichtbaar in admin. */
function margin(row: Row) {
  if (row.purchase_price_cents === null || row.price_cents === 0) return null;
  const netSales = Math.round((row.price_cents * 100) / (100 + row.vat_rate));
  return { cents: netSales - row.purchase_price_cents, pct: ((netSales - row.purchase_price_cents) / netSales) * 100 };
}

export default async function AdminStock() {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const db = getServiceSupabase();
  const [products, levels] = await Promise.all([
    db
      .from("products")
      .select("id, name, price_cents, vat_rate, min_stock, reorder_qty, supplier, purchase_price_cents, is_dangerous_goods, active")
      .order("category")
      .order("name"),
    db.from("stock_levels").select("product_id, available, expiring_6m, expired, first_expiry"),
  ]);
  const rows = (products.data ?? []) as Row[];
  const levelOf = new Map(((levels.data ?? []) as Level[]).map((l) => [l.product_id, l]));

  return (
    <>
      <PageTitle sub="Voorraad telt alleen niet-verlopen batches. Inkoopprijzen zijn excl. btw en alleen hier zichtbaar.">
        Voorraad
      </PageTitle>
      {products.error ? <p className="text-co">Fout: {products.error.message}</p> : null}
      <div className={`${card} overflow-x-auto p-0`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {["Product", "Beschikbaar", "< 6 mnd", "Verlopen", "Eerste THT", "Marge", "Instellingen"].map((h) => (
                <th key={h} className={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const l = levelOf.get(r.id);
              const low = r.min_stock > 0 && (l?.available ?? 0) < r.min_stock;
              const m = margin(r);
              return (
                <tr key={r.id}>
                  <td className={td}>
                    <b>{r.name}</b>
                    <div className="text-xs text-muted">{r.id} · {formatEuro(r.price_cents)} incl. {r.vat_rate}%</div>
                    {r.is_dangerous_goods ? <Badge tone="warn">gevaarlijke goederen</Badge> : null}
                  </td>
                  <td className={td}>{low ? <Badge tone="bad">{l?.available ?? 0}</Badge> : (l?.available ?? 0)}</td>
                  <td className={td}>{l?.expiring_6m ? <Badge tone="warn">{l.expiring_6m}</Badge> : 0}</td>
                  <td className={td}>{l?.expired ? <Badge tone="bad">{l.expired}</Badge> : 0}</td>
                  <td className={td}>{formatDate(l?.first_expiry)}</td>
                  <td className={td}>{m ? `${formatEuro(m.cents)} (${m.pct.toFixed(0)}%)` : "-"}</td>
                  <td className={td}>
                    <ActionForm action={updateProductSettings} submitLabel="Opslaan" className="flex flex-wrap items-end gap-2 text-xs">
                      <input type="hidden" name="productId" value={r.id} />
                      <label className="flex flex-col">Min.<input name="minStock" type="number" min={0} defaultValue={r.min_stock} className={`${input} w-16`} /></label>
                      <label className="flex flex-col">Bestel<input name="reorderQty" type="number" min={0} defaultValue={r.reorder_qty} className={`${input} w-16`} /></label>
                      <label className="flex flex-col">Inkoop € ex<input name="purchasePrice" inputMode="decimal" defaultValue={r.purchase_price_cents !== null ? (r.purchase_price_cents / 100).toFixed(2) : ""} className={`${input} w-20`} /></label>
                      <label className="flex flex-col">Leverancier<input name="supplier" defaultValue={r.supplier ?? ""} className={`${input} w-28`} /></label>
                      <label className="flex items-center gap-1"><input type="checkbox" name="dangerous" defaultChecked={r.is_dangerous_goods} /> GG</label>
                    </ActionForm>
                  </td>
                </tr>
              );
            })}
            {!rows.length ? <tr><td className={td} colSpan={7}>Nog geen producten. Draai eerst de seed (zie docs/setup.md).</td></tr> : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
