import type { Metadata } from "next";
import clsx from "clsx";
import { CartView } from "@/components/cart/CartView";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { container } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Winkelwagen",
  robots: { index: false },
};

export default function WinkelwagenPage() {
  return (
    <div className={clsx(container, "py-12 sm:py-16")}>
      <SectionHeading as="h1" title="Je winkelwagen" />
      <CartView />
    </div>
  );
}
