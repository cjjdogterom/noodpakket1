"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { chatReplyEmail } from "@/emails/customer";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { cleanMessage } from "@/lib/chat/chat";
import { sendEmail } from "@/lib/email/send";
import { getServiceSupabase } from "@/lib/supabase/server";
import type { ActionState } from "../actions";

async function assertAdmin() {
  const jar = await cookies();
  if (!(await isValidAdminSession(jar.get(ADMIN_COOKIE)?.value))) throw new Error("Niet geautoriseerd");
}

/** Antwoord van de eigenaar. Heeft de bezoeker een e-mail achtergelaten, dan gaat het antwoord ook per mail. */
export async function sendChatReply(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await assertAdmin();
    const id = String(formData.get("conversationId") ?? "");
    const body = cleanMessage(formData.get("body"));
    if (!body) return { ok: false, message: "Typ een antwoord van maximaal 1000 tekens." };
    const db = getServiceSupabase();
    const { data: conv, error } = await db.from("chat_conversations").select("id, name, email").eq("id", id).single<{ id: string; name: string | null; email: string | null }>();
    if (error || !conv) return { ok: false, message: "Gesprek niet gevonden." };

    const { error: insertError } = await db.from("chat_messages").insert({ conversation_id: id, sender: "owner", body });
    if (insertError) throw new Error(insertError.message);
    await db.from("chat_conversations").update({ unread_by_owner: 0, last_message_at: new Date().toISOString() }).eq("id", id);

    let mailNote = "";
    if (conv.email && formData.get("mail") === "ja") {
      try {
        await sendEmail({ to: conv.email, ...chatReplyEmail(conv.name, body) });
        mailNote = ` Ook gemaild naar ${conv.email}.`;
      } catch (err) {
        mailNote = ` Mailen lukte niet: ${err instanceof Error ? err.message : String(err)}`;
      }
    }
    revalidatePath(`/admin/chat/${id}`);
    revalidatePath("/admin/chat");
    return { ok: true, message: `Verstuurd.${mailNote}` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : String(err) };
  }
}

export async function setChatStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await assertAdmin();
    const id = String(formData.get("conversationId") ?? "");
    const status = formData.get("status") === "closed" ? "closed" : "open";
    const { error } = await getServiceSupabase().from("chat_conversations").update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    revalidatePath(`/admin/chat/${id}`);
    revalidatePath("/admin/chat");
    return { ok: true, message: status === "closed" ? "Gesprek afgesloten." : "Gesprek weer geopend." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : String(err) };
  }
}
