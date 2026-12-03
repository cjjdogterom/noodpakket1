import { isConfigured } from "@/lib/env";
import { amsterdamDay } from "@/lib/analytics/visitor";
import { getServiceSupabase } from "@/lib/supabase/server";
import { card, NotConfigured, PageTitle, td, th } from "../_components/ui";

export const dynamic = "force-dynamic";

interface Daily {
  day: string;
  visitors: number;
  pageviews: number;
}

const PAGE_NAMES: Record<string, string> = {
  "/": "Homepage",
  "/pakket": "Pakket",
  "/winkelwagen": "Winkelwagen",
  "/afrekenen": "Afrekenen",
  "/bedankt": "Bedankt (betaald)",
  "/faq": "Vragen",
  "/zakelijk": "Zakelijk",
  "/contact": "Contact",
  "/voorwaarden": "Voorwaarden",
  "/privacy": "Privacy",
  "/retour": "Retourneren",
};

/** Laatste 30 dagen, ook dagen zonder bezoek (dan 0). */
function fillDays(rows: Daily[], days: number): Daily[] {
  const map = new Map(rows.map((r) => [r.day, r]));
  const out: Daily[] = [];
  const today = new Date(`${amsterdamDay()}T12:00:00Z`);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86_400_000).toISOString().slice(0, 10);
    out.push(map.get(d) ?? { day: d, visitors: 0, pageviews: 0 });
  }
  return out;
}

export default async function AdminVisitors() {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const db = getServiceSupabase();
  const [daily, pages, refs, cities, devices, sources] = await Promise.all([
    db.rpc("visit_daily", { p_days: 30 }),
    db.rpc("visit_top_pages", { p_days: 30, p_limit: 12 }),
    db.rpc("visit_top_referrers", { p_days: 30, p_limit: 10 }),
    db.rpc("visit_top_cities", { p_days: 30, p_limit: 12 }),
    db.rpc("visit_devices", { p_days: 30 }),
    db.rpc("visit_top_sources", { p_days: 30, p_limit: 10 }),
  ]);
  // De uitgebreide cijfers bestaan pas na migratie 20261203000008.
  const detailsReady = !cities.error && !devices.error && !sources.error;
  const topCities = (cities.data ?? []) as Array<{ city: string; country: string; visitors: number }>;
  const deviceRows = (devices.data ?? []) as Array<{ device: string; visitors: number }>;
  const sourceRows = (sources.data ?? []) as Array<{ source: string; visitors: number }>;
  const deviceTotal = deviceRows.reduce((s, d) => s + Number(d.visitors), 0);

  if (daily.error) {
    return (
      <>
        <PageTitle>Bezoekers</PageTitle>
        <div className={card}>
          <p className="font-semibold">Het tellen van bezoekers staat nog niet aan in de database.</p>
          <p className="mt-1 text-sm text-muted">
            Draai eenmalig <code>web/supabase/migrations/20261201000005_page_views.sql</code> in de Supabase SQL Editor. Daarna verschijnen hier de
            cijfers. ({daily.error.message})
          </p>
        </div>
      </>
    );
  }

  const rows = fillDays(
    ((daily.data ?? []) as Array<{ day: string; visitors: number | string; pageviews: number | string }>).map((r) => ({
      day: r.day,
      visitors: Number(r.visitors),
      pageviews: Number(r.pageviews),
    })),
    30,
  );
  const sum = (list: Daily[], key: "visitors" | "pageviews") => list.reduce((s, r) => s + r[key], 0);
  const today = rows[rows.length - 1];
  const last7 = rows.slice(-7);
  const max = Math.max(1, ...rows.map((r) => r.visitors));
  const topPages = (pages.data ?? []) as Array<{ path: string; visitors: number; pageviews: number }>;
  const topRefs = (refs.data ?? []) as Array<{ referrer_host: string; visitors: number }>;
  const fmtDay = (d: string) => new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short" }).format(new Date(`${d}T12:00:00Z`));

  const tiles = [
    { label: "Unieke bezoekers vandaag", value: today.visitors, sub: `${today.pageviews} paginaweergaven` },
    { label: "Laatste 7 dagen", value: sum(last7, "visitors"), sub: `${sum(last7, "pageviews")} paginaweergaven` },
    { label: "Laatste 30 dagen", value: sum(rows, "visitors"), sub: `${sum(rows, "pageviews")} paginaweergaven` },
  ];

  return (
    <>
      <PageTitle sub="Zonder cookies geteld: unieke bezoekers per dag. Iemand die op twee dagen komt, telt twee keer mee. Bots en je eigen admin-bezoeken tellen niet mee.">
        Bezoekers
      </PageTitle>

      <div className="grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className={card}>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t.label}</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums">{t.value}</p>
            <p className="mt-1 text-sm text-muted">{t.sub}</p>
          </div>
        ))}
      </div>

      <section className={`${card} mt-4`}>
        <h2 className="mb-4 font-semibold">Unieke bezoekers per dag (30 dagen)</h2>
        <div className="flex h-44 items-end gap-[3px]" role="img" aria-label="Staafdiagram van unieke bezoekers per dag">
          {rows.map((r) => (
            <div key={r.day} className="group relative flex h-full flex-1 flex-col justify-end">
              <div
                className="w-full rounded-t-[3px] bg-pine/80 transition-colors group-hover:bg-pine"
                style={{ height: `${Math.max((r.visitors / max) * 100, r.visitors ? 3 : 0.8)}%` }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[11px] text-white group-hover:block">
                {fmtDay(r.day)}: {r.visitors}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>{fmtDay(rows[0].day)}</span>
          <span>vandaag</span>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={`${card} overflow-x-auto p-0`}>
          <h2 className="px-5 pt-4 font-semibold">Populairste pagina&apos;s (30 dagen)</h2>
          <table className="mt-2 w-full border-collapse">
            <thead>
              <tr>
                {["Pagina", "Bezoekers", "Weergaven"].map((h) => (
                  <th key={h} className={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topPages.map((p) => (
                <tr key={p.path}>
                  <td className={td}>
                    {PAGE_NAMES[p.path] ?? p.path}
                    {PAGE_NAMES[p.path] ? <span className="ml-1 text-xs text-muted">{p.path}</span> : null}
                  </td>
                  <td className={`${td} tabular-nums`}>{Number(p.visitors)}</td>
                  <td className={`${td} tabular-nums`}>{Number(p.pageviews)}</td>
                </tr>
              ))}
              {!topPages.length ? (
                <tr><td className={td} colSpan={3}>Nog geen bezoeken geteld.</td></tr>
              ) : null}
            </tbody>
          </table>
        </section>

        <section className={`${card} overflow-x-auto p-0`}>
          <h2 className="px-5 pt-4 font-semibold">Waar komen ze vandaan (30 dagen)</h2>
          <table className="mt-2 w-full border-collapse">
            <thead>
              <tr>
                {["Bron", "Bezoekers"].map((h) => (
                  <th key={h} className={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topRefs.map((r) => (
                <tr key={r.referrer_host}>
                  <td className={td}>{r.referrer_host === "direct" ? "Direct (getypt, QR-code of bladwijzer)" : r.referrer_host}</td>
                  <td className={`${td} tabular-nums`}>{Number(r.visitors)}</td>
                </tr>
              ))}
              {!topRefs.length ? (
                <tr><td className={td} colSpan={2}>Nog geen bezoeken geteld.</td></tr>
              ) : null}
            </tbody>
          </table>
        </section>
      </div>
      {detailsReady ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <section className={`${card} overflow-x-auto p-0`}>
            <h2 className="px-5 pt-4 font-semibold">Steden (30 dagen)</h2>
            <p className="px-5 text-xs text-muted">Geschat uit het internetadres; soms de plaats van de provider.</p>
            <table className="mt-2 w-full border-collapse">
              <tbody>
                {topCities.map((c) => (
                  <tr key={`${c.city}-${c.country}`}>
                    <td className={td}>
                      {c.city === "onbekend" ? "Onbekend" : c.city}
                      {c.country && c.country !== "NL" && c.country !== "?" ? <span className="ml-1 text-xs text-muted">{c.country}</span> : null}
                    </td>
                    <td className={`${td} text-right tabular-nums`}>{Number(c.visitors)}</td>
                  </tr>
                ))}
                {!topCities.length ? <tr><td className={td}>Nog geen gegevens.</td></tr> : null}
              </tbody>
            </table>
          </section>

          <section className={`${card} overflow-x-auto p-0`}>
            <h2 className="px-5 pt-4 font-semibold">Apparaat (30 dagen)</h2>
            <table className="mt-2 w-full border-collapse">
              <tbody>
                {deviceRows.map((d) => (
                  <tr key={d.device}>
                    <td className={td}>{d.device === "mobiel" ? "Telefoon" : d.device === "tablet" ? "Tablet" : d.device === "computer" ? "Computer" : "Onbekend"}</td>
                    <td className={`${td} text-right tabular-nums`}>
                      {Number(d.visitors)}
                      <span className="ml-1 text-xs text-muted">{deviceTotal ? `${Math.round((Number(d.visitors) / deviceTotal) * 100)}%` : ""}</span>
                    </td>
                  </tr>
                ))}
                {!deviceRows.length ? <tr><td className={td}>Nog geen gegevens.</td></tr> : null}
              </tbody>
            </table>
          </section>

          <section className={`${card} overflow-x-auto p-0`}>
            <h2 className="px-5 pt-4 font-semibold">Bron uit de link (30 dagen)</h2>
            <p className="px-5 text-xs text-muted">
              Zet <code>?bron=…</code> achter je link, bijv. <code>zonderstroomengas.nl/?bron=whatsapp</code>. De flyer-QR gebruikt{" "}
              <code>?bron=flyer</code>.
            </p>
            <table className="mt-2 w-full border-collapse">
              <tbody>
                {sourceRows.map((s) => (
                  <tr key={s.source}>
                    <td className={td}>{s.source}</td>
                    <td className={`${td} text-right tabular-nums`}>{Number(s.visitors)}</td>
                  </tr>
                ))}
                {!sourceRows.length ? <tr><td className={td}>Nog geen bezoeken met een bron-label.</td></tr> : null}
              </tbody>
            </table>
          </section>
        </div>
      ) : (
        <p className={`${card} mt-4 text-sm`}>
          Steden, apparaten en bronnen verschijnen hier zodra je <code>web/supabase/migrations/20261203000008_visit_details.sql</code> in de
          Supabase SQL Editor hebt gedraaid. Ze worden geteld vanaf dat moment.
        </p>
      )}
    </>
  );
}
