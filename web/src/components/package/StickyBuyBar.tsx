"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { formatEuro, packagePrice } from "@/components/catalog/lookup";
import { useCart } from "@/hooks/useCart";
import { AddPackageButton } from "./AddPackageButton";

/**
 * Koopbalk zodra de koopknop bovenaan de pagina uit beeld is gescrold.
 * Mobiel: balk over de volle breedte onderaan. Desktop: een zwevende pil onderaan in het midden.
 * `targetId` is het element met de prijs en knop bovenaan de pagina.
 */
export function StickyBuyBar({
  targetId = "koop",
  title,
  price,
}: {
  targetId?: string;
  title: string;
  price: string;
}) {
  const [show, setShow] = useState(false);
  const { removedItems, ready } = useCart();
  const removedCount = ready ? removedItems.length : 0;
  const livePrice = removedCount > 0 ? formatEuro(packagePrice(removedItems)) : price;

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const io = new IntersectionObserver(([entry]) =>
      setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    io.observe(el);
    return () => io.disconnect();
  }, [targetId]);

  return (
    <div
      data-buybar=""
      inert={!show}
      className={clsx(
        "fixed z-30 transition-[translate,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
        "inset-x-0 bottom-0 border-t border-line bg-paper/90 backdrop-blur-md",
        "lg:inset-x-auto lg:bottom-6 lg:left-1/2 lg:-translate-x-1/2 lg:rounded-full lg:border lg:border-ink/10 lg:bg-surface/90 lg:shadow-[0_12px_40px_-12px_rgb(20_25_23/0.25)]",
        show
          ? "translate-y-0 opacity-100"
          : "translate-y-[calc(100%+2rem)] opacity-0",
      )}
    >
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8 lg:gap-8 lg:py-2 lg:pl-7 lg:pr-2">
        <div className="min-w-0 leading-tight lg:flex lg:items-baseline lg:gap-3">
          <p className="truncate text-sm text-muted lg:text-[15px] lg:text-ink">
            {title}
          </p>
          <p className="tabular text-lg font-semibold lg:text-[15px] lg:font-medium lg:text-muted">
            {livePrice}
            {removedCount > 0 && (
              <span className="block text-xs font-normal text-muted lg:ml-1.5 lg:inline">
                zonder {removedCount} {removedCount === 1 ? "onderdeel" : "onderdelen"}
              </span>
            )}
          </p>
        </div>
        <AddPackageButton compact />
      </div>
    </div>
  );
}
