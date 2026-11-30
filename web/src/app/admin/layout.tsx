import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const nav = [
  { href: "/admin", label: "Overzicht" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/voorraad", label: "Voorraad" },
  { href: "/admin/batches", label: "Batches" },
  { href: "/admin/inkoop", label: "Inkoop / bestellijst" },
  { href: "/admin/leveranciers", label: "Leveranciers" },
  { href: "/admin/agents", label: "Agents" },
  { href: "/admin/documenten", label: "Documenten" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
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
      </nav>
      {children}
    </div>
  );
}
