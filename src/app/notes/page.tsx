import type { Metadata } from "next";
import Link from "next/link";
import { notes } from "@/data/notes";
import { H2, Section, SectionLabel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Engineering notes",
  description: "Short write-ups on event-driven fintech systems, market data and deterministic trading infrastructure.",
  alternates: { canonical: "/notes" },
  robots: { index: false }, // all notes are still drafts
};

export default function NotesIndex() {
  return (
    <Section>
      <SectionLabel n="00">Engineering notes</SectionLabel>
      <H2>Things I&apos;ve learned the hard way.</H2>
      <div className="mt-9 grid gap-px border border-line bg-line">
        {notes.map((n) => (
          <Link key={n.slug} href={`/notes/${n.slug}`} className="group flex flex-col gap-2 bg-bg p-7 transition-colors hover:bg-surface">
            <div className="flex gap-3 font-mono text-[11px] uppercase tracking-wider text-dim">
              <span>{n.tag}</span>
              <span>{n.minutes} min</span>
              {n.draft && <span className="border border-red px-1.5 text-red">draft</span>}
            </div>
            <h2 className="font-display text-2xl font-medium text-fg decoration-red decoration-2 underline-offset-[6px] group-hover:underline">{n.title}</h2>
            <p>{n.excerpt}</p>
          </Link>
        ))}
      </div>
    </Section>
  );
}
