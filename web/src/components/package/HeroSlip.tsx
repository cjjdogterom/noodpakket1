import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { packageLines, pkg } from "@/components/catalog/lookup";
import { AddPackageButton } from "./AddPackageButton";
import { PriceTag } from "./PriceTag";

const PREVIEW = 8;
/** In de hero eerst wat het pakket gezellig maakt: warm eten, spellen, licht en warmte. */
const SLIP_ORDER = ["koken", "vermaak", "licht", "warmte"];
const slipRank = (c: string) => (SLIP_ORDER.includes(c) ? SLIP_ORDER.indexOf(c) : SLIP_ORDER.length);

/** De paklijst in de hero: een deel van de inhoud, de prijs en de knop. */
export function HeroSlip() {
  const lines = [...packageLines()].sort((a, b) => slipRank(a.product.category) - slipRank(b.product.category));
  const shown = lines.slice(0, PREVIEW);
  const hidden = lines.length - shown.length;

  return (
    <div className="slip-shadow">
      <div className="slip rounded-b-2xl px-5 pb-6 pt-7 sm:px-7">
        <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-3">
          <h2 className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-ink">Paklijst · {pkg.name}</h2>
          <span className="shrink-0 font-mono text-xs text-muted">72 uur</span>
        </div>

        <ul className="mt-2 divide-y divide-dashed divide-line" aria-label="Een deel van de inhoud">
          {shown.map(({ product, quantity }) => (
            <li key={product.id} className="flex items-baseline gap-2 py-2.5">
              <span className="w-8 shrink-0 text-right font-mono text-[13px] text-ink">{quantity}×</span>
              <span className="min-w-0 text-[15px] leading-snug">{product.name}</span>
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <p className="border-t border-dashed border-line pt-2.5 font-mono text-[13px] text-muted">
            + {hidden} andere spullen
          </p>
        )}

        <div className="mt-4 border-t-2 border-ink pt-4">
          <PriceTag />
          <AddPackageButton className="mt-4" />
          <Link
            href="/pakket"
            className="mt-1 inline-flex w-full items-center justify-center gap-1.5 text-[15px] font-bold text-pine underline-offset-4 hover:underline"
          >
            Bekijk alles wat erin zit <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
