import clsx from "clsx";
import { ProductImage } from "@/components/product/ProductImage";

/**
 * Hero: echte foto's van wat er in de doos zit, in een asymmetrisch raster.
 * Het gasstel groot (koken is het belangrijkste), daaromheen licht, radio en warmte.
 * Vanaf sm: 6 kolommen × 6 rijen in een vaste verhouding; mobiel: groot beeld + 2×2 vierkanten.
 */
const tiles: Array<{ id: string; alt: string; grid: string; mobile: string; inset: string }> = [
  { id: "kooktoestel-cartouche", alt: "Mobiel gasstel in koffer", grid: "sm:col-span-4 sm:row-span-4", mobile: "col-span-2 !aspect-[4/3]", inset: "p-[7%]" },
  { id: "led-lantaarn", alt: "LED-lantaarn", grid: "sm:col-span-2 sm:row-span-3", mobile: "aspect-square", inset: "p-[12%]" },
  { id: "noodradio-slinger", alt: "Noodradio met slinger en zonnepaneel", grid: "sm:col-span-2 sm:row-span-3", mobile: "aspect-square", inset: "p-[12%]" },
  { id: "kaarsen-aansteker", alt: "100 waxinelichtjes", grid: "sm:col-span-2 sm:row-span-2", mobile: "hidden sm:block aspect-square", inset: "p-[10%]" },
  { id: "fleece-deken", alt: "Fleecedeken", grid: "sm:col-span-2 sm:row-span-2", mobile: "hidden sm:block aspect-square", inset: "p-[10%]" },
];

export function HeroPhotos({ className }: { className?: string }) {
  return (
    <div className={clsx("grid grid-cols-2 gap-2.5 sm:aspect-[4/3] sm:grid-flow-dense sm:grid-cols-6 sm:grid-rows-6 sm:gap-3", className)}>
      {tiles.map((t, i) => (
        <ProductImage
          key={t.id}
          productId={t.id}
          alt={t.alt}
          priority={i === 0}
          inset={t.inset}
          sizes={i === 0 ? "(min-width: 1024px) 480px, 100vw" : "(min-width: 1024px) 240px, 50vw"}
          className={clsx("rounded-[14px] sm:!aspect-auto sm:h-full", t.mobile, t.grid)}
        />
      ))}
    </div>
  );
}
