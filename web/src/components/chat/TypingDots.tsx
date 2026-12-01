/** Drie puntjes die om de beurt oplichten: "aan het typen…". Respecteert reduced motion. */
export function TypingDots({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2" role="status">
      <span className="inline-flex items-end gap-1" aria-hidden="true">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 rounded-full bg-current opacity-40 motion-safe:animate-bounce"
            style={{ animationDelay: `${delay}ms`, animationDuration: "1s" }}
          />
        ))}
      </span>
      <span className="text-xs">{label}</span>
    </span>
  );
}
