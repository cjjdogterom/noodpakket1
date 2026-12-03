"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { ArrowRight, Check } from "lucide-react";
import { buttonClass } from "@/components/ui/styles";
import { useCart } from "@/hooks/useCart";
import { trackStep } from "@/lib/analytics/track";

/** Zet het pakket in de winkelwagen. Er is hooguit één pakket per bestelling. */
export function AddPackageButton({
  variant = "primary",
  className,
  compact = false,
  block = false,
  blockOnMobile = false,
}: {
  variant?: "primary" | "lamp";
  className?: string;
  /** Zonder zichtbare statusregel (bijvoorbeeld in de koopbalk). */
  compact?: boolean;
  /** Volle breedte. */
  block?: boolean;
  /** Volle breedte alleen op smalle schermen. */
  blockOnMobile?: boolean;
}) {
  const { add, packageLine, ready } = useCart();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 5000);
    return () => clearTimeout(t);
  }, [done]);

  const inCart = ready && !!packageLine;
  const btn = buttonClass(variant, clsx(block && "w-full", blockOnMobile && "w-full sm:w-auto", !compact && "h-14 px-8 text-base"));

  return (
    <div className={clsx("relative", block && "w-full", blockOnMobile && "w-full sm:w-auto", className)}>
      {inCart && !done ? (
        <Link href="/winkelwagen" className={btn}>
          Naar winkelwagen
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <button
          type="button"
          className={btn}
          onClick={() => {
            setDone(true);
            add({ type: "package" });
            trackStep("in-winkelwagen");
          }}
        >
          {done && <Check className="size-4" aria-hidden="true" />}
          {done ? "Toegevoegd" : "In winkelwagen"}
        </button>
      )}
      <p className={clsx(compact ? "sr-only" : "absolute left-0 top-full mt-3 whitespace-nowrap text-sm")} role="status">
        {done && (
          <>
            Toegevoegd.{" "}
            <Link href="/winkelwagen" className="font-medium text-pine underline underline-offset-4">
              Naar je winkelwagen
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
