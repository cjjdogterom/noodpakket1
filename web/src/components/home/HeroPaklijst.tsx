"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { featuredBundle } from "@/components/catalog/featured";
import { Paklijst } from "@/components/configurator/Paklijst";
import { configuratorHref } from "@/components/configurator/url";
import { buttonClass } from "@/components/ui/styles";

// Spullen die veel mensen al in huis hebben: daar laat de hero de prijs mee zakken.
const HERO_IDS = ["led-lantaarn", "hoofdlamp-led", "kaarsen-aansteker", "ehbo-compact", "multitool-ducttape", "documentenmap"];

export function HeroPaklijst() {
  const bundle = featuredBundle();
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set(["kaarsen-aansteker"]));
  if (!bundle) return null;

  const toggle = (id: string) =>
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });


  return (
    <Paklijst
      bundle={bundle}
      excluded={excluded}
      onToggle={toggle}
      onlyIds={HERO_IDS}
      headingLevel="h2"
      footer={
        <Link href={configuratorHref({ slug: bundle.slug, excluded: [...excluded] })} className={buttonClass("primary", "mt-4 w-full")}>
          Verder met je eigen pakket <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      }
    />
  );
}
