import { Lock } from "lucide-react";
import Link from "next/link";
import clsx from "clsx";
import { site } from "@/config/site";
import { container } from "@/components/ui/styles";
import { Logo } from "./Logo";

const columns = [
  {
    title: "Pakketten",
    links: [
      { href: "/pakketten/basis-72", label: "Basis 72" },
      { href: "/pakketten/gezin-72", label: "Gezin 72" },
      { href: "/pakketten/zonder-stroom-gas", label: "Zonder stroom & gas" },
      { href: "/pakketten/thuisblijf-7-dagen", label: "Thuisblijf 7 dagen" },
      { href: "/samenstellen", label: "Zelf samenstellen" },
    ],
  },
  {
    title: "Service",
    links: [
      { href: "/abonnement", label: "Altijd vers-abonnement" },
      { href: "/zakelijk", label: "Zakelijk bestellen" },
      { href: "/faq", label: "Veelgestelde vragen" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Juridisch",
    links: [
      { href: "/voorwaarden", label: "Algemene voorwaarden" },
      { href: "/privacy", label: "Privacyverklaring" },
      { href: "/retour", label: "Retourneren" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-pine-deep text-sage">
      <div className={clsx(container, "grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]")}>
        <div className="max-w-sm">
          <div className="inline-flex rounded-lg bg-paper px-3 py-2">
            <Logo />
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-sage/90">{site.tagline} Betaal alleen voor wat je nog mist.</p>
          <p className="mt-4 text-sm leading-relaxed text-sage/70">
            De inhoud volgt het advies van de Rijksoverheid voor de eerste 72 uur. {site.name} is een zelfstandige
            winkel en geen onderdeel van de overheid.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-sage/60">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[15px] text-white/90 hover:text-lamp hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className={clsx(container, "flex flex-col gap-2 py-6 text-sm text-sage/60 sm:flex-row sm:justify-between")}>
          <p>
            © {new Date().getFullYear()} {site.name} · Prijzen incl. btw
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a href={`mailto:${site.email}`} className="hover:text-lamp">
              {site.email}
            </a>
            <a href={site.adminUrl} rel="nofollow" className="inline-flex items-center gap-1 hover:text-lamp">
              <Lock className="size-3.5" aria-hidden="true" /> Beheer
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
