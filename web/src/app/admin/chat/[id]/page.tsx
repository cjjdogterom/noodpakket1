import { notFound } from "next/navigation";
import { ChatThread } from "@/components/admin/ChatThread";
import { isConfigured } from "@/lib/env";
import { getServiceSupabase } from "@/lib/supabase/server";
import { ActionForm } from "../../_components/ActionForm";
import { formatDate, NotConfigured, PageTitle, TextLink } from "../../_components/ui";
import { setChatStatus } from "../actions";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminChatThread({ params }: { params: Promise<{ id: string }> }) {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const db = getServiceSupabase();
  const [{ data: conv }, { data: msgs }] = await Promise.all([
    db.from("chat_conversations").select("id, status, created_at").eq("id", id).maybeSingle<{ id: string; status: string; created_at: string }>(),
    db.from("chat_messages").select("id, sender, body, created_at").eq("conversation_id", id).order("id").limit(500),
  ]);
  if (!conv) notFound();
  await db.from("chat_conversations").update({ unread_by_owner: 0 }).eq("id", id);
  const initial = (msgs ?? []).map((m) => ({ id: m.id as number, sender: m.sender as "visitor" | "owner", body: m.body as string, createdAt: m.created_at as string }));

  return (
    <>
      <p className="mb-2 text-sm"><TextLink href="/admin/chat">← Alle gesprekken</TextLink></p>
      <PageTitle sub={`Gestart ${formatDate(conv.created_at, true)}. De bezoeker ziet je antwoord direct in de chat op de site.`}>
        Chatgesprek
      </PageTitle>

      <ChatThread conversationId={conv.id} initial={initial} />


      <section className="mt-4">
        <ActionForm action={setChatStatus} submitLabel={conv.status === "open" ? "Gesprek afsluiten" : "Gesprek heropenen"}>
          <input type="hidden" name="conversationId" value={conv.id} />
          <input type="hidden" name="status" value={conv.status === "open" ? "closed" : "open"} />
        </ActionForm>
      </section>
    </>
  );
}
