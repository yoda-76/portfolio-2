"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { faqs, profile, skillFilters, skills, verifySteps, type SkillFilter } from "@/data/profile";
import { H2, Reveal, Section, SectionLabel, btnGhost, btnSolid } from "./ui";

/* ───────── skills ───────── */
export function Skills() {
  const [f, setF] = useState<"all" | SkillFilter>("all");
  return (
    <Section id="skills">
      <Reveal>
        <SectionLabel n="04">Technical skills</SectionLabel>
        <H2>What I work with.</H2>
        <div className="my-7 flex flex-wrap gap-2" role="group" aria-label="Filter skills">
          {skillFilters.map((s) => (
            <button
              key={s.id}
              onClick={() => setF(s.id)}
              aria-pressed={f === s.id}
              className={`border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                f === s.id ? "border-red bg-red text-white" : "border-line2 text-muted hover:border-red hover:text-fg"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((g) => {
            const dim = f !== "all" && !g.tags.includes(f);
            return (
              <div key={g.title} className={`bg-bg p-[22px] transition-opacity duration-300 ${dim ? "opacity-20" : ""}`}>
                <h4 className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-dim">{g.title}</h4>
                <p className="text-[14.5px] leading-[1.9] text-fg">{g.items.join(" · ")}</p>
              </div>
            );
          })}
        </div>
      </Reveal>
    </Section>
  );
}

/* ───────── verify ───────── */
export function Verify() {
  const [done, setDone] = useState<boolean[]>(verifySteps.map(() => false));
  const n = done.filter(Boolean).length;
  const total = verifySteps.length;
  return (
    <Section id="verify">
      <Reveal>
        <SectionLabel n="07">Recruiters</SectionLabel>
        <H2>Verify me in 10 minutes.</H2>
        <p className="max-w-[640px] text-[17px]">Don&apos;t take my word for it. Tick each step as you go.</p>
        <div className="mt-9 grid gap-10 md:grid-cols-[1.1fr_.9fr]">
          <ol className="border border-line">
            {verifySteps.map((s, i) => (
              <li key={s.t} className="flex items-start gap-4 border-b border-line p-5 last:border-b-0">
                <button
                  onClick={() => setDone((d) => d.map((x, j) => (j === i ? !x : x)))}
                  aria-pressed={done[i]}
                  aria-label={`Mark "${s.t}" as ${done[i] ? "not done" : "done"}`}
                  className={`mt-1 grid h-[18px] w-[18px] flex-none place-items-center border text-xs text-white ${done[i] ? "border-red bg-red" : "border-line2"}`}
                >
                  {done[i] ? "✓" : ""}
                </button>
                <div>
                  <span className={`block font-medium ${done[i] ? "text-dim line-through" : "text-fg"}`}>{s.t}</span>
                  <small className="block text-[13.5px]">
                    {s.d}{" "}
                    <a
                      href={s.link.href}
                      className="text-fg underline underline-offset-[3px]"
                      {...(s.link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {s.link.label}
                    </a>
                  </small>
                </div>
              </li>
            ))}
          </ol>
          <div>
            <div className="font-mono text-xs text-dim">
              {n} / {total} checks done
              <div className="mt-2 h-0.5 bg-line">
                <div className="h-full bg-red transition-all duration-500" style={{ width: `${(n / total) * 100}%` }} />
              </div>
            </div>
            {n === total && (
              <div className="mt-4 border border-red p-3.5 font-mono text-[13px] text-fg" role="status">
                ✓ Verified. Next step:{" "}
                <a href="#contact" className="underline">say hello →</a>
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

/* ───────── faq ───────── */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faq">
      <Reveal>
        <SectionLabel n="08">FAQ</SectionLabel>
        <H2>Quick answers.</H2>
        <div className="mt-8 border-t border-line">
          {faqs.map((f, i) => {
            const o = open === i;
            return (
              <div key={f.q} className="border-b border-line">
                <h3>
                  <button
                    onClick={() => setOpen(o ? null : i)}
                    aria-expanded={o}
                    aria-controls={`faq-${i}`}
                    className="flex w-full justify-between gap-5 py-[22px] text-left font-display text-lg font-medium text-fg transition-colors hover:text-red"
                  >
                    {f.q}
                    <span className={`font-mono text-lg transition-transform ${o ? "rotate-45 text-red" : "text-dim"}`}>+</span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {o && (
                    <motion.div
                      id={`faq-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[760px] pb-[22px] pr-10">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </Reveal>
    </Section>
  );
}

/* ───────── contact ───────── */
type Status = "idle" | "sending" | "sent" | "fallback" | "error";
export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries()) as Record<string, string>;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setStatus("sent");
        (e.target as HTMLFormElement).reset();
      } else if (res.status === 501) {
        // email service not configured: fall back to the visitor's mail app
        setStatus("fallback");
        location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Portfolio message from " + body.name)}&body=${encodeURIComponent(body.message + "\n\n" + body.email)}`;
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  const rows: [string, string, string, boolean][] = [
    ["Phone", profile.phone, `tel:+${profile.phoneRaw}`, false],
    ["WhatsApp", "message ↗", `https://wa.me/${profile.phoneRaw}?text=${encodeURIComponent(profile.waMessage)}`, true],
    ["LinkedIn", "/in/yadvendras ↗", profile.linkedin, true],
    ["GitHub", "/yoda-76 ↗", profile.github, true],
  ];
  const rowCls =
    "group flex w-full items-center justify-between border-t border-line py-4 text-left font-mono text-sm text-fg";

  return (
    <Section id="contact">
      <Reveal>
        <SectionLabel n="09">Contact</SectionLabel>
        <H2>Let&apos;s talk.</H2>
        <p className="max-w-[640px] text-[17px]">Hiring for a backend role, or have a hard systems problem? Send a note.</p>
        <div className="mt-9 grid gap-12 md:grid-cols-2">
          <div>
            <button onClick={copy} className={rowCls}>
              <span>{profile.email}</span>
              <span className="text-dim group-hover:text-red">{copied ? "copied ✓" : "copy ⧉"}</span>
            </button>
            {rows.map(([k, v, href, ext]) => (
              <a key={k} href={href} className={rowCls} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <span>{k === "Phone" ? v : k}</span>
                <span className="text-dim group-hover:text-red">{k === "Phone" ? "call ↗" : v}</span>
              </a>
            ))}
            <div className="border-t border-line" />
          </div>
          <form onSubmit={submit} className="grid gap-3.5" noValidate={false}>
            {/* honeypot: real people never see or fill this */}
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <Field label="Name"><input name="name" required maxLength={100} autoComplete="name" className={inp} /></Field>
            <Field label="Email"><input name="email" type="email" required maxLength={200} autoComplete="email" className={inp} /></Field>
            <Field label="Message"><textarea name="message" required maxLength={3000} className={`${inp} min-h-[120px] resize-y`} /></Field>
            <button className={btnSolid} type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send message →"}
            </button>
            <p className="font-mono text-[11px] text-dim" role="status">
              {status === "sent" && "✓ Sent. I'll reply within 24–48 hours."}
              {status === "fallback" && "Opening your email app to send this…"}
              {status === "error" && "Something went wrong. Please email me directly."}
              {status === "idle" && "Or email me directly. I usually reply within 24–48 hours."}
            </p>
          </form>
        </div>
      </Reveal>
    </Section>
  );
}
const inp = "w-full border border-line2 bg-surface px-3.5 py-3 text-[15px] text-fg focus:border-red focus:outline-none";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 font-mono text-[11px] uppercase tracking-widest text-dim">
      {label}
      {children}
    </label>
  );
}

export { btnGhost };
