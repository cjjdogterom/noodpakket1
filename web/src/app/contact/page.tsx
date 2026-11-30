import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { site } from "@/config/site";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <LegalPage title="Contact" concept={false}>
      <p>Vragen over een pakket, of je bestelling? We helpen je graag.</p>
      <p>
        <a
          href={`mailto:${site.email}`}
          className="!no-underline inline-flex h-12 items-center gap-2 rounded-full bg-pine px-6 font-medium !text-white transition-colors hover:bg-pine-deep"
        >
          <Mail className="size-4" aria-hidden="true" /> {site.email}
        </a>
      </p>
      <p>We beantwoorden e-mail op werkdagen.</p>
      <h2>Bedrijfsgegevens</h2>
      <p>
        {site.name}
        <br />
        [Adres]
        <br />
        KvK: [nummer] · Btw: [nummer]
      </p>
      <h2>Zakelijk bestellen</h2>
      <p>
        Voor offertes voor werkgevers, VvE&apos;s, scholen en zorginstellingen gebruik je het{" "}
        <Link href="/zakelijk" className="text-pine underline">
          zakelijke aanvraagformulier
        </Link>
        .
      </p>
    </LegalPage>
  );
}
