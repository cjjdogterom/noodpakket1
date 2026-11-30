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
    <div className={clsx(container, "py-12 sm:py-16")}>
      <p className={eyebrow}>Bestelling</p>
      <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">Je bestelling</h1>
      <OrderStatus key={order ?? "none"} orderId={order} />
    </div>
  );
}
