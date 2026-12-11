"use client";

import { useState } from "react";
import type { Job } from "@/data/profile";
import { Rich } from "./ui";

export default function ExperienceList({ jobs }: { jobs: Job[] }) {
  return (
    <div>
      {jobs.map((j) => (
        <JobRow key={j.company} job={j} />
      ))}
      <div className="border-t border-line" />
    </div>
  );
}

function JobRow({ job }: { job: Job }) {
  const [all, setAll] = useState(false);
  const limit = job.collapseAfter ?? job.bullets.length;
  const shown = all ? job.bullets : job.bullets.slice(0, limit);
  return (
    <article className="group grid gap-2 border-t border-line py-9 md:grid-cols-[200px_1fr] md:gap-8">
      <div className="font-mono text-xs leading-[1.8] text-dim transition-colors group-hover:text-red">
        {job.when}
        <br />
        {job.where}
      </div>
      <div>
        <h3 className="font-display text-[22px] font-semibold text-fg">{job.company}</h3>
        <div className="mb-3.5 mt-1 font-mono text-[13px] text-muted">{job.role}</div>
        {job.blurb && <p className="text-[15px]">{job.blurb}</p>}
        <ul className="mt-4 grid gap-3">
          {shown.map((b, i) => (
            <li key={i} className="relative pl-5 text-[15px]">
              <span className="absolute left-0 font-mono text-red">→</span>
              <Rich text={b} />
            </li>
          ))}
        </ul>
        {job.bullets.length > limit && (
          <button
            onClick={() => setAll((a) => !a)}
            aria-expanded={all}
            className="mt-3.5 font-mono text-xs text-muted underline underline-offset-4 hover:text-fg"
          >
            {all ? "Show fewer ↑" : `Show all ${job.bullets.length} highlights ↓`}
          </button>
        )}
      </div>
    </article>
  );
}
