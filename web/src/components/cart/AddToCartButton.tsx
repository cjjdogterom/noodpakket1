"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart, type NewCartLine } from "@/hooks/useCart";
import { buttonClass } from "@/components/ui/styles";

export function AddToCartButton({
  line,
  label = "In winkelwagen",
  variant = "primary",
  className,
}: {
  line: NewCartLine;
  label?: string;
  variant?: "primary" | "secondary" | "lamp";
  className?: string;
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 4000);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <div className={className}>
      <button
        type="button"
        className={buttonClass(variant, "w-full")}
        onClick={() => {
          add(line);
          setAdded(true);
        }}
      >
        {added ? <Check className="size-4" aria-hidden="true" /> : <ShoppingBag className="size-4" aria-hidden="true" />}
        {added ? "Toegevoegd" : label}
      </button>
      <p className="mt-2 min-h-5 text-center text-sm" role="status">
        {added && (
          <Link href="/winkelwagen" className="font-medium text-pine underline underline-offset-4">
            Naar je winkelwagen
          </Link>
        )}
      </p>
    </div>
  );
}
