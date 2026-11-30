import { NextResponse } from "next/server";
import { b2bLeadEmail } from "@/emails/owner";
import { sendOwnerEmail } from "@/lib/email/send";
import { errorResponse, jsonError } from "@/lib/http";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";
import { check, getServiceSupabase } from "@/lib/supabase/server";
import { b2bLeadSchema } from "@/lib/validation/checkout";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PER_HOUR = 5;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "Ongeldige JSON.");
  }

  const parsed = b2bLeadSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      400,
      "Controleer je gegevens.",
      parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    );
  }
  const lead = parsed.data;

  // Honeypot ingevuld = bot. Doe alsof het gelukt is.
  if (lead.website && lead.website.trim() !== "") return NextResponse.json({ ok: true }, { status: 201 });

  const ipHash = hashIp(clientIp(request));
  if (!rateLimit(`b2b:${ipHash}`, MAX_PER_HOUR, 60 * 60 * 1000)) {
    return jsonError(429, "Te veel aanvragen. Probeer het later opnieuw of mail ons direct.");
  }

  try {
    const db = getServiceSupabase();
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await db
      .from("b2b_leads")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if ((count ?? 0) >= MAX_PER_HOUR) {
      return jsonError(429, "Te veel aanvragen. Probeer het later opnieuw of mail ons direct.");
    }

    check(
      await db.from("b2b_leads").insert({
        company: lead.company,
        name: lead.name,
        email: lead.email,
        phone: lead.phone ?? null,
        employees: lead.employees,
        message: lead.message,
        ip_hash: ipHash,
      }),
      "b2b-lead opslaan",
    );

    const mail = b2bLeadEmail(lead);
    await sendOwnerEmail({ ...mail, replyTo: lead.email }).catch((err) =>
      console.error("[b2b-lead] notificatiemail mislukt (lead is wel opgeslagen)", err),
    );

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    return errorResponse(err, "b2b-lead");
  }
}
