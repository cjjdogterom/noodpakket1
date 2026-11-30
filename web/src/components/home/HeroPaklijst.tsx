"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { findBundle } from "@/components/catalog/lookup";
import { Paklijst } from "@/components/configurator/Paklijst";
import { buttonClass } from "@/components/ui/styles";

const HERO_IDS = ["noodradio-slinger", "hoofdlamp-led", "kaarsen-aansteker", "ehbo-gezin", "multitool-ducttape", "documentenmap"];

export function HeroPaklijst() {
  const bundle = findBundle("gezin-72");
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set(["kaarsen-aansteker"]));
  if (!bundle) return null;

  const toggle = (id: string) =>
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const query = new URLSearchParams({ pakket: bundle.slug });
  if (excluded.size > 0) query.set("heb", [...excluded].join(","));

  return (
    <Paklijst
      bundle={bundle}
      excluded={excluded}
      onToggle={toggle}
      onlyIds={HERO_IDS}
      headingLevel="h2"
      footer={
        <Link href={`/samenstellen?${query.toString()}`} className={buttonClass("primary", "mt-4 w-full")}>
          Verder samenstellen <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      }
    />
  );
}
