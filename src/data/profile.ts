export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yadvendra.com";

export const profile = {
  name: "Yadvendra Sharma",
  title: "Backend Engineer",
  email: "yadvendras20@gmail.com",
  phone: "+91 97117 12435",
  phoneRaw: "919711712435",
  linkedin: "https://linkedin.com/in/yadvendras",
  github: "https://github.com/yoda-76",
  repo: "https://github.com/yoda-76/Flow_v2",
  resume: "/Yadvendra_Sharma_Backend_Developer.pdf",
  location: "Bengaluru, IN",
  lastUpdated: "December 2026",
  waMessage:
    "Hi Yadvendra, I came across your portfolio and would like to connect regarding an opportunity.",
  typed: [
    "Backend Engineer · Fintech · Distributed Systems · Trading Infrastructure",
    "Python · TypeScript · Go · Kafka · PostgreSQL",
    "Ledgers, webhooks, order flow, replay.",
  ],
};

export const stats = [
  {
    key: "01 · delivery",
    value: 85,
    prefix: "",
    suffix: "+",
    text: "tickets shipped across 30+ repositories in 6 months, using Claude Code workflows.",
  },
  {
    key: "02 · ledger",
    value: 15,
    prefix: "$",
    suffix: "M+",
    text: "across 1,500+ transactions mapped by an ops console I built.",
  },
  {
    key: "03 · speed",
    flip: ["1 day", "seconds"],
    text: "from deposit to broker, down to seconds for ~30% of deposits.",
  },
] as const;

export const why = [
  {
    id: "A",
    title: "Fintech engineering",
    text: "Payments, wallets, ledgers and broker-facing flows, including webhook handling, reconciliation and ops tooling.",
  },
  {
    id: "B",
    title: "Trading systems",
    text: "My own order-flow system for CME futures: footprint, delta, volume profile and an order-book map, from raw ticks.",
  },
  {
    id: "C",
    title: "End-to-end ownership",
    text: "APIs, databases, integrations, debugging and internal consoles. I stay with a problem from alert to fix.",
  },
  {
    id: "D",
    title: "AI-assisted engineering",
    text: "Claude Code workflows for bug triage, root-cause analysis and pre-commit review. Faster, with a human still deciding.",
  },
];

export const principles = [
  "Reliability over cleverness",
  "Understand before changing",
  "Observable by default",
  "Automate the repetitive",
];

export interface Job {
  company: string;
  role: string;
  when: string;
  where: string;
  blurb?: string;
  bullets: string[]; // **bold** segments supported
  collapseAfter?: number;
}

export const jobs: Job[] = [
  {
    company: "Belong",
    role: "Software Development Engineer I · NRI savings & investments",
    when: "MAR 2025 — PRESENT",
    where: "Bengaluru, IN",
    blurb:
      "Fintech platform enabling NRIs to invest in India and abroad across FDs, mutual funds, AIFs, F&O and US stocks.",
    collapseAfter: 3,
    bullets: [
      "Automated **F&O margin funding** end to end: deposit-to-broker time from over a day to seconds for ~30% of deposits, using a Kafka-driven state machine across 4 services with idempotent claim-before-call steps and an ops console to re-drive stuck records.",
      "Cut median wait for stuck pay-in deposits from **~3 days to ~1 hour**; 33% now credit automatically within minutes via payment-provider webhooks and scheduled MongoDB TTL + Kafka reconciliation.",
      "Built the **GIFT Nifty charting stack** on TradingView's library: a Go service ingests live ticks into TimescaleDB, rebuilds expiry contracts into a continuous instrument and serves candles over 10 timeframes via REST/WebSocket, with Redis caching.",
      "Built **Claude Code workflows** from Slack-reported bug to log/trace investigation, root cause and Jira-to-commit implementation with automated pre-commit review: 85+ tickets across 30+ repositories in 6 months; production bugs typically resolved within 2 days, critical fixes the same day.",
      "Built a **NestJS + GraphQL ops console** mapping bank-statement entries to NRI and resident wallet ledgers across 8 transaction types, with Slack alerts for unmapped deposits: 1,500+ transactions / $15M+ mapped since launch.",
      "Replaced email and manual bank-account edits with an **audited self-serve flow**: customers upload proof in-app and Ops approve in-console, cutting turnaround from 2–3 days to 2–3 hours.",
    ],
  },
  {
    company: "Small Town Talk",
    role: "Software Developer Intern",
    when: "APR 2024 — JUL 2024",
    where: "Kolkata, IN",
    bullets: [
      "Built backend features for a freelancing platform using **Next.js, NextAuth, PostgreSQL and WebSockets**, including real-time messaging and notifications.",
    ],
  },
  {
    company: "Degen Money",
    role: "Full Stack Developer Intern",
    when: "AUG 2023 — SEP 2023",
    where: "Gurgaon, IN",
    bullets: ["Built backend modules for a trading platform using **Node.js, Express and MongoDB**."],
  },
];

export type SkillFilter = "fintech" | "realtime" | "infra";
export const skillFilters: { id: "all" | SkillFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "fintech", label: "Payments & ledgers" },
  { id: "realtime", label: "Real-time & market data" },
  { id: "infra", label: "Infra & delivery" },
];

export const skills: { title: string; tags: SkillFilter[]; items: string[] }[] = [
  {
    title: "Languages",
    tags: ["infra", "realtime", "fintech"],
    items: ["Python", "TypeScript", "JavaScript", "Go", "SQL", "HTML/CSS"],
  },
  {
    title: "Backend",
    tags: ["fintech", "realtime"],
    items: [
      "FastAPI",
      "Pydantic",
      "NestJS",
      "GraphQL",
      "Node.js",
      "Express",
      "Next.js",
      "Kafka",
      "REST APIs",
      "WebSockets",
      "Microservices",
    ],
  },
  {
    title: "Cloud & delivery",
    tags: ["infra"],
    items: [
      "AWS (EC2, ECR, S3, Secrets Manager)",
      "Docker",
      "Helm",
      "ArgoCD",
      "Kong API Gateway",
      "Nginx",
      "Bitbucket Pipelines",
    ],
  },
  {
    title: "Databases",
    tags: ["fintech", "realtime", "infra"],
    items: ["MongoDB", "PostgreSQL", "TimescaleDB", "Redis/Valkey", "ClickHouse"],
  },
  {
    title: "Domain: money",
    tags: ["fintech"],
    items: [
      "Payments & wallets",
      "Ledgers",
      "KYC/CKYC",
      "e-sign",
      "FX & multi-currency payouts",
      "Mutual funds",
      "Fixed deposits",
    ],
  },
  {
    title: "Domain: markets",
    tags: ["realtime"],
    items: ["F&O trading", "US stocks", "Market data", "Order flow"],
  },
];

export const education = {
  school: "IMS Engineering College",
  degree: "B.Tech, Computer Science and Engineering",
  when: "AUG 2020 — MAY 2024",
  where: "Ghaziabad, IN",
};

export const verifySteps = [
  {
    t: "1. Read the code",
    d: "FLOW v2 is public. Look at the event pipeline and the risk checks.",
    link: { href: "https://github.com/yoda-76/Flow_v2", label: "github.com/yoda-76/Flow_v2" },
  },
  {
    t: "2. Read one engineering note",
    d: "Open a note and judge how I explain trade-offs.",
    link: { href: "/notes", label: "Engineering notes" },
  },
  {
    t: "3. Compare resume and site",
    d: "Every number here comes from the resume. They should match.",
    link: { href: "/Yadvendra_Sharma_Backend_Developer.pdf", label: "Resume (PDF)" },
  },
  {
    t: "4. Talk to me",
    d: "Email or WhatsApp. I reply within 24–48 hours.",
    link: { href: "#contact", label: "Contact" },
  },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: "Who are you and what do you do?",
    a: "I'm Yadvendra Sharma, a backend engineer in Bengaluru with 1.5+ years of experience, currently an SDE-I at Belong, an NRI savings and investments platform. I work mainly in Python and TypeScript, with Go for market-data services.",
  },
  {
    q: "Are you open to new roles?",
    a: "Yes. I'm looking for full-time Backend or Software Engineer roles, preferably remote or hybrid, and I'm open to Bengaluru or relocation.",
  },
  {
    q: "What kind of problems do you like?",
    a: "Systems where correctness matters: payments, ledgers, broker integrations and real-time market data. I enjoy event-driven designs, reconciliation, and tooling that lets operations teams fix things without an engineer.",
  },
  {
    q: "What's your strongest tech stack?",
    a: "Python (FastAPI, Pydantic) and TypeScript (NestJS, Node.js), with Kafka, PostgreSQL, MongoDB, Redis and TimescaleDB. I also write Go services and run things on AWS with Docker, Helm and ArgoCD.",
  },
  {
    q: "What have you actually shipped?",
    a: "At Belong: an automated F&O margin-funding flow (deposit-to-broker from over a day to seconds for ~30% of deposits), a GIFT Nifty charting stack, and an ops console that has mapped 1,500+ transactions worth $15M+. Outside work, FLOW v2, an order-flow trading system for CME futures.",
  },
  {
    q: "How do you use AI in your work?",
    a: "As an accelerator, not an autopilot. I built Claude Code workflows that take a Slack-reported bug through log and trace investigation, root cause and implementation, with automated pre-commit review. That helped me ship 85+ tickets across 30+ repositories in 6 months. I still review everything.",
  },
  {
    q: "Is FLOW v2 trading real money?",
    a: "No. It trades a simulated account only, and it has a real-account lockout that refuses and disarms on any non-simulated account. You can try that lockout in the interactive diagram above.",
  },
  {
    q: "What's the best way to reach you?",
    a: "Email at yadvendras20@gmail.com, WhatsApp, or LinkedIn. I usually reply within 24–48 hours.",
  },
];
