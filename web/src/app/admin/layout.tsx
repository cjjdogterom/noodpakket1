import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { isConfigured } from "@/lib/env";
import { getServiceSupabase } from "@/lib/supabase/server";

/** Aantal ongelezen chatberichten voor het bolletje in het menu (0 als de chat nog niet aanstaat). */
async function unreadChats(): Promise<number> {
  if (!isConfigured("supabase")) return 0;
  try {
    const { data, error } = await getServiceSupabase().from("chat_conversations").select("unread_by_owner").gt("unread_by_owner", 0);
    if (error) return 0;
    return (data ?? []).reduce((s, r: { unread_by_owner: number }) => s + r.unread_by_owner, 0);
  } catch {
    return 0;
  }
}

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const nav = [
  { href: "/admin", label: "Overzicht" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/chat", label: "Chat" },
  { href: "/admin/bezoekers", label: "Bezoekers" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/voorraad", label: "Voorraad" },
  { href: "/admin/batches", label: "Batches" },
  { href: "/admin/pakket", label: "Pakket" },
  { href: "/admin/kortingscodes", label: "Kortingscodes" },
  { href: "/admin/bestellen", label: "Bestellen" },
  { href: "/admin/inkoop", label: "Inkoop / bestellijst" },
  { href: "/admin/leveranciers", label: "Leveranciers" },
  { href: "/admin/agents", label: "Agents" },
  { href: "/admin/documenten", label: "Documenten" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Niet ingelogd (alleen de inlogpagina komt hier): geen menu tonen.
  const loggedIn = await isValidAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
  if (!loggedIn) return <div className="mx-auto max-w-7xl px-4">{children}</div>;
  const unread = await unreadChats();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav aria-label="Admin" className="mb-8 flex flex-wrap items-center gap-2 border-b border-line pb-4">
        <span className="mr-3 font-display text-lg font-bold">Admin</span>
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-md px-3 py-1.5 text-sm font-semibold text-ink hover:bg-sage"
          >
            {item.label}
            {item.href === "/admin/chat" && unread > 0 ? (
              <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-lamp px-1.5 text-xs font-bold text-ink">
                {unread}
              </span>
            ) : null}
          </Link>
        ))}
        <form action="/admin/uitloggen" method="post" className="ml-auto">
          <button type="submit" className="rounded-md px-3 py-1.5 text-sm font-semibold text-muted hover:bg-sage hover:text-ink">
            Uitloggen
          </button>
        </form>
      </nav>
      {children}
    </div>
  );
}
