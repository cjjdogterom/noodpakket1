import { NextResponse } from "next/server";
import { cleanMessage, isOnline, isTyping } from "@/lib/chat/chat";
import { isAdminRequest } from "@/lib/chat/admin-guard";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const noStore = { "Cache-Control": "no-store" };

/** Berichten + of de bezoeker meekijkt of typt. Wie meekijkt, heeft het gelezen. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Niet geautoriseerd" }, { status: 401 });
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ error: "Onbekend gesprek" }, { status: 404 });
  const db = getServiceSupabase();
  const [{ data, error }, live] = await Promise.all([
    db.from("chat_messages").select("id, sender, body, created_at").eq("conversation_id", id).order("id").limit(500),
    db.from("chat_conversations").select("visitor_typing_at, visitor_seen_at").eq("id", id).maybeSingle<{ visitor_typing_at: string | null; visitor_seen_at: string | null }>(),
  ]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await db.from("chat_conversations").update({ unread_by_owner: 0 }).eq("id", id);
  return NextResponse.json(
    {
      messages: (data ?? []).map((m) => ({ id: m.id, sender: m.sender, body: m.body, createdAt: m.created_at })),
      visitorTyping: !live.error && isTyping(live.data?.visitor_typing_at ?? null),
      visitorOnline: !live.error && isOnline(live.data?.visitor_seen_at ?? null),
    },
    { headers: noStore },
  );
}

/** Antwoord van de eigenaar; verschijnt direct in de chat van de bezoeker. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Niet geautoriseerd" }, { status: 401 });
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ error: "Onbekend gesprek" }, { status: 404 });
  const payload = (await request.json().catch(() => null)) as { body?: unknown } | null;
  const body = cleanMessage(payload?.body);
  if (!body) return NextResponse.json({ error: "Typ een antwoord van maximaal 1000 tekens." }, { status: 400 });
  const db = getServiceSupabase();
  const { data, error } = await db.from("chat_messages").insert({ conversation_id: id, sender: "owner", body }).select("id, sender, body, created_at").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const now = new Date().toISOString();
  await db.from("chat_conversations").update({ unread_by_owner: 0, last_message_at: now, status: "open" }).eq("id", id);
  // Klaar met typen (kolom bestaat pas na migratie 0007; een fout hier is niet erg).
  await db.from("chat_conversations").update({ owner_typing_at: new Date(0).toISOString() }).eq("id", id);
  return NextResponse.json({ message: { id: data.id, sender: data.sender, body: data.body, createdAt: data.created_at } }, { status: 201, headers: noStore });
}
