import { Packet, fmtPx } from "@/lib/flowEngine";

export type KV = [string, string];

export interface StageDef {
  name: string;
  title: string;
  text: string;
  adds: string[];
  view: (p: Packet) => { in: KV[]; out: KV[] };
  waiting?: string;
}

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
const rawTick = (p: Packet): KV[] => [
  ["px", fmtPx(p.tick.px)],
  ["qty", String(p.tick.qty)],
  ["side", p.tick.side],
  ["t", p.time],
];

export const STAGES: StageDef[] = [
  {
    name: "Sequencer",
    title: "Puts every event in one strict order.",
    text: "The raw tick and DOM feed arrive from Rithmic through MotiveWave. The sequencer stamps each event with a sequence number so everything downstream sees the same order, every time. Every stamped event is also appended to the event log. That log is what makes replay possible later.",
    adds: ["seq", "event log entry"],
    view: (p) => ({ in: rawTick(p), out: [["seq", `#${p.seq}`], ...rawTick(p)] }),
  },
  {
    name: "Features",
    title: "Turns raw trades into order-flow signals.",
    text: "One trade becomes several useful numbers: the signed delta (buyers versus sellers), a running cumulative delta, the footprint for that price level, the point of control from the volume profile, and a flag for unusually large trades. The raw tick is consumed, and what leaves is derived information.",
    adds: ["delta", "cumDelta", "footprint level", "POC", "big-trade flag"],
    view: (p) => ({
      in: [["seq", `#${p.seq}`], ["px", fmtPx(p.tick.px)], ["qty", String(p.tick.qty)], ["side", p.tick.side]],
      out: [
        ["seq", `#${p.seq}`],
        ["delta", signed(p.feat.delta)],
        ["cumDelta", signed(p.feat.cumDelta)],
        ["level", `${fmtPx(p.feat.level.px)}  bid ${p.feat.level.bid} × ask ${p.feat.level.ask}`],
        ["poc", fmtPx(p.feat.poc)],
        ["bigTrade", String(p.feat.big)],
      ],
    }),
  },
  {
    name: "Market state",
    title: "One consistent picture of the market.",
    text: "The separate signals merge into a single market-state snapshot: who is in control right now, where volume is concentrated, and how much liquidity sits on each side of the book. Strategies read this snapshot and nothing else. They never query the exchange or the SDK themselves.",
    adds: ["regime", "bid/ask depth"],
    view: (p) => ({
      in: [["delta", signed(p.feat.delta)], ["cumDelta", signed(p.feat.cumDelta)], ["poc", fmtPx(p.feat.poc)], ["bigTrade", String(p.feat.big)]],
      out: [
        ["seq", `#${p.seq}`],
        ["regime", p.state.regime],
        ["cumDelta", signed(p.state.cumDelta)],
        ["poc", fmtPx(p.state.poc)],
        ["bidDepth", String(p.state.bidDepth)],
        ["askDepth", String(p.state.askDepth)],
      ],
    }),
  },
  {
    name: "Strategy",
    title: "Decides. Never trades.",
    text: "Strategy code is pure decision logic. It reads market state and either does nothing or emits a trade intent. It cannot touch the SDK or place an order, so it is easy to test and it replays identically. Most events produce no intent at all, which is why most dots fade out here.",
    adds: ["intent (side, size, reason)"],
    view: (p) => ({
      in: [["regime", p.state.regime], ["cumDelta", signed(p.state.cumDelta)], ["poc", fmtPx(p.state.poc)], ["px", fmtPx(p.tick.px)]],
      out: p.intent
        ? [["intent", `${p.intent.side} ${p.intent.qty}`], ["reason", p.intent.reason]]
        : [["intent", "none"], ["reason", "no setup on this event"]],
    }),
  },
  {
    name: "Risk checks",
    title: "Every intent has to get past the guardrails.",
    text: "Daily loss limit, order-rate and churn limits, size cap, data-lag guard and daily-halt flattening all sit between intent and order. A real-account lockout refuses and disarms on any non-simulated account. Try 'Connect real account' or 'Trip data-lag' above and watch the intents get rejected.",
    adds: ["verdict", "rule that decided"],
    waiting: "Waiting for the first intent. Strategies only emit one every so often.",
    view: (p) => ({
      in: p.intent ? [["intent", `${p.intent.side} ${p.intent.qty}`]] : [],
      out: p.risk ? [["verdict", p.risk.verdict], ["rule", p.risk.rule]] : [],
    }),
  },
  {
    name: "Execution",
    title: "The only place an order is ever sent.",
    text: "Approved intents become orders on the simulated account through MotiveWave and Rithmic. Fills are recorded back into the same event log, so a whole session can be replayed event by event and produce the same result.",
    adds: ["order id", "fill price", "status"],
    waiting: "Waiting for an approved intent.",
    view: (p) => ({
      in: p.intent ? [["intent", `${p.intent.side} ${p.intent.qty}`], ["verdict", "approved"]] : [],
      out: p.order
        ? [["orderId", p.order.id], ["side", `${p.order.side} ${p.order.qty}`], ["fillPx", fmtPx(p.order.fillPx)], ["status", "filled (simulated account)"]]
        : [],
    }),
  },
];
