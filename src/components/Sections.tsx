import Link from "next/link";
import { education, jobs, profile, stats, why, principles } from "@/data/profile";
import { notes } from "@/data/notes";
import { Counter, Flip, H2, Reveal, Section, SectionLabel, Tag, btnGhost } from "./ui";
import ExperienceList from "./ExperienceList";
import DataFlow from "./flow/DataFlow";

export function Stats() {
  return (
    <Section className="!pt-6 !pb-0">
      <Reveal>
        <div className="grid border border-line md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.key} className="group relative border-b border-line p-8 transition-colors last:border-b-0 hover:bg-surface md:border-b-0 md:border-r md:last:border-r-0">
              <span className="absolute left-0 top-[-1px] h-0.5 w-0 bg-red transition-all duration-500 group-hover:w-full" />
              <span className="mb-3.5 block font-mono text-[11px] uppercase tracking-widest text-dim">{s.key}</span>
              <div className="font-display text-[clamp(34px,5vw,56px)] font-semibold leading-none tracking-[-0.03em] text-fg">
                {"flip" in s ? <Flip from={s.flip[0]} to={s.flip[1]} /> : <Counter to={s.value} prefix={s.prefix} suffix={s.suffix} />}
              </div>
              <p className="mt-3 text-sm">{s.text}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

export function About() {
  return (
    <Section id="about">
      <Reveal>
        <SectionLabel n="01">Why work with me</SectionLabel>
        <H2>Money systems and market systems, built to survive bad days.</H2>
        <p className="max-w-[640px] text-[17px]">
          Most of my work sits where correctness matters more than cleverness: payments, ledgers, broker integrations
          and real-time data.
        </p>
      </Reveal>
      <Reveal>
        <div className="mt-10 grid gap-px border border-line bg-line md:grid-cols-2">
          {why.map((w) => (
            <div key={w.id} className="bg-bg p-7 transition-colors hover:bg-surface">
              <span className="mb-3 block font-mono text-[11px] text-red">{w.id}</span>
              <h3 className="mb-2 font-display text-lg font-medium text-fg">{w.title}</h3>
              <p>{w.text}</p>
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal>
        <blockquote className="mt-12 max-w-[820px] border-l-[3px] border-red pl-6 font-display text-[clamp(20px,3vw,30px)] font-medium leading-[1.35] text-fg">
          I enjoy building systems that don&apos;t just work in ideal conditions, but continue to work when things get complicated.
        </blockquote>
        <div className="mt-8 flex flex-wrap gap-2.5">
          {principles.map((p) => (
            <Tag key={p}>{p}</Tag>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

export function Experience() {
  return (
    <Section id="experience">
      <Reveal>
        <SectionLabel n="02">Experience</SectionLabel>
        <H2>Where I&apos;ve worked.</H2>
      </Reveal>
      <Reveal className="mt-9">
        <ExperienceList jobs={jobs} />
      </Reveal>
    </Section>
  );
}

export function Flow() {
  return (
    <Section id="flow">
      <Reveal>
        <SectionLabel n="03">Featured project</SectionLabel>
        <H2>FLOW v2: automated order-flow trading.</H2>
        <p className="max-w-[680px] text-[17px]">
          An event-driven system for CME futures (gold, MNQ, MES). It derives footprint, delta, volume profile, big
          trades and an order-book liquidity map from the raw tick and DOM feed in real time, and trades a simulated
          account on AWS EC2. The diagram below is a live, simplified simulation of how one tick becomes a decision.
          Click a stage, trip a risk guard, or replay the session.
        </p>
      </Reveal>
      <Reveal className="mt-10">
        <DataFlow />
      </Reveal>
      <Reveal>
        <div className="mt-7 grid gap-px border border-line bg-line md:grid-cols-3">
          {[
            ["Deterministic by design", "Strategies emit trade intents and never touch the SDK or place orders. Every market event is recorded, so sessions replay identically, verified by automated tests."],
            ["Layered risk controls", "Daily loss limit, order-rate and churn limits, size cap, daily-halt flattening, data-lag guard, and a real-account lockout that refuses and disarms on any non-simulated account."],
            ["Operated like a service", "Telegram watchdog, nightly reports, and a backtester over about 6 years of 1-minute data."],
          ].map(([t, d]) => (
            <div key={t} className="bg-bg p-6">
              <h4 className="mb-2 font-display text-base font-medium text-fg">
                <span className="mr-2.5 inline-block h-2 w-2 bg-red" />
                {t}
              </h4>
              <p className="text-sm">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {["Java", "Python", "MotiveWave SDK", "Rithmic", "AWS EC2"].map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <div className="mt-6">
          <a className={btnGhost} href={profile.repo} target="_blank" rel="noopener noreferrer">View on GitHub ↗</a>
        </div>
      </Reveal>
    </Section>
  );
}

export function NotesPreview() {
  return (
    <Section id="notes">
      <Reveal>
        <SectionLabel n="05">Engineering notes</SectionLabel>
        <H2>Things I&apos;ve learned the hard way.</H2>
        <p className="max-w-[640px] text-[17px]">Short write-ups from the systems above.</p>
      </Reveal>
      <Reveal className="mt-9">
        <div className="grid gap-px border border-line bg-line md:grid-cols-3">
          {notes.map((n) => (
            <Link key={n.slug} href={`/notes/${n.slug}`} className="group flex flex-col gap-3 bg-bg p-6 transition-colors hover:bg-surface">
              <div className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-dim">
                <span>{n.tag}</span>
                {n.draft && <span className="border border-red px-1.5 text-red">draft</span>}
              </div>
              <h3 className="font-display text-[19px] font-medium leading-snug text-fg decoration-red decoration-2 underline-offset-[5px] group-hover:underline">
                {n.title}
              </h3>
              <p className="text-sm">{n.excerpt}</p>
              <span className="mt-auto font-mono text-xs text-fg transition-colors group-hover:text-red">
                Read · {n.minutes} min →
              </span>
            </Link>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

export function Education() {
  return (
    <Section id="education" className="!py-6">
      <Reveal>
        <SectionLabel n="06">Education</SectionLabel>
        <div className="grid gap-2 border-y border-line py-7 md:grid-cols-[200px_1fr] md:gap-8">
          <div className="font-mono text-xs leading-[1.8] text-dim">
            {education.when}
            <br />
            {education.where}
          </div>
          <div>
            <h3 className="font-display text-xl font-medium text-fg">{education.school}</h3>
            <div className="font-mono text-[13px]">{education.degree}</div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
