import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { site } from "@/config/site";
import { LegalPage } from "@/components/legal/LegalPage";
import { CompanyDetails } from "@/components/legal/CompanyDetails";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <LegalPage title="Contact">
      <p>Vragen over een pakket, of je bestelling? We helpen je graag.</p>
      <p>
        <a
          href={`mailto:${site.email}`}
          className="!no-underline inline-flex h-12 items-center gap-2 rounded-full bg-pine px-6 font-medium !text-white transition-colors hover:bg-pine-deep"
        >
          <Mail className="size-4" aria-hidden="true" /> {site.email}
        </a>
      </p>
      <p>We beantwoorden e-mail binnen 1 werkdag.</p>
      <h2>Bedrijfsgegevens</h2>
      <CompanyDetails />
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
