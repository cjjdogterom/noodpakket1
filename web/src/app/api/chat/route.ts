import { NextResponse } from "next/server";
import { chatOwnerEmail } from "@/emails/owner";
import { env, isConfigured } from "@/lib/env";
import { jsonError } from "@/lib/http";
import { sendEmail } from "@/lib/email/send";
import {
  cleanMessage,
  hashVisitorKey,
  isTyping,
  isValidVisitorKey,
  MAX_VISITOR_MESSAGES_PER_10_MIN,
  shouldNotifyOwner,
  type ChatMessageDto,
} from "@/lib/chat/chat";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };
const UNAVAILABLE = "De chat is even niet beschikbaar. Probeer het over een paar minuten opnieuw.";

async function findConversation(key: string) {
  const { data, error } = await getServiceSupabase()
    .from("chat_conversations")
    .select("id, last_owner_notified_at")
    .eq("visitor_key_hash", hashVisitorKey(key))
    .maybeSingle<{ id: string; last_owner_notified_at: string | null }>();
  if (error) throw new Error(error.message);
  return data;
}

/** Live-velden (aan het typen / kijkt mee). Bestaan pas na migratie 20261201000007; zonder die kolommen: stil overslaan. */
async function readOwnerTyping(conversationId: string): Promise<boolean> {
  const { data, error } = await getServiceSupabase()
    .from("chat_conversations")
    .select("owner_typing_at")
    .eq("id", conversationId)
    .maybeSingle<{ owner_typing_at: string | null }>();
  return !error && isTyping(data?.owner_typing_at ?? null);
}

async function touch(conversationId: string, fields: Record<string, string>) {
  await getServiceSupabase().from("chat_conversations").update(fields).eq("id", conversationId);
}

/** Berichten van het eigen gesprek, plus of de eigenaar nu typt. */
export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key");
  if (!isValidVisitorKey(key)) return jsonError(400, "Ongeldige sleutel.");
  if (!isConfigured("supabase")) return NextResponse.json({ messages: [], ownerTyping: false }, { headers: noStore });
  try {
    const conversation = await findConversation(key);
    if (!conversation) return NextResponse.json({ messages: [], ownerTyping: false }, { headers: noStore });
    const db = getServiceSupabase();
    const [{ data, error }, ownerTyping] = await Promise.all([
      db.from("chat_messages").select("id, sender, body, created_at").eq("conversation_id", conversation.id).order("id").limit(200),
      readOwnerTyping(conversation.id),
    ]);
    if (error) throw new Error(error.message);
    await touch(conversation.id, { visitor_seen_at: new Date().toISOString() });
    const messages: ChatMessageDto[] = (data ?? []).map((m) => ({ id: m.id, sender: m.sender, body: m.body, createdAt: m.created_at }));
    return NextResponse.json({ messages, ownerTyping }, { headers: noStore });
  } catch (err) {
    console.error("[chat] lezen mislukt", err instanceof Error ? err.message : err);
    return jsonError(503, UNAVAILABLE);
  }
}

/** Nieuw bericht van een bezoeker, of een seintje "ik typ" ({ typing: true }). */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return jsonError(400, "Ongeldig bericht.");
  // Onzichtbaar veld: alleen bots vullen dit in.
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });
  if (!isValidVisitorKey(body.key)) return jsonError(400, "Ongeldige sleutel.");
  if (!isConfigured("supabase")) return jsonError(503, UNAVAILABLE);

  if (body.typing === true) {
    try {
      const conversation = await findConversation(body.key);
      if (conversation) await touch(conversation.id, { visitor_typing_at: new Date().toISOString(), visitor_seen_at: new Date().toISOString() });
    } catch {
      // typen is niet belangrijk genoeg voor een foutmelding
    }
    return NextResponse.json({ ok: true }, { headers: noStore });
  }

  const message = cleanMessage(body.message);
  if (!message) return jsonError(400, "Typ een bericht van maximaal 1000 tekens.");

  const db = getServiceSupabase();
  try {
    let conversation = await findConversation(body.key);
    if (!conversation) {
      const { data, error } = await db
        .from("chat_conversations")
        .insert({ visitor_key_hash: hashVisitorKey(body.key) })
        .select("id, last_owner_notified_at")
        .single();
      if (error) throw new Error(error.message);
      conversation = data;
    }

    // Niet te veel berichten achter elkaar.
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await db
      .from("chat_messages")
      .select("id", { count: "exact", head: true })
      .eq("conversation_id", conversation.id)
      .eq("sender", "visitor")
      .gte("created_at", since);
    if ((count ?? 0) >= MAX_VISITOR_MESSAGES_PER_10_MIN) return jsonError(429, "Je hebt veel berichten gestuurd. Wacht even, we lezen alles.");

    const { data: inserted, error: insertError } = await db
      .from("chat_messages")
      .insert({ conversation_id: conversation.id, sender: "visitor", body: message })
      .select("id, sender, body, created_at")
      .single();
    if (insertError) throw new Error(insertError.message);

    const { data: conv } = await db.from("chat_conversations").select("unread_by_owner").eq("id", conversation.id).single<{ unread_by_owner: number }>();
    const notify = shouldNotifyOwner(conversation.last_owner_notified_at);
    const now = new Date().toISOString();
    await db
      .from("chat_conversations")
      .update({
        status: "open",
        unread_by_owner: (conv?.unread_by_owner ?? 0) + 1,
        last_message_at: now,
        ...(notify ? { last_owner_notified_at: now } : {}),
      })
      .eq("id", conversation.id);
    // Bericht verstuurd = klaar met typen (kolom bestaat pas na migratie 0007; fout negeren).
    await touch(conversation.id, { visitor_typing_at: new Date(0).toISOString(), visitor_seen_at: now }).catch(() => undefined);

    if (notify) {
      const to = env.orderNotifyEmail();
      if (to) {
        try {
          await sendEmail({ to, ...chatOwnerEmail({ id: conversation.id, message }) });
        } catch (err) {
          console.error("[chat] melding aan eigenaar mislukt", err instanceof Error ? err.message : err);
        }
      }
    }

    const dto: ChatMessageDto = { id: inserted.id, sender: inserted.sender, body: inserted.body, createdAt: inserted.created_at };
    return NextResponse.json({ ok: true, message: dto }, { status: 201, headers: noStore });
  } catch (err) {
    console.error("[chat] opslaan mislukt", err instanceof Error ? err.message : err);
    return jsonError(503, UNAVAILABLE);
  }
}
