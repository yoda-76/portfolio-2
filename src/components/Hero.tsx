"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/profile";
import { Reveal, btnGhost, btnSolid } from "./ui";

function Typed({ lines }: { lines: string[] }) {
  const [text, setText] = useState(lines[0]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let l = 0;
    let c = 0;
    let del = false;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      const s = lines[l];
      setText(s.slice(0, c));
      if (!del && c < s.length) {
        c++;
        t = setTimeout(step, 32);
      } else if (!del) {
        del = true;
        t = setTimeout(step, 2200);
      } else if (c > 0) {
        c--;
        t = setTimeout(step, 14);
      } else {
        del = false;
        l = (l + 1) % lines.length;
        t = setTimeout(step, 300);
      }
    };
    c = 0;
    step();
    return () => clearTimeout(t);
  }, [lines]);
  return <span className="caret">{text}</span>;
}

const facts = [
  ["BASED IN", "Bengaluru, IN"],
  ["NOW", "SDE-I @ Belong"],
  ["STACK", "Python · TypeScript · Go"],
  ["REPLY TIME", "24–48 hours"],
];

export default function Hero() {
  return (
    <header id="top" className="relative z-10 mx-auto max-w-[1080px] px-6 pb-[72px] pt-[88px]">
      <Reveal>
        <div className="mb-8 inline-flex items-center gap-2.5 border border-line2 px-3 py-1.5 font-mono text-xs text-muted">
          <span className="dot-live h-[7px] w-[7px] rounded-full" />
          Open to full-time backend roles · remote / hybrid / Bengaluru
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <h1 className="max-w-[900px] font-display text-[clamp(40px,8vw,88px)] font-bold leading-[1.02] tracking-[-0.035em] text-fg">
          I build systems that move <em className="not-italic text-red">money</em>{" "}
          <span className="text-dim">and process markets</span>
          <span className="text-red">.</span>
        </h1>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-7 min-h-[1.5em] font-mono text-[13px] tracking-[0.04em] text-muted" aria-label={profile.typed[0]}>
          <Typed lines={profile.typed} />
        </p>
        <p className="mt-5 max-w-[620px] text-[17px]">
          Backend engineer, 1.5+ years. I work on fintech platforms and my own trading infrastructure: ledgers, event
          pipelines, market data. I like taking things from idea to production and keeping them running when it gets
          complicated.
        </p>
      </Reveal>
      <Reveal delay={0.15}>
        <div className="mt-9 flex flex-wrap gap-3">
          <a className={btnSolid} href="#contact">Get in touch →</a>
          <a className={btnGhost} href={profile.resume} download>Resume (PDF)</a>
          <a className={btnGhost} href={profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
      </Reveal>
      <Reveal delay={0.2}>
        <div className="mt-16 grid grid-cols-2 border-y border-line md:grid-cols-4">
          {facts.map(([k, v]) => (
            <div key={k} className="py-4 font-mono text-xs text-dim">
              {k}
              <b className="mt-1 block text-sm font-medium text-fg">{v}</b>
            </div>
          ))}
        </div>
      </Reveal>
    </header>
  );
}
