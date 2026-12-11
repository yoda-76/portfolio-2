export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "code"; text: string }
  | { t: "note"; text: string };

export interface Note {
  slug: string;
  tag: string;
  minutes: number;
  title: string;
  excerpt: string;
  draft: boolean;
  blocks: Block[];
}

export const notes: Note[] = [
  {
    slug: "state-machine-for-money-that-cant-get-stuck",
    tag: "Event-driven · Fintech",
    minutes: 6,
    title: "Designing a state machine for money that can't get stuck",
    excerpt:
      "Idempotent steps, claim-before-call and an ops console for the day something still goes wrong.",
    draft: true,
    blocks: [
      {
        t: "p",
        text: "When a deposit has to travel across several services before it reaches a broker, the interesting question isn't the happy path. It's what happens when a step runs twice, or not at all.",
      },
      { t: "h", text: "Model the money as states" },
      {
        t: "p",
        text: "Instead of one long function, each record moves through explicit states, and each transition is owned by exactly one service. That makes \"where is this deposit?\" a query, not an investigation.",
      },
      { t: "h", text: "Claim before you call" },
      {
        t: "p",
        text: "Before calling an external system, a worker claims the record with an atomic update. If another worker (or a retry) arrives, the claim fails and it backs off. This is what makes steps idempotent in practice, not just in the docs.",
      },
      {
        t: "code",
        text: "claim(record, from=PENDING, to=IN_FLIGHT)   # atomic\nif not claimed: return                       # someone else has it\ncall_broker(record)\nmark(record, DONE or RETRY)",
      },
      { t: "h", text: "Plan for the stuck record" },
      {
        t: "p",
        text: "Some records will still stall: a broker account that isn't active yet, a slow provider. Build retries for the known cases, and an ops console to re-drive the rest safely. A re-drive button is cheaper than a postmortem.",
      },
      {
        t: "note",
        text: "Draft: to be expanded with a diagram and non-confidential examples before publishing.",
      },
    ],
  },
  {
    slug: "serving-candles-at-ten-timeframes",
    tag: "Market data · Go",
    minutes: 7,
    title: "From raw ticks to a continuous chart: serving candles at 10 timeframes",
    excerpt:
      "Rebuilding expiring contracts into one instrument, and why caching public charts matters.",
    draft: true,
    blocks: [
      {
        t: "p",
        text: "A futures contract expires. A chart shouldn't. Users want one continuous line, but the exchange gives you a new instrument every expiry.",
      },
      { t: "h", text: "Ingest once, derive everything" },
      {
        t: "p",
        text: "Live ticks go into a time-series store (TimescaleDB). Candles for every timeframe, from 1 minute to 1 month, are derived from the same source, so the timeframes can never disagree with each other.",
      },
      { t: "h", text: "Stitch expiries" },
      {
        t: "p",
        text: "A continuous instrument is built by chaining the expiring contracts. The seams are where the bugs live, so they deserve their own tests.",
      },
      { t: "h", text: "Cache the public part" },
      {
        t: "p",
        text: "Public charts are read far more than they change. A Redis cache in front of the candle API takes most of the load, and WebSockets deliver only the live bar.",
      },
      { t: "note", text: "Draft: to be expanded with real timings and a screenshot before publishing." },
    ],
  },
  {
    slug: "deterministic-replay-strategies-never-touch-the-sdk",
    tag: "Trading systems",
    minutes: 8,
    title: "Deterministic replay: why strategies should never touch the SDK",
    excerpt:
      "Record every market event, keep decisions pure, and let any bad day be replayed exactly.",
    draft: true,
    blocks: [
      {
        t: "p",
        text: 'When a trading system does something odd at 2 a.m., "I can\'t reproduce it" is the worst answer. Replay is the fix, but only if the system was built for it.',
      },
      { t: "h", text: "One rule" },
      {
        t: "p",
        text: "Strategies read market state and emit intents. They never call the SDK and never place orders. Only the execution stage does, after risk checks.",
      },
      { t: "h", text: "Record the inputs, not the outputs" },
      {
        t: "p",
        text: "If every market event is recorded in order, the same inputs produce the same state, the same intents and the same decisions. Automated tests replay recorded sessions and assert identical results.",
      },
      { t: "h", text: "Risk is a separate layer" },
      {
        t: "p",
        text: "Loss limits, rate limits, size caps and a real-account lockout sit between intent and order, so a strategy bug can't become an expensive bug.",
      },
      {
        t: "note",
        text: "Draft: to be linked to the FLOW v2 repo with a small replay example. You can try replay yourself in the interactive diagram on the home page.",
      },
    ],
  },
];

export const getNote = (slug: string) => notes.find((n) => n.slug === slug);
