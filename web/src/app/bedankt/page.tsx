import type { Metadata } from "next";
import clsx from "clsx";
import { OrderStatus } from "@/components/checkout/OrderStatus";
import { container, eyebrow } from "@/components/ui/styles";

export const metadata: Metadata = {
  title: "Je bestelling",
  robots: { index: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function BedanktPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const order = typeof sp.order === "string" && /^[A-Za-z0-9_-]{1,80}$/.test(sp.order) ? sp.order : null;
  return (
    <div className={clsx(container, "pt-10 sm:pt-14")}>
      <p className={eyebrow}>Bestelling</p>
      <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">Je bestelling</h1>
      <OrderStatus key={order ?? "none"} orderId={order} />
    </div>
  );
}
