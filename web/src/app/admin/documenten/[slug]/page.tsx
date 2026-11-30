import Link from "next/link";
import { notFound } from "next/navigation";
import data from "@/data/admin/docs.generated.json";
import { Markdown, tableOfContents } from "@/components/admin/Markdown";
import { formatDate } from "../../_components/ui";

export function generateStaticParams() {
  return data.docs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: data.docs.find((d) => d.slug === slug)?.title ?? "Document" };
}

export default async function AdminDocument({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = data.docs.find((d) => d.slug === slug);
  if (!doc) notFound();
  const toc = tableOfContents(doc.content);
  const siblings = data.docs.filter((d) => d.category === doc.category);

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="text-sm lg:sticky lg:top-6 lg:self-start">
        <Link href="/admin/documenten" className="font-semibold text-pine hover:underline">
          ← Alle documenten
        </Link>
        {toc.length ? (
          <nav aria-label="Inhoud" className="mt-5">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Op deze pagina</div>
            <ul className="space-y-1.5">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="text-ink hover:text-pine">
                    {t.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <nav aria-label={doc.category} className="mt-6 hidden lg:block">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{doc.category}</div>
          <ul className="space-y-1.5">
            {siblings.map((s) => (
              <li key={s.slug}>
                <Link href={`/admin/documenten/${s.slug}`} className={s.slug === doc.slug ? "font-semibold text-pine" : "text-muted hover:text-ink"}>
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <article className="min-w-0 max-w-3xl rounded-xl border border-line bg-surface p-6 sm:p-8">
        <div className="mb-4 font-mono text-[11px] text-muted">
          {doc.file} · bijgewerkt {formatDate(doc.updatedAt, true)}
        </div>
        <Markdown content={doc.content} file={doc.file} />
      </article>
    </div>
  );
}
