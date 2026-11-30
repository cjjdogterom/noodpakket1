import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/** Zet links naar andere .md-bestanden om naar admin-documentpagina's. */
function resolveHref(href: string | undefined, currentFile: string): string | undefined {
  if (!href || /^(https?:|mailto:|#)/.test(href)) return href;
  const [target, hash] = href.split("#");
  if (!target.endsWith(".md")) return href;
  const baseDir = currentFile.replace(/^docs\//, "").split("/").slice(0, -1);
  const parts = [...baseDir];
  for (const seg of target.replace(/^docs\//, "").split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== ".") parts.push(seg);
  }
  const slug = parts.join("--").replace(/\.md$/, "");
  return `/admin/documenten/${slug}${hash ? `#${hash}` : ""}`;
}

function slugify(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/(^-|-$)/g, "");
}

function textOf(children: React.ReactNode): string {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(textOf).join("");
  if (children && typeof children === "object" && "props" in children) return textOf((children as { props: { children?: React.ReactNode } }).props.children);
  return "";
}

export function Markdown({ content, file }: { content: string; file: string }) {
  const components: Components = {
    h1: ({ children }) => <h1 className="mb-4 font-display text-3xl font-bold leading-tight">{children}</h1>,
    h2: ({ children }) => (
      <h2 id={slugify(textOf(children))} className="mb-3 mt-10 scroll-mt-6 border-b border-line pb-2 font-display text-xl font-bold">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 id={slugify(textOf(children))} className="mb-2 mt-7 scroll-mt-6 text-lg font-bold">
        {children}
      </h3>
    ),
    h4: ({ children }) => <h4 className="mb-2 mt-5 font-bold">{children}</h4>,
    p: ({ children }) => <p className="my-3 leading-relaxed">{children}</p>,
    ul: ({ children }) => <ul className="my-3 list-disc space-y-1.5 pl-6 marker:text-pine">{children}</ul>,
    ol: ({ children }) => <ol className="my-3 list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-pine">{children}</ol>,
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="my-5 rounded-xl border-l-4 border-lamp bg-lamp-soft px-5 py-3 [&>p]:my-1.5">{children}</blockquote>
    ),
    a: ({ href, children }) => {
      const resolved = resolveHref(href, file);
      const cls = "font-semibold text-pine underline decoration-line underline-offset-2 hover:decoration-pine";
      return resolved?.startsWith("/") ? (
        <Link href={resolved} className={cls}>
          {children}
        </Link>
      ) : (
        <a href={resolved} target="_blank" rel="noreferrer" className={cls}>
          {children}
        </a>
      );
    },
    table: ({ children }) => (
      <div className="my-5 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[560px] border-collapse text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => <thead className="bg-paper">{children}</thead>,
    th: ({ children }) => <th className="border-b border-line px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">{children}</th>,
    td: ({ children }) => <td className="border-b border-line px-3 py-2 align-top">{children}</td>,
    code: ({ children, className }) =>
      className ? (
        <code className={`${className} block`}>{children}</code>
      ) : (
        <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>
      ),
    pre: ({ children }) => <pre className="my-4 overflow-x-auto rounded-xl bg-ink p-4 font-mono text-xs leading-relaxed text-white">{children}</pre>,
    hr: () => <hr className="my-8 border-line" />,
    strong: ({ children }) => <strong className="font-bold">{children}</strong>,
  };

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {content}
    </ReactMarkdown>
  );
}

export function tableOfContents(content: string) {
  return [...content.matchAll(/^##\s+(.+)$/gm)].map((m) => {
    const text = m[1].replace(/[*_`]/g, "").trim();
    return { text, id: slugify(text) };
  });
}
