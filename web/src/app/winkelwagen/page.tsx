import type { Metadata } from "next";
import clsx from "clsx";
import { CartView } from "@/components/cart/CartView";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";
import { WithProductVisuals } from "@/components/product/WithProductVisuals";

export const metadata: Metadata = {
  title: "Winkelwagen",
  robots: { index: false },
};

export default function WinkelwagenPage() {
  return (
    <WithProductVisuals>
      <div className={clsx(container, "pt-10 sm:pt-14")}>
      <SectionHeading as="h1" title="Je winkelwagen" />
      <CartView />
      </div>
    </WithProductVisuals>
  );
}
