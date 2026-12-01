import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";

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
