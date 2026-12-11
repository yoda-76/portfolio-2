"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Engine, Override, Packet, overrideAt, replayHash } from "@/lib/flowEngine";
import { STAGES } from "./stages";

/* ───────────────────────── types ───────────────────────── */
type Kind = "tick" | "delta" | "foot" | "prof" | "big" | "state" | "intent" | "order" | "log";
interface Group {
  left: number;
  pkt: Packet;
}
interface Pt {
  kind: Kind;
  a: number;
  lane: number;
  laneT: number;
  next: number;
  pkt: Packet;
  alpha: number;
  dying: boolean;
  dead: boolean;
  stamped?: boolean;
  rejected?: boolean;
  label?: string;
  group?: Group;
}
interface Fx {
  a: number;
  r: number;
  alpha: number;
}
interface Counters {
  events: number;
  intents: number;
  rejected: number;
  fills: number;
  logged: number;
}
interface Ui {
  cnt: Counters;
  hash: string;
  account: "sim" | "real";
  lag: boolean;
  last: (Packet | null)[];
  playing: boolean;
}
interface ReplayResult {
  n: number;
  live: string;
  replayed: string;
  ok: boolean;
  ms: number;
  seedNote: string;
}

const N_STAGES = STAGES.length;
const short = (r: string) => (r === "real-account lockout" ? "lockout" : r === "data-lag guard" ? "lag guard" : r === "order-rate limit" ? "order rate" : r);
const nodeA = (i: number) => (i + 0.5) / N_STAGES;
const BASE_SPEED = 0.2; // axis units / second
const BASE_RATE = 3.2; // events / second
const SEED = 20240826;

/* ───────────────────────── layout ───────────────────────── */
interface Layout {
  vertical: boolean;
  W: number;
  H: number;
  nw: number;
  nh: number;
  pad: number;
  span: number;
  cx: number;
  cy: number;
  logLane: number;
  lanes: number[];
}
function layoutFor(W: number): Layout {
  if (W >= 720) {
    const pad = 20;
    return { vertical: false, W, H: 262, nw: Math.min(126, (W - pad * 2) / N_STAGES - 14), nh: 68, pad, span: W - pad * 2, cx: 0, cy: 96, logLane: 120, lanes: [-36, -12, 12, 36] };
  }
  const pad = 24;
  const cx = W * 0.38;
  return { vertical: true, W, H: pad * 2 + N_STAGES * 92, nw: Math.min(210, W * 0.62), nh: 56, pad, span: N_STAGES * 92, cx, cy: 0, logLane: W - 30 - cx, lanes: [-56, -20, 20, 56] };
}
const ptAt = (L: Layout, a: number, lane: number) =>
  L.vertical ? { x: L.cx + lane, y: L.pad + a * L.span } : { x: L.pad + a * L.span, y: L.cy + lane };

/* ───────────────────────── component ───────────────────────── */
export default function DataFlow() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(0);
  const selRef = useRef(0);
  const [ui, setUi] = useState<Ui>({
    cnt: { events: 0, intents: 0, rejected: 0, fills: 0, logged: 0 },
    hash: "00000000",
    account: "sim",
    lag: false,
    last: new Array(N_STAGES).fill(null),
    playing: true,
  });
  const [speed, setSpeed] = useState(1);
  const [replay, setReplay] = useState<ReplayResult | null>(null);

  // everything the animation loop mutates lives in one ref (no re-render per frame)
  const sim = useRef({
    engine: new Engine(SEED),
    overrides: [] as Override[],
    pts: [] as Pt[],
    fx: [] as Fx[],
    flash: new Array(N_STAGES).fill(0) as number[],
    flashRed: new Array(N_STAGES).fill(0) as number[],
    readout: ["—", "—", "—", "—", "—", "—"] as string[],
    last: new Array(N_STAGES).fill(null) as (Packet | null)[],
    cnt: { events: 0, intents: 0, rejected: 0, fills: 0, logged: 0 } as Counters,
    acc: 0,
    playing: false,
    visible: false,
    speed: 1,
    reduce: false,
    logFlash: 0,
    hover: -1,
    dirty: true,
  });

  /* ── simulation helpers ── */
  const bump = () => {
    sim.current.dirty = true;
  };

  const stepInstant = useCallback(() => {
    const s = sim.current;
    const pkt = s.engine.process(overrideAt(s.overrides, s.engine.n));
    s.cnt.events++;
    s.cnt.logged++;
    s.last[0] = pkt;
    s.last[1] = pkt;
    s.last[2] = pkt;
    s.last[3] = pkt;
    s.readout[0] = `#${pkt.seq}`;
    s.readout[1] = `Δ ${pkt.feat.delta > 0 ? "+" : ""}${pkt.feat.delta}`;
    s.readout[2] = pkt.state.regime;
    s.readout[3] = pkt.intent ? `${pkt.intent.side} ${pkt.intent.qty}` : "—";
    if (pkt.intent && pkt.risk) {
      s.cnt.intents++;
      s.last[4] = pkt;
      if (pkt.risk.verdict === "rejected") {
        s.cnt.rejected++;
        s.readout[4] = `✗ ${short(pkt.risk.rule)}`;
      } else {
        s.readout[4] = "✓ approved";
        s.last[5] = pkt;
        s.readout[5] = pkt.order?.id ?? "—";
        s.cnt.fills++;
      }
    }
    s.flash.fill(0.8);
    bump();
  }, []);

  const emit = useCallback(() => {
    const s = sim.current;
    if (s.reduce) return stepInstant();
    const pkt = s.engine.process(overrideAt(s.overrides, s.engine.n));
    s.cnt.events++;
    s.pts.push({ kind: "tick", a: 0, lane: (Math.random() - 0.5) * 10, laneT: 0, next: 0, pkt, alpha: 1, dying: false, dead: false });
    bump();
  }, [stepInstant]);

  /* ── canvas + loop ── */
  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const s = sim.current;
    s.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mono = getComputedStyle(document.body).getPropertyValue("--font-jbmono").trim() || "monospace";
    const font = (px: number, w = 500) => `${w} ${px}px ${mono}, ui-monospace, monospace`;

    let L = layoutFor(wrap.clientWidth || 900);
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      L = layoutFor(wrap.clientWidth || 900);
      canvas.width = L.W * dpr;
      canvas.height = L.H * dpr;
      canvas.style.width = `${L.W}px`;
      canvas.style.height = `${L.H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
    });
    io.observe(wrap);

    if (s.reduce) for (let i = 0; i < 40; i++) stepInstant();
    else {
      s.playing = true;
      bump();
    }

    /* arrival logic: this is where data changes shape */
    const arrive = (p: Pt, i: number) => {
      const pkt = p.pkt;
      s.flash[i] = 1;
      if (i === 0) {
        p.stamped = true;
        s.last[0] = pkt;
        s.readout[0] = `#${pkt.seq}`;
        s.cnt.logged++;
        s.pts.push({ kind: "log", a: nodeA(0), lane: 0, laneT: L.logLane, next: 99, pkt, alpha: 0.9, dying: false, dead: false });
      } else if (i === 1) {
        s.last[1] = pkt;
        s.readout[1] = `Δ ${pkt.feat.delta > 0 ? "+" : ""}${pkt.feat.delta}`;
        p.dead = true;
        const kinds: Kind[] = ["delta", "foot", "prof"];
        if (pkt.feat.big) kinds.push("big");
        const g: Group = { left: kinds.length, pkt };
        kinds.forEach((k, j) => {
          const lane = L.lanes[Math.min(j, L.lanes.length - 1)];
          s.pts.push({ kind: k, a: nodeA(1), lane: 0, laneT: lane, next: 2, pkt, alpha: 1, dying: false, dead: false, group: g });
        });
      } else if (i === 2) {
        p.dead = true;
        if (p.group && --p.group.left === 0) {
          s.last[2] = pkt;
          s.readout[2] = pkt.state.regime;
          s.pts.push({ kind: "state", a: nodeA(2), lane: 0, laneT: 0, next: 3, pkt, alpha: 1, dying: false, dead: false });
        }
      } else if (i === 3) {
        s.last[3] = pkt;
        if (pkt.intent) {
          p.kind = "intent";
          p.label = `${pkt.intent.side} ${pkt.intent.qty}`;
          s.cnt.intents++;
          s.readout[3] = p.label;
        } else {
          p.dying = true;
          p.next = 99;
          s.readout[3] = "—";
        }
      } else if (i === 4) {
        s.last[4] = pkt;
        if (pkt.risk?.verdict === "rejected") {
          p.rejected = true;
          p.dying = true;
          p.next = 99;
          p.laneT = L.vertical ? 70 : 64;
          p.label = pkt.risk.rule;
          s.flashRed[4] = 1;
          s.cnt.rejected++;
          s.readout[4] = `✗ ${short(pkt.risk.rule)}`;
        } else {
          s.readout[4] = "✓ approved";
        }
      } else if (i === 5) {
        s.last[5] = pkt;
        p.kind = "order";
        p.label = "FILL";
        s.cnt.fills++;
        s.readout[5] = pkt.order?.id ?? "—";
        s.fx.push({ a: nodeA(5), r: 6, alpha: 1 });
      }
    };

    const update = (dt: number) => {
      const v = BASE_SPEED * s.speed;
      if (s.playing && !s.reduce) {
        s.acc += dt * BASE_RATE * s.speed;
        while (s.acc >= 1) {
          s.acc -= 1;
          emit();
        }
      }
      for (const p of s.pts) {
        if (p.dying) {
          p.alpha -= dt * (p.rejected ? 0.9 : 1.6);
          if (p.alpha <= 0) p.dead = true;
        }
        if (!(p.rejected && p.dying)) p.a += v * dt;
        else p.a += v * dt * 0.05;
        p.lane += (p.laneT - p.lane) * Math.min(1, dt * 6);
        if (p.kind !== "log" && ["delta", "foot", "prof", "big"].includes(p.kind) && p.a > nodeA(2) - 0.06) p.laneT = 0;
        while (!p.dead && p.next < N_STAGES && p.a >= nodeA(p.next)) {
          const i = p.next;
          p.next++;
          arrive(p, i);
          if (p.dead) break;
        }
        if (p.a > 1.04) p.dead = true;
      }
      s.pts = s.pts.filter((p) => !p.dead);
      for (const f of s.fx) {
        f.r += dt * 40;
        f.alpha -= dt * 1.6;
      }
      s.fx = s.fx.filter((f) => f.alpha > 0);
      for (let i = 0; i < N_STAGES; i++) {
        s.flash[i] = Math.max(0, s.flash[i] - dt * 2.2);
        s.flashRed[i] = Math.max(0, s.flashRed[i] - dt * 1.4);
      }
      s.logFlash = Math.max(0, s.logFlash - dt * 0.8);
    };

    /* ── drawing ── */
    const text = (t: string, x: number, y: number, color: string, px = 10, align: CanvasTextAlign = "left", w = 500) => {
      ctx.font = font(px, w);
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      ctx.fillText(t, x, y);
    };

    const draw = () => {
      ctx.clearRect(0, 0, L.W, L.H);
      const v = L.vertical;
      // main rail
      const a0 = ptAt(L, 0, 0);
      const a1 = ptAt(L, 1, 0);
      ctx.strokeStyle = "#262626";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(a0.x, a0.y);
      ctx.lineTo(a1.x, a1.y);
      ctx.stroke();
      // event-log lane
      const l0 = ptAt(L, 0, L.logLane);
      const l1 = ptAt(L, 1, L.logLane);
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = s.logFlash > 0 ? `rgba(255,59,59,${0.3 + s.logFlash * 0.7})` : "#363636";
      ctx.beginPath();
      ctx.moveTo(l0.x, l0.y);
      ctx.lineTo(l1.x, l1.y);
      ctx.stroke();
      ctx.setLineDash([]);
      // lane labels
      if (!v) {
        text("RAW FEED →", a0.x, L.cy - 52, "#6b6b6b", 10);
        text("EVENT LOG · every event is recorded", l0.x, l0.y + 16, "#6b6b6b", 10);
        text(`${s.cnt.logged} recorded`, l1.x, l1.y + 16, "#a3a3a3", 10, "right");
        text("SIM ACCOUNT", a1.x, L.cy - 52, "#6b6b6b", 10, "right");
      } else {
        text("RAW FEED ↓", a0.x - 56, a0.y - 4, "#6b6b6b", 9);
        text("EVENT LOG", l0.x, l0.y - 6, "#6b6b6b", 9, "center");
        text(`${s.cnt.logged}`, l1.x, l1.y + 4, "#a3a3a3", 9, "center");
      }
      // nodes
      for (let i = 0; i < N_STAGES; i++) {
        const c = ptAt(L, nodeA(i), 0);
        const x = c.x - L.nw / 2;
        const y = c.y - L.nh / 2;
        const active = selRef.current === i;
        const hov = s.hover === i;
        ctx.fillStyle = active ? "#1a1a1a" : hov ? "#161616" : "#121212";
        ctx.fillRect(x, y, L.nw, L.nh);
        const f = s.flash[i];
        const fr = s.flashRed[i];
        ctx.lineWidth = active || fr > 0 ? 1.5 : 1;
        ctx.strokeStyle = fr > 0 ? `rgba(255,59,59,${0.4 + fr * 0.6})` : active ? "#ff3b3b" : `rgba(255,255,255,${0.18 + f * 0.7 + (hov ? 0.2 : 0)})`;
        ctx.strokeRect(x + 0.5, y + 0.5, L.nw - 1, L.nh - 1);
        text(`0${i + 1}`, x + 8, y + 12, "#ff3b3b", 9);
        text(STAGES[i].name.toUpperCase(), x + 24, y + 12, "#fafafa", v ? 10 : 9);
        text(s.readout[i], x + 8, y + L.nh - 12, "#a3a3a3", 10);
      }
      // particles
      for (const p of s.pts) {
        const q = ptAt(L, p.a, p.lane);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        shape(ctx, p, q.x, q.y);
        if (p.stamped && p.next === 1) lab(`#${p.pkt.seq}`, q.x, q.y, "#6b6b6b", -1);
        if (p.kind === "intent" && p.label) lab(p.label, q.x, q.y, "#ff3b3b", -1);
        if (p.rejected && p.label) lab(`✗ ${p.label}`, q.x, q.y, "#ff3b3b", 1);
        if (p.kind === "order" && p.label) lab(p.label, q.x, q.y, "#fafafa", -1);
        ctx.globalAlpha = 1;
      }
      for (const f of s.fx) {
        const q = ptAt(L, f.a, 0);
        ctx.strokeStyle = `rgba(255,59,59,${Math.max(0, f.alpha)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(q.x, q.y, f.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    };
    const lab = (t: string, x: number, y: number, color: string, dir: number) => {
      if (L.vertical) text(t, x + 12, y, color, 9);
      else text(t, x, y + dir * 14, color, 9, "center");
    };

    /* ── loop ── */
    let raf = 0;
    let last = performance.now();
    let uiT = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!s.visible || document.hidden) return;
      update(dt);
      draw();
      uiT += dt;
      if (s.dirty && uiT > 0.18) {
        uiT = 0;
        s.dirty = false;
        setUi({
          cnt: { ...s.cnt },
          hash: s.engine.hashHex,
          account: overrideAt(s.overrides, s.engine.n) === "lockout" ? "real" : "sim",
          lag: overrideAt(s.overrides, s.engine.n) === "lag",
          last: [...s.last],
          playing: s.playing,
        });
      }
    };
    raf = requestAnimationFrame(frame);

    /* pointer */
    const hit = (ev: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      for (let i = 0; i < N_STAGES; i++) {
        const c = ptAt(L, nodeA(i), 0);
        if (Math.abs(x - c.x) <= L.nw / 2 && Math.abs(y - c.y) <= L.nh / 2) return i;
      }
      return -1;
    };
    const onMove = (e: PointerEvent) => {
      s.hover = hit(e);
      canvas.style.cursor = s.hover >= 0 ? "pointer" : "default";
    };
    const onLeave = () => (s.hover = -1);
    const onClick = (e: PointerEvent) => {
      const i = hit(e);
      if (i >= 0) {
        selRef.current = i;
        setSel(i);
      }
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerup", onClick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", onClick);
    };
  }, [emit, stepInstant]);

  /* ── controls ── */
  const select = (i: number) => {
    selRef.current = i;
    setSel(i);
  };
  const togglePlay = () => {
    const s = sim.current;
    s.playing = !s.playing;
    bump();
  };
  const step = () => {
    const s = sim.current;
    s.playing = false;
    emit();
  };
  const setSpd = (v: number) => {
    sim.current.speed = v;
    setSpeed(v);
  };
  const tripLag = () => {
    const s = sim.current;
    s.overrides.push({ from: s.engine.n, to: s.engine.n + 25, type: "lag" });
    bump();
  };
  const toggleReal = () => {
    const s = sim.current;
    if (overrideAt(s.overrides, s.engine.n) === "lockout") {
      s.overrides = s.overrides.map((o) => (o.type === "lockout" && o.to === Infinity ? { ...o, to: s.engine.n } : o));
    } else s.overrides.push({ from: s.engine.n, to: Infinity, type: "lockout" });
    bump();
  };
  const doReplay = (sameSeed: boolean) => {
    const s = sim.current;
    const n = s.engine.n;
    const live = s.engine.hashHex;
    const t0 = performance.now();
    const seed = sameSeed ? s.engine.seed : (Math.floor(Math.random() * 2 ** 31) | 1) ^ SEED;
    const replayed = replayHash(seed, n, s.overrides);
    s.logFlash = 1;
    setReplay({
      n,
      live,
      replayed,
      ok: live === replayed,
      ms: Math.max(1, Math.round(performance.now() - t0)),
      seedNote: sameSeed ? "same recorded inputs" : "different (unrecorded) inputs",
    });
  };
  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") select((sel + 1) % N_STAGES);
    if (e.key === "ArrowLeft") select((sel + N_STAGES - 1) % N_STAGES);
  };

  const st = STAGES[sel];
  const pkt = ui.last[sel];
  const view = pkt ? st.view(pkt) : null;
  const inKeys = new Set(view?.in.map(([k]) => k));
  const real = ui.account === "real";

  return (
    <div className="border border-line bg-surface">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 font-mono text-xs text-dim">
        <span>
          <b className="font-medium text-red">pipeline.flow</b> · deterministic · replayable · <i className="not-italic">illustrative data</i>
        </span>
        <span className={`flex items-center gap-2 border px-2 py-0.5 ${real ? "border-red text-red" : "border-line2 text-muted"}`}>
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${real ? "bg-red" : "bg-fg"}`} />
          {real ? "REAL ACCOUNT · REFUSED & DISARMED" : "SIMULATED ACCOUNT"}
        </span>
      </div>

      {/* controls */}
      <div className="flex flex-wrap gap-2 px-4 pt-4">
        <Btn onClick={togglePlay} solid={!ui.playing}>{ui.playing ? "❚❚ Pause feed" : "▶ Play feed"}</Btn>
        <Btn onClick={step}>Step 1 event</Btn>
        <Btn onClick={() => setSpd(speed === 1 ? 2 : 1)}>{speed}× speed</Btn>
        <span className="mx-1 hidden w-px bg-line sm:block" />
        <Btn onClick={tripLag} active={ui.lag}>Trip data-lag guard</Btn>
        <Btn onClick={toggleReal} active={real}>{real ? "Re-arm simulated account" : "Connect real account"}</Btn>
        <span className="mx-1 hidden w-px bg-line sm:block" />
        <Btn onClick={() => doReplay(true)}>Replay session</Btn>
        <Btn onClick={() => doReplay(false)}>Replay with different inputs</Btn>
      </div>

      {replay && (
        <div className={`mx-4 mt-3 border px-4 py-3 font-mono text-xs ${replay.ok ? "border-fg text-fg" : "border-red text-red"}`} role="status">
          {replay.ok ? "✓" : "✗"} Replayed {replay.n} events in {replay.ms} ms ({replay.seedNote}) · live <b>{replay.live}</b> vs replay <b>{replay.replayed}</b> ·{" "}
          {replay.ok ? "identical. Same inputs, same decisions." : "different. Without the recorded inputs the run cannot be reproduced."}
        </div>
      )}

      {/* legend */}
      <ul className="flex flex-wrap gap-x-5 gap-y-1 px-4 pt-4 font-mono text-[11px] text-dim" aria-label="Legend">
        <Legend s="●" c="text-dim">raw tick</Legend>
        <Legend s="●" c="text-fg">stamped (#seq)</Legend>
        <Legend s="■" c="text-fg">delta</Legend>
        <Legend s="+" c="text-muted">footprint</Legend>
        <Legend s="◆" c="text-muted">volume profile</Legend>
        <Legend s="○" c="text-red">big trade</Legend>
        <Legend s="■" c="text-red">intent</Legend>
        <Legend s="✗" c="text-red">rejected</Legend>
      </ul>

      {/* canvas */}
      <div ref={wrapRef} className="relative w-full overflow-hidden px-0 pt-2">
        <canvas ref={canvasRef} role="img" aria-label="Animated diagram: market ticks flow left to right through six stages (sequencer, features, market state, strategy, risk checks, execution) and are transformed into order-flow signals, trade intents and simulated fills." className="block touch-pan-y" />
      </div>

      {/* tabs */}
      <div role="tablist" aria-label="Pipeline stages" onKeyDown={onTabKey} className="grid grid-cols-3 border-y border-line md:grid-cols-6">
        {STAGES.map((s, i) => (
          <button
            key={s.name}
            role="tab"
            aria-selected={sel === i}
            tabIndex={sel === i ? 0 : -1}
            onClick={() => select(i)}
            className={`border-r border-line px-3 py-3 text-left font-mono text-[11px] transition last:border-r-0 ${sel === i ? "bg-red text-white" : "text-muted hover:text-fg"}`}
          >
            <span className={sel === i ? "text-white/70" : "text-dim"}>0{i + 1}</span>
            <br />
            {s.name}
          </button>
        ))}
      </div>

      {/* detail */}
      <div className="grid gap-8 px-5 py-6 md:grid-cols-2" aria-live="polite">
        <div>
          <h4 className="font-display text-xl font-medium text-fg">{st.title}</h4>
          <p className="mt-2 text-[15px]">{st.text}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-dim">NEW DATA HERE</span>
            {st.adds.map((a) => (
              <span key={a} className="border border-red/60 px-2 py-0.5 text-red">+ {a}</span>
            ))}
          </div>
        </div>
        <div className="font-mono text-xs leading-7">
          {view && (view.in.length > 0 || view.out.length > 0) ? (
            <>
              <Block title="IN" rows={view.in} inKeys={null} />
              <Block title={`OUT · event #${pkt!.seq}`} rows={view.out} inKeys={inKeys} />
            </>
          ) : (
            <p className="text-dim">{st.waiting ?? "Waiting for data…"}</p>
          )}
        </div>
      </div>

      {/* counters */}
      <dl className="grid grid-cols-3 border-t border-line font-mono text-[11px] sm:grid-cols-6">
        <Stat k="events" v={ui.cnt.events} />
        <Stat k="intents" v={ui.cnt.intents} />
        <Stat k="rejected" v={ui.cnt.rejected} red={ui.cnt.rejected > 0} />
        <Stat k="fills" v={ui.cnt.fills} />
        <Stat k="logged" v={ui.cnt.logged} />
        <Stat k="run hash" v={ui.hash} />
      </dl>
    </div>
  );
}

/* ───────────────────────── small pieces ───────────────────────── */
function Btn({ children, onClick, solid, active }: { children: React.ReactNode; onClick: () => void; solid?: boolean; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`border px-3 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
        solid ? "border-red bg-red text-white hover:bg-red-d" : active ? "border-red text-red" : "border-line2 text-fg hover:border-red hover:text-red"
      }`}
    >
      {children}
    </button>
  );
}
function Legend({ s, c, children }: { s: string; c: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={c} aria-hidden>{s}</span>
      {children}
    </li>
  );
}
function Block({ title, rows, inKeys }: { title: string; rows: [string, string][]; inKeys: Set<string> | null }) {
  return (
    <div className="mb-4 border border-line bg-bg p-3">
      <div className="mb-1 text-[10px] tracking-widest text-dim">{title}</div>
      {rows.length === 0 && <div className="text-dim">—</div>}
      {rows.map(([k, v]) => {
        const isNew = inKeys && !inKeys.has(k);
        return (
          <div key={k} className="flex gap-3">
            <span className={`w-3 ${isNew ? "text-red" : "text-transparent"}`}>+</span>
            <span className="w-20 shrink-0 text-dim">{k}</span>
            <span className={isNew ? "text-fg" : "text-muted"}>{v}</span>
          </div>
        );
      })}
    </div>
  );
}
function Stat({ k, v, red }: { k: string; v: number | string; red?: boolean }) {
  return (
    <div className="border-r border-line px-4 py-3 last:border-r-0">
      <dt className="text-dim">{k}</dt>
      <dd className={`mt-0.5 text-sm ${red ? "text-red" : "text-fg"}`}>{v}</dd>
    </div>
  );
}

/* ───────────────────────── particle shapes ───────────────────────── */
function shape(ctx: CanvasRenderingContext2D, p: Pt, x: number, y: number) {
  switch (p.kind) {
    case "tick":
      ctx.fillStyle = p.stamped ? "#fafafa" : "#8a8a8a";
      ctx.beginPath();
      ctx.arc(x, y, p.stamped ? 3.2 : 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "delta":
      ctx.fillStyle = "#fafafa";
      ctx.fillRect(x - 3.5, y - 3.5, 7, 7);
      break;
    case "foot":
      ctx.strokeStyle = "#a3a3a3";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y + 5);
      ctx.stroke();
      break;
    case "prof":
      ctx.fillStyle = "#a3a3a3";
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x, y + 5);
      ctx.lineTo(x - 5, y);
      ctx.closePath();
      ctx.fill();
      break;
    case "big":
      ctx.strokeStyle = "#ff3b3b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case "state":
      ctx.fillStyle = "#fafafa";
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case "intent":
      if (p.rejected) {
        ctx.strokeStyle = "#ff3b3b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 5);
        ctx.lineTo(x + 5, y + 5);
        ctx.moveTo(x + 5, y - 5);
        ctx.lineTo(x - 5, y + 5);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#ff3b3b";
        ctx.fillRect(x - 4.5, y - 4.5, 9, 9);
      }
      break;
    case "order":
      ctx.fillStyle = "#fafafa";
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ff3b3b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case "log":
      ctx.fillStyle = "#6b6b6b";
      ctx.fillRect(x - 1, y - 3.5, 2, 7);
      break;
  }
}
