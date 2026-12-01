import { isConfigured } from "@/lib/env";
import { formatEuro } from "@/lib/money";
import { getServiceSupabase } from "@/lib/supabase/server";
import { card, NotConfigured, PageTitle, TextLink } from "./_components/ui";
import { AdminGuide } from "@/components/admin/AdminGuide";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  if (!isConfigured("supabase")) {
    return (
      <>
        <PageTitle>Overzicht</PageTitle>
        <AdminGuide dbReady={false} />
        <NotConfigured />
      </>
    );
  }
  const db = getServiceSupabase();
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const [paid30, toShip, failedSteps, stock, subs, leads, visits] = await Promise.all([
    db.from("orders").select("total_cents").eq("payment_status", "paid").eq("kind", "shop").gte("paid_at", since),
    db.from("orders").select("id", { count: "exact", head: true }).eq("payment_status", "paid").in("fulfilment_status", ["unfulfilled", "sent", "packed"]),
    db.from("order_steps").select("order_id", { count: "exact", head: true }).eq("status", "failed"),
    db.from("stock_levels").select("product_id, available, min_stock, expiring_6m").eq("active", true),
    db.from("subscriptions").select("status"),
    db.from("b2b_leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    db.rpc("visit_daily", { p_days: 1 }),
  ]);
  const visitsToday = visits.error ? null : Number((visits.data as Array<{ visitors: number }> | null)?.[0]?.visitors ?? 0);

  const revenue = (paid30.data ?? []).reduce((s, r: { total_cents: number }) => s + r.total_cents, 0);
  const stockRows = (stock.data ?? []) as Array<{ available: number; min_stock: number; expiring_6m: number }>;
  const lowStock = stockRows.filter((r) => r.min_stock > 0 && r.available < r.min_stock).length;
  const expiring = stockRows.filter((r) => r.expiring_6m > 0).length;
  const subRows = (subs.data ?? []) as Array<{ status: string }>;

  const tiles = [
    {
      label: "Unieke bezoekers vandaag",
      value: visitsToday === null ? "–" : String(visitsToday),
      sub: visitsToday === null ? "Database-tabel nog niet aangemaakt" : undefined,
      link: { href: "/admin/bezoekers", label: "Bezoekers" },
    },
    { label: "Omzet laatste 30 dagen (incl. btw)", value: formatEuro(revenue), sub: `${paid30.data?.length ?? 0} betaalde orders` },
    { label: "Nog in te pakken of te verzenden", value: String(toShip.count ?? 0), link: { href: "/admin/orders?stap=inpakken", label: "Verwerken" } },
    { label: "Mislukte vervolgstappen", value: String(failedSteps.count ?? 0), sub: "factuur, fulfilment, mail, abonnement" },
    { label: "Onder minimumvoorraad", value: String(lowStock), link: { href: "/admin/voorraad", label: "Voorraad" } },
    { label: "Producten met batch < 6 mnd houdbaar", value: String(expiring), link: { href: "/admin/batches", label: "Batches" } },
    {
      label: "Abonnementen actief / achterstallig / gepauzeerd",
      value: `${subRows.filter((s) => s.status === "active").length} / ${subRows.filter((s) => s.status === "past_due").length} / ${subRows.filter((s) => s.status === "paused").length}`,
    },
    { label: "Nieuwe zakelijke aanvragen", value: String(leads.count ?? 0) },
  ];

  return (
    <>
      <PageTitle sub="Cijfers komen live uit Supabase.">Overzicht</PageTitle>
      <AdminGuide dbReady />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className={card}>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t.label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{t.value}</p>
            {t.sub ? <p className="mt-1 text-sm text-muted">{t.sub}</p> : null}
            {t.link ? (
              <p className="mt-2 text-sm">
                <TextLink href={t.link.href}>{t.link.label}</TextLink>
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}
