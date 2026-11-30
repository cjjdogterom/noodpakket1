import type { Metadata } from "next";
import clsx from "clsx";
import { FaqList } from "@/components/faq/FaqList";
import { faq } from "@/components/faq/faq-data";
import { JsonLd } from "@/components/ui/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Vragen over het noodpakket bij stroom- en gasuitval",
  description: "Korte antwoorden over het noodpakket bij stroom- en gasuitval: inhoud, eten en water, het gasstel en retourneren.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <div className={clsx(container, "pt-10 sm:pt-14")}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <div className="grid gap-10 lg:grid-cols-12">
        <SectionHeading as="h1" title="Veelgestelde vragen" className="lg:col-span-4" />
        <div className="lg:col-span-8">
          <FaqList items={faq} />
        </div>
      </div>
    </div>
  );
}
