import type { Metadata } from "next";
import clsx from "clsx";
import { FaqList } from "@/components/faq/FaqList";
import { faq } from "@/components/faq/faq-data";
import { JsonLd } from "@/components/ui/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Veelgestelde vragen over noodpakketten",
  description: "Antwoorden over het pakket voor stroom- en gasuitval, waarom eten en water er niet in zitten, de extra's bij de kassa, het gasstel en de gascassettes, opladen zonder stroom, bezorging en retourneren.",
};

export default function FaqPage() {
  return (
    <div className={clsx(container, "py-12 sm:py-16")}>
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
      <SectionHeading as="h1" eyebrow="Vragen" title="Veelgestelde vragen" />
      <div className="mt-10 max-w-3xl">
        <FaqList items={faq} />
      </div>
    </div>
  );
}
