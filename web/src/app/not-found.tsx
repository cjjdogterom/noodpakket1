import Link from "next/link";
import clsx from "clsx";
import { buttonClass, container } from "@/components/ui/styles";

export default function NotFound() {
  return (
    <div className={clsx(container, "py-24 text-center")}>
      <p className="text-sm text-muted">404</p>
      <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl">Deze pagina staat niet op de paklijst</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-ink/80">Misschien is hij verplaatst. Begin bij het noodpakket of op de homepage.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/pakket" className={buttonClass("primary")}>
          Bekijk het noodpakket
        </Link>
        <Link href="/" className={buttonClass("secondary")}>
          Naar de homepage
        </Link>
      </div>
    </div>
  );
}
