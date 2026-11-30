import { TriangleAlert } from "lucide-react";
import { STOVE_ID, packageLines } from "@/components/catalog/lookup";

/** Compacte inhoudslijst van het pakket: aantal en naam. */
export function ContentsList({ showCoNote = false }: { showCoNote?: boolean }) {
  const lines = packageLines();
  return (
    <ul className="grid gap-x-8 divide-y divide-dashed divide-line sm:grid-cols-2 sm:divide-y-0">
      {lines.map(({ product, quantity }) => (
        <li key={product.id} className="py-2.5 sm:border-b sm:border-dashed sm:border-line">
          <p className="flex gap-3 text-[16px] leading-snug">
            <span className="w-7 shrink-0 text-right font-mono text-sm text-muted">{quantity}×</span>
            <span className="min-w-0">{product.name}</span>
          </p>
          {showCoNote && product.id === STOVE_ID && (
            <p className="ml-10 mt-1.5 flex gap-1.5 rounded-lg bg-co-soft px-2.5 py-1.5 text-sm text-co">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>Koolmonoxide:</strong> alleen buiten of bij een wijd open raam, nooit als verwarming.
              </span>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
