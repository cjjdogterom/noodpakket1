import { Lock } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";
import { site } from "@/config/site";
import { container } from "@/components/ui/styles";

const links = [
  { href: "/voorwaarden", label: "Voorwaarden" },
  { href: "/privacy", label: "Privacy" },
  { href: "/retour", label: "Retour" },
  { href: "/contact", label: "Contact" },
  { href: "/abonnement", label: "Altijd vers" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-pine-deep text-sage">
      <div className={clsx(container, "flex flex-col gap-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between")}>
        <p className="text-sage/70">
          © {new Date().getFullYear()} {site.name} · Prijzen incl. btw
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/90 hover:text-lamp hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={site.adminUrl} rel="nofollow" className="inline-flex items-center gap-1 text-sage/70 hover:text-lamp">
                <Lock className="size-3.5" aria-hidden="true" /> Beheer
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
