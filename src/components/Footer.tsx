import Link from "next/link";
import { profile } from "@/data/profile";

export default function Footer() {
  return (
    <>
      <footer className="relative z-10 border-t border-line py-7 font-mono text-xs text-dim">
        <div className="mx-auto flex max-w-[1080px] flex-wrap justify-between gap-3 px-6">
          <span>© {profile.name}</span>
          <span>Last updated: {profile.lastUpdated}</span>
          <Link href="/#top" className="hover:text-fg">Back to top ↑</Link>
        </div>
      </footer>
      <a
        href={`https://wa.me/${profile.phoneRaw}?text=${encodeURIComponent(profile.waMessage)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message on WhatsApp"
        className="fixed bottom-5 right-5 z-[60] grid h-12 w-12 place-items-center border border-fg bg-bg font-mono text-xs font-semibold text-fg transition-colors hover:border-red hover:bg-red hover:text-white"
      >
        WA
      </a>
    </>
  );
}
