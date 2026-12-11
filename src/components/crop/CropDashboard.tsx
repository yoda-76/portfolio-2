"use client";

import { useEffect, useMemo, useState } from "react";

type Run = {
  hit: number; base: number; prec: number | null; rec: number | null;
  ci: (number | null)[]; diff: (number | null)[]; sig: boolean; n: number; eff_n: number;
  ret: Record<string, [number, number, number]>;
  seasons: [number, number, number | null, number | null][];
};
type Payload = {
  generated: string; date_from: string; date_to: string;
  grid: { scope: string[]; model: string[]; window: number[]; horizon: number[]; cloud: number[] };
  default: { scope: string; model: string; window: number; horizon: number; cloud: number };
  costs: string[];
  results: Record<string, Run | null>;
  series: { week: string[]; price: Record<string, (number | null)[]>; ndvi: Record<string, Record<string, (number | null)[]>> };
};
type Sel = Payload["default"] & { cost: string };

const pct = (v: number | null | undefined, signed = false) =>
  v == null ? "—" : `${signed && v > 0 ? "+" : ""}${(v * 100).toFixed(1)}%`;
const key = (s: Sel) => `${s.scope}|${s.model}|${s.window}|${s.horizon}|${s.cloud}`;

const LABELS = {
  scope: "Districts",
  model: "Model",
  window: "NDVI change window",
  horizon: "Prediction horizon",
  cloud: "Max cloudy pixels per image",
  cost: "Round-trip cost",
} as const;
const fmt = (k: keyof typeof LABELS, v: string | number) =>
  k === "scope" ? (v === "Both" ? "Indore + Ujjain" : String(v))
  : k === "model" ? (v === "gbm" ? "Gradient boosting" : "Logistic regression")
  : k === "window" || k === "horizon" ? `${v} weeks`
  : pct(Number(v));

function Picker({ k, options, value, onChange }: {
  k: keyof typeof LABELS; options: (string | number)[]; value: string | number; onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-dim">{LABELS[k]}</span>
      <select
        value={String(value)}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-line2 bg-surface px-3 py-2 font-mono text-[13px] text-fg focus:border-red focus:outline-none"
      >
        {options.map((o) => <option key={String(o)} value={String(o)}>{fmt(k, o)}</option>)}
      </select>
    </label>
  );
}

function Card({ k, v, s }: { k: string; v: string; s?: string }) {
  return (
    <div className="bg-bg p-5">
      <div className="font-mono text-[11px] uppercase tracking-wider text-dim">{k}</div>
      <div className="mt-2 whitespace-nowrap font-display text-[clamp(18px,1.9vw,26px)] font-semibold text-fg">{v}</div>
      {s && <div className="mt-1 text-[13px] text-dim">{s}</div>}
    </div>
  );
}

function Chart({ data, district, cloud, testSeason }: { data: Payload; district: string; cloud: number; testSeason?: number }) {
  const W = 960, H = 280, L = 48, R = 56, T = 16, B = 30;
  const weeks = data.series.week, n = weeks.length;
  const ndvi = data.series.ndvi[String(cloud)][district], price = data.series.price[district];
  const x = (i: number) => L + (i / (n - 1)) * (W - L - R);
  const ext = (a: (number | null)[]) => {
    const f = a.filter((v): v is number => v != null);
    const lo = Math.min(...f), hi = Math.max(...f), p = (hi - lo) * 0.06 || 1;
    return [lo - p, hi + p];
  };
  const [n0, n1] = ext(ndvi), [p0, p1] = ext(price);
  const yN = (v: number) => H - B - ((v - n0) / (n1 - n0)) * (H - T - B);
  const yP = (v: number) => H - B - ((v - p0) / (p1 - p0)) * (H - T - B);
  const path = (a: (number | null)[], y: (v: number) => number) => {
    let d = "", pen = false;
    a.forEach((v, i) => {
      if (v == null) { pen = false; return; }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`; pen = true;
    });
    return d;
  };
  const years = weeks.map((w, i) => (i > 0 && w.slice(5, 7) === "01" && weeks[i - 1].slice(5, 7) !== "01" ? i : -1)).filter((i) => i >= 0);
  const testIdx = testSeason ? weeks.findIndex((w) => w >= `${testSeason - 1}-07-01`) : -1;
  const ticks = [0, 1, 2, 3, 4];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Weekly NDVI and modal price for ${district}`}>
      {ticks.map((k) => {
        const yy = T + (k * (H - T - B)) / 4;
        return (
          <g key={k}>
            <line x1={L} x2={W - R} y1={yy} y2={yy} stroke="#262626" />
            <text x={L - 8} y={yy + 4} textAnchor="end" className="fill-dim font-mono text-[11px]">{(n1 - (k * (n1 - n0)) / 4).toFixed(2)}</text>
            <text x={W - R + 8} y={yy + 4} className="fill-dim font-mono text-[11px]">{Math.round(p1 - (k * (p1 - p0)) / 4)}</text>
          </g>
        );
      })}
      {years.map((i) => <text key={i} x={x(i)} y={H - 8} textAnchor="middle" className="fill-dim font-mono text-[11px]">{weeks[i].slice(0, 4)}</text>)}
      {testIdx > 0 && (
        <g>
          <rect x={x(testIdx)} y={T} width={W - R - x(testIdx)} height={H - T - B} fill="#ff3b3b" opacity={0.05} />
          <line x1={x(testIdx)} x2={x(testIdx)} y1={T} y2={H - B} stroke="#ff3b3b" strokeDasharray="4 4" opacity={0.7} />
          <text x={x(testIdx) + 6} y={T + 12} className="fill-red font-mono text-[11px]">test period</text>
        </g>
      )}
      <path d={path(ndvi, yN)} fill="none" stroke="#4ade80" strokeWidth={1.6} />
      <path d={path(price, yP)} fill="none" stroke="#f59e0b" strokeWidth={1.6} opacity={0.9} />
    </svg>
  );
}

export default function CropDashboard() {
  const [data, setData] = useState<Payload | null>(null);
  const [err, setErr] = useState(false);
  const [sel, setSel] = useState<Sel | null>(null);
  const [district, setDistrict] = useState("Indore");

  useEffect(() => {
    fetch("/crop-health/results.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Payload) => { setData(d); setSel({ ...d.default, cost: d.costs[0] }); })
      .catch(() => setErr(true));
  }, []);

  const sigCount = useMemo(() => (data ? Object.values(data.results).filter((r) => r?.sig).length : 0), [data]);

  if (err) return <p className="font-mono text-sm text-red">Could not load results.</p>;
  if (!data || !sel) return <p className="font-mono text-sm text-dim">Loading results…</p>;

  const run = data.results[key(sel)];
  const isDefault = (Object.keys(data.default) as (keyof Payload["default"])[]).every((k) => data.default[k] === sel[k]);
  const total = Object.keys(data.results).length;
  const set = (k: keyof Sel) => (v: string) =>
    setSel((s) => s && ({ ...s, [k]: k === "scope" || k === "model" || k === "cost" ? v : Number(v) }));
  const districts = Object.keys(data.series.price);
  const r = run?.ret[sel.cost];

  return (
    <div className="grid gap-px border border-line bg-line lg:grid-cols-[260px_1fr]">
      <div className="space-y-4 bg-surface p-5">
        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-red">Settings</div>
        {(["scope", "model", "window", "horizon", "cloud"] as const).map((k) => (
          <Picker key={k} k={k} options={data.grid[k]} value={sel[k]} onChange={set(k)} />
        ))}
        <Picker k="cost" options={data.costs} value={sel.cost} onChange={set("cost")} />
        <button
          onClick={() => setSel({ ...data.default, cost: data.costs[0] })}
          disabled={isDefault}
          className="w-full border border-line2 px-3 py-2 font-mono text-xs uppercase tracking-wider text-fg transition-colors hover:border-red hover:text-red disabled:cursor-default disabled:opacity-40 disabled:hover:border-line2 disabled:hover:text-fg"
        >
          Reset to pre-set default
        </button>
        <p className="text-[12px] leading-relaxed text-dim">
          All {total} combinations were backtested offline. Changing a setting only looks up a stored result.
        </p>
      </div>

      <div className="min-w-0 bg-bg">
        {!run ? (
          <p className="p-6 font-mono text-sm text-dim">No test predictions for this combination.</p>
        ) : (
          <>
            <div className={`border-b border-line p-5 ${run.sig ? "bg-[#0f1f15]" : "bg-[#1f1708]"}`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${isDefault ? "border-red text-red" : "border-line2 text-dim"}`}>
                  {isDefault ? "Pre-set default · the answer" : "Exploratory setting"}
                </span>
              </div>
              <p className="mt-3 font-display text-lg font-medium text-fg">
                {run.sig
                  ? isDefault ? "The NDVI model beats the baseline." : "Nominally beats the baseline at this setting."
                  : "No reliable signal: the model does not beat the baseline."}
              </p>
              <p className="mt-1 text-[13px] text-muted">
                Hit-rate gain over baseline, 95% CI: {pct(run.diff[0])} to {pct(run.diff[1])}. About {run.eff_n} independent
                observations. Test seasons: {run.seasons.map((s) => s[0]).join(", ")}.
              </p>
              {!isDefault && (
                <p className="mt-2 text-[12px] text-dim">
                  {sigCount} of {total} settings look significant on their own. When you try many settings, some will look good
                  by chance; only the pre-set default counts as the result.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-px border-b border-line bg-line xl:grid-cols-4">
              <Card k="Model hit rate" v={pct(run.hit)} s={`95% CI ${pct(run.ci[0])} to ${pct(run.ci[1])}`} />
              <Card k="Baseline hit rate" v={pct(run.base)} s="last month's direction" />
              <Card k="Precision / recall" v={`${pct(run.prec)} / ${pct(run.rec)}`} s="for 'price goes up' calls" />
              <Card k={`Return after ${pct(Number(sel.cost))} cost`} v={pct(r?.[0], true)} s={`baseline ${pct(r?.[1], true)} · ${r?.[2]} trades`} />
            </div>

            <div className="border-b border-line p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-5 font-mono text-[11px] uppercase tracking-wider text-dim">
                  <span><i className="mr-2 inline-block h-0.5 w-4 bg-[#4ade80] align-middle" />NDVI (left)</span>
                  <span><i className="mr-2 inline-block h-0.5 w-4 bg-[#f59e0b] align-middle" />Price ₹/quintal (right)</span>
                </div>
                <div className="flex gap-1">
                  {districts.map((d) => (
                    <button key={d} onClick={() => setDistrict(d)}
                      className={`border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${district === d ? "border-red text-fg" : "border-line2 text-dim hover:text-fg"}`}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <Chart data={data} district={district} cloud={sel.cloud} testSeason={run.seasons[0]?.[0]} />
            </div>

            <div className="overflow-x-auto p-5">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="font-mono text-[11px] uppercase tracking-wider text-dim">
                    <th className="pb-2 text-left font-normal">Season</th>
                    <th className="pb-2 text-right font-normal">Weeks</th>
                    <th className="pb-2 text-right font-normal">Model hit</th>
                    <th className="pb-2 text-right font-normal">Baseline hit</th>
                  </tr>
                </thead>
                <tbody>
                  {run.seasons.map(([s, n, h, b]) => (
                    <tr key={s} className="border-t border-line">
                      <td className="py-2 text-fg">{s - 1}–{String(s).slice(2)} rabi</td>
                      <td className="py-2 text-right font-mono">{n}</td>
                      <td className={`py-2 text-right font-mono ${h != null && b != null && h > b ? "text-fg" : ""}`}>{pct(h)}</td>
                      <td className="py-2 text-right font-mono">{pct(b)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-[12px] text-dim">
                If one season carries the result, it is not robust. Results generated {data.generated}.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
