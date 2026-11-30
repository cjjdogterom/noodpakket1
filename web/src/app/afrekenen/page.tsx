import type { Metadata } from "next";
import clsx from "clsx";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Afrekenen",
  robots: { index: false },
};

export default function AfrekenenPage() {
  return (
    <div className={clsx(container, "py-12 sm:py-16")}>
      <SectionHeading as="h1" title="Afrekenen" intro="Vul je gegevens in. Daarna ga je naar de beveiligde betaalpagina." />
      <CheckoutForm />
    </div>
  );
}
