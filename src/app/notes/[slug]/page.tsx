import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNote, notes } from "@/data/notes";
import { Section } from "@/components/ui";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return notes.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const n = getNote(slug);
  if (!n) return {};
  return {
    title: n.title,
    description: n.excerpt,
    alternates: { canonical: `/notes/${n.slug}` },
    robots: n.draft ? { index: false } : undefined,
  };
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const n = getNote(slug);
  if (!n) notFound();
  const i = notes.findIndex((x) => x.slug === slug);
  const next = notes[(i + 1) % notes.length];
  return (
    <Section>
      <article className="mx-auto max-w-[720px]">
        <Link href="/notes" className="font-mono text-xs text-dim hover:text-red">← All notes</Link>
        <div className="mt-8 flex gap-3 font-mono text-[11px] uppercase tracking-wider text-dim">
          <span>{n.tag}</span>
          <span>{n.minutes} min</span>
          {n.draft && <span className="border border-red px-1.5 text-red">draft</span>}
        </div>
        <h1 className="mt-3 font-display text-[clamp(30px,5vw,46px)] font-semibold leading-[1.1] tracking-[-0.02em] text-fg">{n.title}</h1>
        <div className="prose-note mt-10">
          {n.blocks.map((b, k) =>
            b.t === "h" ? (
              <h2 key={k} className="mb-2 mt-9 border-l-2 border-red pl-3 font-display text-xl font-medium text-fg">{b.text}</h2>
            ) : b.t === "code" ? (
              <pre key={k} className="mb-5 overflow-x-auto border border-line bg-surface p-4 font-mono text-[13px] leading-[1.7] text-fg">{b.text}</pre>
            ) : b.t === "note" ? (
              <p key={k} className="border border-line2 p-4 font-mono !text-xs text-dim">{b.text}</p>
            ) : (
              <p key={k}>{b.text}</p>
            ),
          )}
        </div>
        <div className="mt-14 border-t border-line pt-6">
          <span className="font-mono text-[11px] uppercase tracking-wider text-dim">Next note</span>
          <Link href={`/notes/${next.slug}`} className="mt-1 block font-display text-xl text-fg hover:text-red">{next.title} →</Link>
        </div>
      </article>
    </Section>
  );
}
