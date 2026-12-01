import { isConfigured } from "@/lib/env";
import { getServiceSupabase } from "@/lib/supabase/server";
import { mayEmail, outreachEmail, OUTREACH_CODE, type Prospect } from "@/data/admin/outreach";
import prospectsData from "@/data/admin/prospects.json";
import { Badge, card, formatDate, PageTitle, td, th } from "../_components/ui";

export const dynamic = "force-dynamic";

function loadProspects(): Prospect[] {
  return (prospectsData as Prospect[]).filter((p) => p && p.email && p.name);
}

function mailto(p: Prospect) {
  const { subject, body } = outreachEmail(p);
  return `mailto:${p.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default async function AdminLeads() {
  const prospects = loadProspects();
  const allowed = prospects.filter((p) => mayEmail(p.legalForm));
  const consentFirst = prospects.filter((p) => !mayEmail(p.legalForm));
  const example = outreachEmail({ name: allowed[0]?.name ?? "[bedrijf]" });

  let requests: Array<{ id: string; company: string; name: string; email: string; phone: string | null; employees: string; message: string; status: string; created_at: string }> = [];
  if (isConfigured("supabase")) {
    const { data } = await getServiceSupabase()
      .from("b2b_leads")
      .select("id, company, name, email, phone, employees, message, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    requests = (data ?? []) as typeof requests;
  }

  const table = (list: Prospect[], canMail: boolean) => (
    <div className={`${card} overflow-x-auto p-0`}>
      <table className="w-full min-w-[820px] border-collapse">
        <thead>
          <tr>
            {["Bedrijf", "Soort", "Adres", "E-mail", "Rechtsvorm", ""].map((h) => (
              <th key={h} className={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((p) => (
            <tr key={`${p.name}-${p.email}`}>
              <td className={td}>
                <a href={p.website} target="_blank" rel="noreferrer" className="font-medium hover:underline">{p.name}</a>
                {p.note ? <div className="text-xs text-muted">{p.note}</div> : null}
              </td>
              <td className={td}>{p.category}</td>
              <td className={td}>{p.address}</td>
              <td className={td}>
                {p.email}
                <div className="text-xs"><a href={p.emailSource} target="_blank" rel="noreferrer" className="text-muted underline">bron</a></div>
              </td>
              <td className={td}>
                <Badge tone={mayEmail(p.legalForm) ? "good" : "warn"}>{p.legalForm}</Badge>
              </td>
              <td className={`${td} whitespace-nowrap`}>
                {canMail ? (
                  <a href={mailto(p)} className="rounded-md bg-pine px-3 py-1.5 text-sm font-semibold text-white hover:bg-pine-deep">
                    Mail opstellen
                  </a>
                ) : (
                  <span className="text-xs text-muted">Eerst toestemming (langsgaan of bellen)</span>
                )}
              </td>
            </tr>
          ))}
          {!list.length ? (
            <tr><td className={td} colSpan={6}>Nog geen bedrijven in deze lijst.</td></tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      <PageTitle
        sub={
          <>
            Bedrijven in het gebied van de stroomstoring van 30 november (postcodes 1056 en 1057), met het zakelijke e-mailadres dat ze zelf op hun
            website zetten. &quot;Mail opstellen&quot; opent je eigen mailprogramma met de tekst hieronder; jij verstuurt hem zelf.
          </>
        }
      >
        Leads
      </PageTitle>

      <section className={`${card} mb-6`}>
        <h2 className="font-semibold">Voorbeeld van de mail</h2>
        <p className="mt-1 text-sm text-muted">
          Met de kortingscode {OUTREACH_CODE}. Vervang &quot;[jouw naam]&quot; door je eigen naam voordat je verstuurt.
        </p>
        <div className="mt-4 rounded-lg border border-line bg-white p-5 text-sm">
          <p className="text-muted">
            Onderwerp: <strong className="text-ink">{example.subject}</strong>
          </p>
          <div className="mt-3 whitespace-pre-line leading-relaxed">{example.body}</div>
        </div>
        <p className="mt-3 rounded-lg bg-lamp-soft p-3 text-xs leading-relaxed">
          <strong>Regels voor zakelijke e-mail (Telecommunicatiewet):</strong> een B.V., stichting of vereniging mag je mailen, mits je een
          afmeldmogelijkheid geeft (staat onderaan de mail) en een afmelding direct respecteert. Een eenmanszaak of vof geldt als persoon:
          die mag je pas mailen als ze daar toestemming voor hebben gegeven. Mail niet vaker dan één keer zonder reactie.
        </p>
      </section>

      <h2 className="mb-2 mt-8 font-semibold">Mag je mailen ({allowed.length})</h2>
      {table(allowed, true)}

      <h2 className="mb-2 mt-8 font-semibold">Eerst toestemming nodig ({consentFirst.length})</h2>
      <p className="mb-2 text-sm text-muted">Eenmanszaak, vof of rechtsvorm onbekend. Ga langs met de flyer of bel eerst.</p>
      {table(consentFirst, false)}

      <h2 className="mb-2 mt-8 font-semibold">Zakelijke aanvragen via de site ({requests.length})</h2>
      <div className={`${card} overflow-x-auto p-0`}>
        <table className="w-full min-w-[720px] border-collapse">
          <thead>
            <tr>
              {["Datum", "Bedrijf", "Contact", "Medewerkers", "Bericht", "Status"].map((h) => (
                <th key={h} className={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id}>
                <td className={td}>{formatDate(r.created_at, true)}</td>
                <td className={td}>{r.company}</td>
                <td className={td}>
                  {r.name}
                  <div className="text-xs"><a href={`mailto:${r.email}`} className="underline">{r.email}</a>{r.phone ? ` · ${r.phone}` : ""}</div>
                </td>
                <td className={td}>{r.employees}</td>
                <td className={`${td} max-w-[320px]`}>{r.message}</td>
                <td className={td}><Badge>{r.status}</Badge></td>
              </tr>
            ))}
            {!requests.length ? (
              <tr><td className={td} colSpan={6}>Nog geen aanvragen via het formulier op /zakelijk.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
