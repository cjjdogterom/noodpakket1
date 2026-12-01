import { NextResponse } from "next/server";
import { chatOwnerEmail } from "@/emails/owner";
import { env, isConfigured } from "@/lib/env";
import { jsonError } from "@/lib/http";
import { sendEmail } from "@/lib/email/send";
import { site } from "@/config/site";
import {
  cleanEmail,
  cleanMessage,
  cleanName,
  hashVisitorKey,
  isValidVisitorKey,
  MAX_VISITOR_MESSAGES_PER_10_MIN,
  shouldNotifyOwner,
  type ChatMessageDto,
} from "@/lib/chat/chat";
import { getServiceSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

async function findConversation(key: string) {
  const { data, error } = await getServiceSupabase()
    .from("chat_conversations")
    .select("id, name, email, last_owner_notified_at")
    .eq("visitor_key_hash", hashVisitorKey(key))
    .maybeSingle<{ id: string; name: string | null; email: string | null; last_owner_notified_at: string | null }>();
  if (error) throw new Error(error.message);
  return data;
}

/** De berichten van het eigen gesprek van de bezoeker. */
export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key");
  if (!isValidVisitorKey(key)) return jsonError(400, "Ongeldige sleutel.");
  if (!isConfigured("supabase")) return NextResponse.json({ messages: [] }, { headers: noStore });
  try {
    const conversation = await findConversation(key);
    if (!conversation) return NextResponse.json({ messages: [] }, { headers: noStore });
    const { data, error } = await getServiceSupabase()
      .from("chat_messages")
      .select("id, sender, body, created_at")
      .eq("conversation_id", conversation.id)
      .order("id", { ascending: true })
      .limit(200);
    if (error) throw new Error(error.message);
    const messages: ChatMessageDto[] = (data ?? []).map((m) => ({ id: m.id, sender: m.sender, body: m.body, createdAt: m.created_at }));
    return NextResponse.json({ messages }, { headers: noStore });
  } catch (err) {
    console.error("[chat] lezen mislukt", err instanceof Error ? err.message : err);
    return jsonError(503, "De chat is even niet beschikbaar.");
  }
}

/** Nieuw bericht van een bezoeker. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return jsonError(400, "Ongeldig bericht.");
  // Onzichtbaar veld: alleen bots vullen dit in.
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });
  if (!isValidVisitorKey(body.key)) return jsonError(400, "Ongeldige sleutel.");
  const message = cleanMessage(body.message);
  if (!message) return jsonError(400, "Typ een bericht van maximaal 1000 tekens.");
  if (!isConfigured("supabase")) return jsonError(503, "De chat is even niet beschikbaar. Mail ons gerust.");

  const db = getServiceSupabase();
  try {
    const name = cleanName(body.name);
    const email = cleanEmail(body.email);
    let conversation = await findConversation(body.key);
    if (!conversation) {
      const { data, error } = await db
        .from("chat_conversations")
        .insert({ visitor_key_hash: hashVisitorKey(body.key), name, email })
        .select("id, name, email, last_owner_notified_at")
        .single();
      if (error) throw new Error(error.message);
      conversation = data;
    } else if ((name && name !== conversation.name) || (email && email !== conversation.email)) {
      await db.from("chat_conversations").update({ name: name ?? conversation.name, email: email ?? conversation.email }).eq("id", conversation.id);
      conversation = { ...conversation, name: name ?? conversation.name, email: email ?? conversation.email };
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

    const { data: conv } = await db
      .from("chat_conversations")
      .select("unread_by_owner")
      .eq("id", conversation.id)
      .single<{ unread_by_owner: number }>();
    const notify = shouldNotifyOwner(conversation.last_owner_notified_at);
    await db
      .from("chat_conversations")
      .update({
        status: "open",
        unread_by_owner: (conv?.unread_by_owner ?? 0) + 1,
        last_message_at: new Date().toISOString(),
        ...(notify ? { last_owner_notified_at: new Date().toISOString() } : {}),
      })
      .eq("id", conversation.id);

    if (notify) {
      const to = env.orderNotifyEmail();
      if (to) {
        try {
          const mail = chatOwnerEmail({ id: conversation.id, name: conversation.name, email: conversation.email, message });
          await sendEmail({ to, ...mail, replyTo: conversation.email ?? undefined });
        } catch (err) {
          console.error("[chat] melding aan eigenaar mislukt", err instanceof Error ? err.message : err);
        }
      }
    }

    const dto: ChatMessageDto = { id: inserted.id, sender: inserted.sender, body: inserted.body, createdAt: inserted.created_at };
    return NextResponse.json({ ok: true, message: dto }, { status: 201, headers: noStore });
  } catch (err) {
    console.error("[chat] opslaan mislukt", err instanceof Error ? err.message : err);
    return jsonError(503, `De chat is even niet beschikbaar. Mail ons op ${site.email}.`);
  }
}
