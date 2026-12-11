/**
 * Illustrative, deterministic simulation of the FLOW v2 pipeline.
 * Not real market data. Same seed + same inputs => identical output (that is the point).
 */
export type Side = "BUY" | "SELL";
export type OverrideType = "lag" | "lockout";
export interface Override {
  from: number;
  to: number; // exclusive; Infinity = until re-armed
  type: OverrideType;
}

export interface Packet {
  n: number;
  seq: number;
  time: string;
  tick: { px: number; qty: number; side: Side };
  feat: {
    delta: number;
    cumDelta: number;
    level: { px: number; bid: number; ask: number };
    poc: number;
    big: boolean;
  };
  state: { regime: "buying" | "selling" | "balanced"; cumDelta: number; poc: number; bidDepth: number; askDepth: number };
  intent: null | { side: Side; qty: number; reason: string };
  risk: null | { verdict: "approved" | "rejected"; rule: string };
  order: null | { id: string; side: Side; qty: number; fillPx: number };
}

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEQ_BASE = 48200;
const SIZE_CAP = 2;
const BAR_EVENTS = 60;

export class Engine {
  n = 0;
  hash = 0x811c9dc5;
  private rnd: () => number;
  private price = 21480.25;
  private cum = 0;
  private bar = new Map<number, { bid: number; ask: number }>();
  private barN = 0;
  private lastIntentN = -99;
  private recentIntents: number[] = [];
  private orders = 0;
  readonly seed: number;

  constructor(seed: number) {
    this.seed = seed;
    this.rnd = mulberry32(seed);
  }

  private fold(v: string) {
    for (let i = 0; i < v.length; i++) {
      this.hash ^= v.charCodeAt(i);
      this.hash = Math.imul(this.hash, 0x01000193) >>> 0;
    }
  }

  get hashHex() {
    return (this.hash >>> 0).toString(16).padStart(8, "0");
  }

  process(override: OverrideType | null): Packet {
    const r = this.rnd;
    const n = this.n++;
    const drift = Math.sin(n / 90);

    // 1. raw tick (what the exchange feed gives us)
    const up = r() < 0.5 + drift * 0.1;
    this.price += (up ? 1 : -1) * (r() < 0.12 ? 0.5 : 0.25);
    const side: Side = r() < 0.5 + drift * 0.18 + (up ? 0.1 : -0.1) ? "BUY" : "SELL";
    let qty = 1 + Math.floor(-Math.log(1 - r()) * 2.4);
    if (r() < 0.04) qty = 20 + Math.floor(r() * 30);
    const px = this.price;

    // 2. sequencer stamps it
    const seq = SEQ_BASE + n;
    const ms = n * 210;
    const time = `12:04:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`;

    // 3. features
    const delta = side === "BUY" ? qty : -qty;
    this.cum = this.cum * 0.985 + delta;
    if (this.barN++ >= BAR_EVENTS) {
      this.bar.clear();
      this.barN = 0;
    }
    const lv = this.bar.get(px) ?? { bid: 0, ask: 0 };
    if (side === "BUY") lv.ask += qty;
    else lv.bid += qty;
    this.bar.set(px, lv);
    let poc = px;
    let best = -1;
    for (const [p, v] of this.bar) {
      if (v.bid + v.ask > best) {
        best = v.bid + v.ask;
        poc = p;
      }
    }
    const big = qty >= 20;
    const cumDelta = Math.round(this.cum);

    // 4. market state
    const regime = cumDelta > 25 ? "buying" : cumDelta < -25 ? "selling" : "balanced";
    const bidDepth = 120 + Math.floor(r() * 260);
    const askDepth = 120 + Math.floor(r() * 260);

    // 5. strategy: emits an intent, never an order
    let intent: Packet["intent"] = null;
    if (n - this.lastIntentN >= 10) {
      const size = r() < 0.2 ? 3 : 1;
      if (cumDelta > 30 && px >= poc) intent = { side: "BUY", qty: size, reason: "delta ↑ & price ≥ POC" };
      else if (cumDelta < -30 && px <= poc) intent = { side: "SELL", qty: size, reason: "delta ↓ & price ≤ POC" };
      if (intent) this.lastIntentN = n;
    }

    // 6. risk checks
    let risk: Packet["risk"] = null;
    let order: Packet["order"] = null;
    if (intent) {
      this.recentIntents = this.recentIntents.filter((x) => n - x < 40);
      let rule = "";
      if (override === "lockout") rule = "real-account lockout";
      else if (override === "lag") rule = "data-lag guard";
      else if (intent.qty > SIZE_CAP) rule = "size cap";
      else if (this.recentIntents.length >= 3) rule = "order-rate limit";
      this.recentIntents.push(n);
      if (rule) risk = { verdict: "rejected", rule };
      else {
        risk = { verdict: "approved", rule: "all checks passed" };
        // 7. execution (simulated account only)
        order = {
          id: `SIM-${1000 + this.orders++}`,
          side: intent.side,
          qty: intent.qty,
          fillPx: px + (intent.side === "BUY" ? 0.25 : -0.25),
        };
      }
    }

    this.fold(`${seq}|${px}|${delta}|${cumDelta}|${intent ? intent.side + intent.qty : "-"}|${risk ? risk.rule : "-"}|${order ? order.id + order.fillPx : "-"}`);

    return {
      n,
      seq,
      time,
      tick: { px, qty, side },
      feat: { delta, cumDelta, level: { px, bid: lv.bid, ask: lv.ask }, poc, big },
      state: { regime, cumDelta, poc, bidDepth, askDepth },
      intent,
      risk,
      order,
    };
  }
}

export function overrideAt(list: Override[], n: number): OverrideType | null {
  for (let i = list.length - 1; i >= 0; i--) {
    const o = list[i];
    if (n >= o.from && n < o.to) return o.type;
  }
  return null;
}

/** Re-run N events from scratch; returns the hash. Pass a different seed to show divergence. */
export function replayHash(seed: number, count: number, overrides: Override[]): string {
  const e = new Engine(seed);
  for (let i = 0; i < count; i++) e.process(overrideAt(overrides, i));
  return e.hashHex;
}

export const fmtPx = (p: number) => p.toFixed(2);
