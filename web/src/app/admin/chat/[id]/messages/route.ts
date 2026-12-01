import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Berichten van één gesprek, voor het automatisch verversen in de admin. Alleen met admin-sessie. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const jar = await cookies();
  if (!(await isValidAdminSession(jar.get(ADMIN_COOKIE)?.value))) return NextResponse.json({ error: "Niet geautoriseerd" }, { status: 401 });
  const { id } = await params;
  const db = getServiceSupabase();
  const { data, error } = await db.from("chat_messages").select("id, sender, body, created_at").eq("conversation_id", id).order("id").limit(500);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  // Wie meekijkt, heeft het gelezen.
  await db.from("chat_conversations").update({ unread_by_owner: 0 }).eq("id", id);
  return NextResponse.json(
    { messages: (data ?? []).map((m) => ({ id: m.id, sender: m.sender, body: m.body, createdAt: m.created_at })) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
