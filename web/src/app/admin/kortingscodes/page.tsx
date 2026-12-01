import { isConfigured } from "@/lib/env";
import { formatEuro } from "@/lib/money";
import { getServiceSupabase } from "@/lib/supabase/server";
import { ActionForm } from "../_components/ActionForm";
import { Badge, card, formatDate, input, NotConfigured, PageTitle, td, th } from "../_components/ui";
import { createDiscountCode, deleteDiscountCode, toggleDiscountCode } from "./actions";

export const dynamic = "force-dynamic";

interface CodeRow {
  code: string;
  percent_off: number | null;
  amount_off_cents: number | null;
  active: boolean;
  valid_until: string | null;
  max_redemptions: number | null;
  redemptions: number;
  created_at: string;
}

function status(c: CodeRow): { label: string; tone: "good" | "warn" | "bad" | "neutral" } {
  if (!c.active) return { label: "uit", tone: "neutral" };
  if (c.valid_until && new Date(c.valid_until) < new Date()) return { label: "verlopen", tone: "bad" };
  if (c.max_redemptions !== null && c.redemptions >= c.max_redemptions) return { label: "op", tone: "bad" };
  return { label: "actief", tone: "good" };
}

export default async function AdminDiscountCodes() {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const { data, error } = await getServiceSupabase()
    .from("discount_codes")
    .select("code, percent_off, amount_off_cents, active, valid_until, max_redemptions, redemptions, created_at")
    .order("created_at", { ascending: false });
  const codes = (data ?? []) as CodeRow[];

  return (
    <>
      <PageTitle sub="Klanten vullen de code in bij het afrekenen. De korting geldt voor het pakket (niet voor verzending, die is gratis).">
        Kortingscodes
      </PageTitle>

      <section className={`${card} mb-6`}>
        <h2 className="mb-3 font-semibold">Nieuwe kortingscode</h2>
        <ActionForm action={createDiscountCode} submitLabel="Code aanmaken" className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <label className="flex flex-col gap-1">
            Code
            <input name="code" required placeholder="WELKOM10" className={`${input} uppercase`} />
          </label>
          <label className="flex flex-col gap-1">
            Soort korting
            <select name="kind" defaultValue="percent" className={input}>
              <option value="percent">Percentage (%)</option>
              <option value="amount">Vast bedrag (€)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Hoeveel
            <input name="value" required inputMode="decimal" placeholder="10" className={input} />
          </label>
          <label className="flex flex-col gap-1">
            Geldig t/m <span className="text-muted">(optioneel)</span>
            <input name="validUntil" type="date" className={input} />
          </label>
          <label className="flex flex-col gap-1">
            Max. keer te gebruiken <span className="text-muted">(optioneel)</span>
            <input name="maxRedemptions" inputMode="numeric" placeholder="onbeperkt" className={input} />
          </label>
        </ActionForm>
      </section>

      {error ? <p className="text-co">Fout: {error.message}</p> : null}
      <div className={`${card} overflow-x-auto p-0`}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {["Code", "Korting", "Status", "Gebruikt", "Geldig t/m", "Aangemaakt", ""].map((h) => (
                <th key={h} className={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {codes.map((c) => {
              const s = status(c);
              return (
                <tr key={c.code}>
                  <td className={`${td} font-mono font-semibold`}>{c.code}</td>
                  <td className={td}>{c.percent_off !== null ? `${Number(c.percent_off)}%` : formatEuro(c.amount_off_cents ?? 0)}</td>
                  <td className={td}><Badge tone={s.tone}>{s.label}</Badge></td>
                  <td className={td}>
                    {c.redemptions}
                    {c.max_redemptions !== null ? ` / ${c.max_redemptions}` : ""}
                  </td>
                  <td className={td}>{c.valid_until ? formatDate(c.valid_until) : "altijd"}</td>
                  <td className={td}>{formatDate(c.created_at)}</td>
                  <td className={`${td} whitespace-nowrap`}>
                    <div className="flex flex-wrap gap-2">
                      <ActionForm action={toggleDiscountCode} submitLabel={c.active ? "Uitzetten" : "Aanzetten"}>
                        <input type="hidden" name="code" value={c.code} />
                        <input type="hidden" name="active" value={String(!c.active)} />
                      </ActionForm>
                      {c.redemptions === 0 ? (
                        <ActionForm action={deleteDiscountCode} submitLabel="Verwijderen">
                          <input type="hidden" name="code" value={c.code} />
                        </ActionForm>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!codes.length ? (
              <tr>
                <td className={td} colSpan={7}>Nog geen kortingscodes. Maak hierboven je eerste code aan.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
