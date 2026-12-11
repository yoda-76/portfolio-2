"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  ["About", "about"],
  ["Experience", "experience"],
  ["FLOW v2", "flow"],
  ["Crop signal", "/crop-health"],
  ["Skills", "skills"],
  ["Notes", "notes"],
  ["Verify", "verify"],
  ["FAQ", "faq"],
  ["Contact", "contact"],
] as const;

function Clock() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const tick = () =>
      setT(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }));
    tick();
    const i = setInterval(tick, 30000);
    return () => clearInterval(i);
  }, []);
  return (
    <span className="font-mono text-xs text-dim" aria-label="Local time in Bengaluru">
      {t} IST
    </span>
  );
}

export default function Nav() {
  const path = usePathname();
  const home = path === "/";
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setProgress((window.scrollY / Math.max(1, h.scrollHeight - window.innerHeight)) * 100);
      if (!home) return;
      let cur = "";
      for (const [, id] of links) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 140) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [home]);

  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-bg/75 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1080px] items-center justify-between px-6">
        <Link href="/" className="border border-fg px-2 py-0.5 font-mono text-[15px] font-semibold tracking-wide text-fg transition-colors hover:border-red hover:text-red" aria-label="Home">
          YS
        </Link>
        <div className="hidden gap-[22px] font-mono text-xs uppercase tracking-[0.08em] lg:flex">
          {links.map(([label, id]) => (
            <Link
              key={id}
              href={id.startsWith("/") ? id : `/#${id}`}
              className={`transition-colors hover:text-fg ${active === id || path === id ? "text-fg" : "text-muted"}`}
            >
              {active === id && <span className="mr-[7px] mb-[2px] inline-block h-[5px] w-[5px] bg-red align-middle" />}
              {label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <Clock />
          <button
            className="border border-line2 px-2.5 py-1 font-mono text-xs text-fg lg:hidden"
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "close" : "menu"}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-line bg-bg px-6 py-3 lg:hidden">
          {links.map(([label, id]) => (
            <Link
              key={id}
              href={id.startsWith("/") ? id : `/#${id}`}
              onClick={() => setOpen(false)}
              className="block border-b border-line py-3 font-mono text-sm uppercase tracking-wider text-muted last:border-0 hover:text-fg"
            >
              {label}
            </Link>
          ))}
        </div>
      )}
      <div className="absolute bottom-[-1px] left-0 h-0.5 bg-red" style={{ width: `${progress}%` }} />
    </nav>
  );
}
