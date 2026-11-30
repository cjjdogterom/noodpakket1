"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { personsLabel } from "@/components/catalog/lookup";
import { buttonClass } from "@/components/ui/styles";
import { useCart } from "@/hooks/useCart";

/**
 * Zet het pakket voor `persons` personen in de winkelwagen. Er is altijd maar één
 * pakketregel: staat het pakket er al in, dan wordt alleen het aantal personen bijgewerkt.
 */
export function AddPackageButton({
  persons,
  variant = "primary",
  className,
}: {
  persons: number;
  variant?: "primary" | "lamp";
  className?: string;
}) {
  const { add, packageLine, ready } = useCart();
  const [done, setDone] = useState<null | "added" | "updated">(null);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(null), 5000);
    return () => clearTimeout(t);
  }, [done]);

  const inCart = ready && packageLine?.persons === persons;
  const otherInCart = ready && packageLine && packageLine.persons !== persons;

  return (
    <div className={className}>
      <button
        type="button"
        className={buttonClass(variant, "w-full py-3.5 text-base")}
        onClick={() => {
          setDone(packageLine ? "updated" : "added");
          add({ type: "package", persons });
        }}
      >
        {done || inCart ? <Check className="size-4" aria-hidden="true" /> : <ShoppingBag className="size-4" aria-hidden="true" />}
        {otherInCart ? `Wijzig naar ${personsLabel(persons)}` : done || inCart ? "In je winkelwagen" : "In winkelwagen"}
      </button>
      <p className="mt-2 min-h-5 text-center text-sm" role="status">
        {done ? (
          <>
            {done === "updated" ? `Bijgewerkt naar ${personsLabel(persons)}. ` : "Toegevoegd. "}
            <Link href="/winkelwagen" className="font-bold text-pine underline underline-offset-4">
              Naar je winkelwagen
            </Link>
          </>
        ) : otherInCart ? (
          <span className="text-muted">Je winkelwagen heeft nu het pakket voor {personsLabel(packageLine.persons)}.</span>
        ) : null}
      </p>
    </div>
  );
}
