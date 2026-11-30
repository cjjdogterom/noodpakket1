import type { Metadata } from "next";
import clsx from "clsx";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";
import { WithProductVisuals } from "@/components/product/WithProductVisuals";

export const metadata: Metadata = {
  title: "Afrekenen",
  robots: { index: false },
};

export default function AfrekenenPage() {
  return (
    <WithProductVisuals>
      <div className={clsx(container, "pt-10 sm:pt-14")}>
      <SectionHeading as="h1" title="Afrekenen" intro="Vul je gegevens in. Daarna ga je naar de beveiligde betaalpagina." />
      <CheckoutForm />
      </div>
    </WithProductVisuals>
  );
}
