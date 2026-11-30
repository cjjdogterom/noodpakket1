"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { buttonClass } from "@/components/ui/styles";
import { useCart } from "@/hooks/useCart";

/** Zet het pakket in de winkelwagen. Er is hooguit één pakket per bestelling. */
export function AddPackageButton({
  variant = "primary",
  className,
}: {
  variant?: "primary" | "lamp";
  className?: string;
}) {
  const { add, packageLine, ready } = useCart();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 5000);
    return () => clearTimeout(t);
  }, [done]);

  const inCart = ready && !!packageLine;

  return (
    <div className={className}>
      {inCart && !done ? (
        <Link href="/winkelwagen" className={buttonClass(variant, "w-full py-3.5 text-base")}>
          <Check className="size-4" aria-hidden="true" /> In je winkelwagen: bekijk
        </Link>
      ) : (
        <button
          type="button"
          className={buttonClass(variant, "w-full py-3.5 text-base")}
          onClick={() => {
            setDone(true);
            add({ type: "package" });
          }}
        >
          {done ? <Check className="size-4" aria-hidden="true" /> : <ShoppingBag className="size-4" aria-hidden="true" />}
          {done ? "In je winkelwagen" : "In winkelwagen"}
        </button>
      )}
      <p className="mt-2 min-h-5 text-center text-sm" role="status">
        {done && (
          <>
            Toegevoegd.{" "}
            <Link href="/winkelwagen" className="font-bold text-pine underline underline-offset-4">
              Naar je winkelwagen
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
