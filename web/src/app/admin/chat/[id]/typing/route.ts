import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/chat/admin-guard";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Seintje "eigenaar typt"; de bezoeker ziet dan de typ-puntjes. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Niet geautoriseerd" }, { status: 401 });
  const { id } = await params;
  await getServiceSupabase().from("chat_conversations").update({ owner_typing_at: new Date().toISOString() }).eq("id", id);
  return NextResponse.json({ ok: true });
}
