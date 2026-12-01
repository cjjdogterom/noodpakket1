import { notFound } from "next/navigation";
import { ChatThread } from "@/components/admin/ChatThread";
import { isConfigured } from "@/lib/env";
import { getServiceSupabase } from "@/lib/supabase/server";
import { ActionForm } from "../../_components/ActionForm";
import { card, formatDate, NotConfigured, PageTitle, TextLink } from "../../_components/ui";
import { sendChatReply, setChatStatus } from "../actions";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminChatThread({ params }: { params: Promise<{ id: string }> }) {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const db = getServiceSupabase();
  const [{ data: conv }, { data: msgs }] = await Promise.all([
    db.from("chat_conversations").select("id, name, email, status, created_at").eq("id", id).maybeSingle<{ id: string; name: string | null; email: string | null; status: string; created_at: string }>(),
    db.from("chat_messages").select("id, sender, body, created_at").eq("conversation_id", id).order("id").limit(500),
  ]);
  if (!conv) notFound();
  await db.from("chat_conversations").update({ unread_by_owner: 0 }).eq("id", id);
  const initial = (msgs ?? []).map((m) => ({ id: m.id as number, sender: m.sender as "visitor" | "owner", body: m.body as string, createdAt: m.created_at as string }));

  return (
    <>
      <p className="mb-2 text-sm"><TextLink href="/admin/chat">← Alle gesprekken</TextLink></p>
      <PageTitle sub={`Gestart ${formatDate(conv.created_at, true)}${conv.email ? ` · ${conv.email}` : " · geen e-mailadres achtergelaten"}`}>
        Chat met {conv.name ?? "anonieme bezoeker"}
      </PageTitle>

      <ChatThread conversationId={conv.id} initial={initial} />

      <section className={`${card} mt-4`}>
        <ActionForm action={sendChatReply} submitLabel="Antwoord versturen" className="grid gap-3">
          <input type="hidden" name="conversationId" value={conv.id} />
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Je antwoord
            <textarea name="body" required maxLength={1000} rows={4} className="rounded-md border border-line bg-white px-3 py-2 text-sm font-normal" />
          </label>
          {conv.email ? (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="mail" value="ja" defaultChecked /> Stuur het antwoord ook naar {conv.email}
            </label>
          ) : (
            <p className="text-xs text-muted">De bezoeker ziet je antwoord in de chat zolang die op de site is (of als die terugkomt).</p>
          )}
        </ActionForm>
      </section>

      <section className="mt-4">
        <ActionForm action={setChatStatus} submitLabel={conv.status === "open" ? "Gesprek afsluiten" : "Gesprek heropenen"}>
          <input type="hidden" name="conversationId" value={conv.id} />
          <input type="hidden" name="status" value={conv.status === "open" ? "closed" : "open"} />
        </ActionForm>
      </section>
    </>
  );
}
