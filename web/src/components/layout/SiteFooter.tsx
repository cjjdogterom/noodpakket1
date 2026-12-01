import { Lock } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";
import { site } from "@/config/site";
import { container } from "@/components/ui/styles";
import { Logo } from "./Logo";

const links = [
  { href: "/pakket", label: "Het pakket" },
  { href: "/faq", label: "Vragen" },
  { href: "/zakelijk", label: "Zakelijk" },
  { href: "/contact", label: "Contact" },
  { href: "/voorwaarden", label: "Voorwaarden" },
  { href: "/privacy", label: "Privacy" },
  { href: "/retour", label: "Retour" },
  { href: "/ontbinden", label: "Overeenkomst ontbinden" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line sm:mt-32">
      <div className={clsx(container, "grid gap-8 py-12 sm:grid-cols-[1fr_auto] sm:items-start")}>
        <div>
          <Logo />
          <p className="mt-4 text-sm text-muted">
            © {new Date().getFullYear()} {site.name}. Alle prijzen zijn inclusief btw.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 text-[15px] sm:grid-cols-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-ink/75 transition-colors hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <a href={site.adminUrl} rel="nofollow" className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-ink">
                <Lock className="size-3.5" aria-hidden="true" /> Beheer
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
