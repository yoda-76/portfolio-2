"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionLabel({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.12em] text-dim">
      <span className="text-red">{n}</span>
      <span>/</span>
      <span>{children}</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 font-display text-[clamp(28px,4.4vw,44px)] font-semibold leading-[1.1] tracking-[-0.02em] text-fg">
      {children}
    </h2>
  );
}

export function Section({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative z-10 py-24 ${className}`}>
      <div className="mx-auto max-w-[1080px] px-6">{children}</div>
    </section>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="border border-line2 px-2.5 py-1 font-mono text-xs text-muted transition-colors hover:border-red hover:text-fg">
      {children}
    </span>
  );
}

const btnBase =
  "inline-flex items-center gap-2 border px-[18px] py-3 font-mono text-[13px] font-medium uppercase tracking-[0.06em] transition-colors";
export const btnSolid = `${btnBase} border-red bg-red text-white hover:border-red-d hover:bg-red-d`;
export const btnGhost = `${btnBase} border-line2 text-fg hover:border-red hover:text-red`;

export function Counter({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    let raf = 0;
    const t0 = performance.now();
    const f = (t: number) => {
      const p = Math.min((t - t0) / 1200, 1);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, to]);
  const shown = reduce ? to : v;
  return (
    <span ref={ref} className="tabular-nums">
      <span className="text-red">{prefix}</span>
      {shown}
      <span className="text-red">{suffix}</span>
    </span>
  );
}

export function Flip({ from, to }: { from: string; to: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setDone(true), reduce ? 0 : 900);
    return () => clearTimeout(t);
  }, [inView, reduce]);
  return (
    <span ref={ref} className={done ? "text-fg" : "text-muted"}>
      {done ? to : from}
    </span>
  );
}

/** Renders **bold** segments from plain strings. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((s, i) =>
        s.startsWith("**") ? (
          <b key={i} className="font-medium text-fg">
            {s.slice(2, -2)}
          </b>
        ) : (
          <span key={i}>{s}</span>
        ),
      )}
    </>
  );
}
