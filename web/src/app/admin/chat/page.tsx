import { isConfigured } from "@/lib/env";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Badge, card, formatDate, NotConfigured, PageTitle, td, TextLink, th } from "../_components/ui";

export const dynamic = "force-dynamic";

export default async function AdminChatList() {
  if (!isConfigured("supabase")) return <NotConfigured />;
  const db = getServiceSupabase();
  const { data, error } = await db
    .from("chat_conversations")
    .select("id, name, email, status, unread_by_owner, last_message_at, chat_messages(body, sender, id)")
    .order("last_message_at", { ascending: false })
    .order("id", { referencedTable: "chat_messages", ascending: false })
    .limit(1, { referencedTable: "chat_messages" })
    .limit(200);

  if (error) {
    return (
      <>
        <PageTitle>Chat</PageTitle>
        <div className={card}>
          <p className="font-semibold">De chat staat nog niet aan in de database.</p>
          <p className="mt-1 text-sm text-muted">
            Draai eenmalig <code>web/supabase/migrations/20261201000006_chat.sql</code> in de Supabase SQL Editor. ({error.message})
          </p>
        </div>
      </>
    );
  }

  const rows = (data ?? []) as Array<{
    id: string;
    name: string | null;
    email: string | null;
    status: string;
    unread_by_owner: number;
    last_message_at: string;
    chat_messages: Array<{ body: string; sender: string }>;
  }>;

  return (
    <>
      <PageTitle sub="Gesprekken via de chat op de site. Bij een nieuw bericht krijg je een mail (hooguit één per 10 minuten per gesprek).">Chat</PageTitle>
      <div className={`${card} overflow-x-auto p-0`}>
        <table className="w-full min-w-[680px] border-collapse">
          <thead>
            <tr>
              {["Bezoeker", "Laatste bericht", "Wanneer", "Status", ""].map((h) => (
                <th key={h} className={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const last = c.chat_messages?.[0];
              return (
                <tr key={c.id} className={c.unread_by_owner > 0 ? "bg-lamp-soft/40" : ""}>
                  <td className={td}>
                    <span className="font-medium">{c.name ?? "Anoniem"}</span>
                    {c.email ? <div className="text-xs text-muted">{c.email}</div> : null}
                  </td>
                  <td className={`${td} max-w-[340px]`}>
                    {last ? (
                      <>
                        <span className="text-muted">{last.sender === "owner" ? "Jij: " : ""}</span>
                        {last.body.length > 110 ? `${last.body.slice(0, 110)}…` : last.body}
                      </>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className={td}>{formatDate(c.last_message_at, true)}</td>
                  <td className={td}>
                    {c.unread_by_owner > 0 ? <Badge tone="warn">{c.unread_by_owner} nieuw</Badge> : <Badge tone={c.status === "open" ? "good" : "neutral"}>{c.status === "open" ? "open" : "afgesloten"}</Badge>}
                  </td>
                  <td className={td}><TextLink href={`/admin/chat/${c.id}`}>Openen</TextLink></td>
                </tr>
              );
            })}
            {!rows.length ? (
              <tr><td className={td} colSpan={5}>Nog geen chatgesprekken.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
