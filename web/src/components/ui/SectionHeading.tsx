import clsx from "clsx";
import { eyebrow as eyebrowClass } from "./styles";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  as: Tag = "h2",
  className,
  id,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
  id?: string;
}) {
  return (
    <div className={clsx("max-w-2xl", className)}>
      {eyebrow && <p className={eyebrowClass}>{eyebrow}</p>}
      <Tag
        id={id}
        className={clsx(
          "font-display font-extrabold leading-[1.05] text-ink",
          eyebrow && "mt-3",
          Tag === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl",
        )}
      >
        {title}
      </Tag>
      {intro && <div className="mt-4 text-lg leading-relaxed text-ink/80">{intro}</div>}
    </div>
  );
}
