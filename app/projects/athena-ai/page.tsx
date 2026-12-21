"use client"

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import Image, { type StaticImageData } from "next/image";
import { Navigation } from "@/components/common/navigation/navigation";
import { Reveal } from "@/components/common/reveal/reveal";
import TwoPanelImg from '../../../public/AthenaAI-twopanel.jpg';
import ModeDataImg from '../../../public/AthenaAI-mode-data.jpg';
import ModeGuidanceImg from '../../../public/AthenaAI-mode-guidance.jpg';
import ModeStateImg from '../../../public/AthenaAI-mode-state.jpg';
import DiscoverImg from '../../../public/AthenaAI-discover.jpg';
import ConfirmImg from '../../../public/AthenaAI-confirm.jpg';
import MeetingImg from '../../../public/AthenaAI-meeting.jpg';
import OrchestrationImg from '../../../public/AthenaAI-orchestration.jpg';
import BrandAthenaImg from '../../../public/AthenaAI-brand-athena.jpg';
import BrandCpImg from '../../../public/AthenaAI-brand-cp.jpg';
import DashboardImg from '../../../public/AthenaAI-dashboard.png';
import * as S from './page.css';

// ── Engineering content ───────────────────────────────────────────────────────

const LEFT_TREE = [
    { text: "ChatHistoryManager", level: 0 },
    { text: "ChatList → ListItem", level: 1, pre: "└" },
    { text: "Query message", level: 2, pre: "├" },
    { text: "Response (streaming)", level: 2, pre: "├" },
    { text: "Rating buttons", level: 2, pre: "└" },
    { text: "QuickQueries", level: 0 },
    { text: "ChatBar (input)", level: 0 },
];

const RIGHT_TREE = [
    { text: "DisplayRegistry", level: 0 },
    { text: "24 lazy components", level: 1, pre: "└" },
    { text: "NetWorthHistory", level: 2, pre: "├" },
    { text: "Credit / Debt", level: 2, pre: "├" },
    { text: "Investment", level: 2, pre: "├" },
    { text: "RetirementProjection", level: 2, pre: "└" },
    { text: "DefaultDisplay (fallback)", level: 0 },
    { text: "Hidden on mobile", level: 1 },
];

const FLOW = [
    {
        title: "Optimistic insert",
        detail: "Before the request fires, a temp item is inserted into the cache with status: 'pending'. The user sees their message immediately with a loading spinner — zero perceived latency.",
        code: `tempId = "temp/uuid-v4"\nquery.setData([...items, { meta: { status: 'pending' }, history: { user_message } }])`,
    },
    {
        title: "Initial JSON chunk",
        detail: "The first newline-delimited chunk contains metadata — the real chat_id, display_item type, and status upgrade to 'streaming'. The right panel starts loading its lazy component immediately.",
        code: `Chunk 1: {"chat_id":"abc","display_item":{"id":"net_worth_history",...}}\\n\n→ replace tempId → set status: 'streaming' → load display component`,
    },
    {
        title: "Token streaming",
        detail: "Every subsequent SSE event is a raw text token. Tokens append into the cached message — not around it — and are flushed at frame boundaries (~16ms), so the bubble reads at a natural cadence instead of jittering.",
        code: `onStreamText(token) → buffer += token\nframe boundary (~16ms) → response.response += buffer → query.setData()`,
    },
    {
        title: "Completion + error handling",
        detail: "On done: status → 'idle', rating buttons enabled, next-suggested-questions invalidated. On a dropped connection, React Query refetches the canonical message and the stream resumes from the server's last persisted token — what the user saw is what they get.",
        code: `onDone() → status: 'idle' → invalidate('next-suggested-question')\nonDrop() → refetch canonical message → resume from last persisted token`,
    },
];

const STRATEGIES = [
    { badge: "Current", title: "All 24 lazy", text: "Smallest initial bundle. Each display loads on first use. Trade-off: brief Suspense fallback on first render.", current: true },
    { badge: "Improvement", title: "Prefetch on onInitialJson", text: "When the first chunk arrives with display_item.id, trigger import() immediately. By the time streaming ends, the component is already loaded." },
    { badge: "Alternative", title: "Eager load top 5", text: "Pre-bundle the most common displays (net_worth, credit, debt, investment). Adds ~50–100KB to initial bundle for zero-delay on common cases." },
];

const TRADEOFFS = [
    {
        name: "Streaming transport",
        pick: "SSE over HTTP",
        alts: ["WebSocket"],
        why: { k: "Why SSE", t: "Chat is request-response — tokens only flow server → client. SSE rides plain HTTP: no infra changes, works naturally with load balancers." },
        cost: { k: "Trade-offs", t: "One-way only. A dropped connection still needs an app-level recovery story — the transport alone won't give the user back what they saw." },
        fix: { k: "Why it holds", t: "Tokens are persisted server-side as they stream. On refresh or reconnect, React Query refetches the canonical message and the stream resumes from the last persisted token. No torn UI." },
    },
    {
        name: "Cache as streaming buffer",
        pick: "RQ cache for everything",
        alts: ["Separate streaming state"],
        why: { k: "Why one store", t: "Any component subscribed to the queryKey auto-updates. No need to sync between a streaming buffer and server cache." },
        cost: { k: "Trade-offs", t: "query.setData() bypasses the fetch lifecycle. Debugging is harder — hard to tell if data came from the API or was written directly." },
        fix: { k: "Mitigation", t: "Clear code comments marking streaming-specific setData calls. Acceptable complexity for the simplicity gained." },
    },
    {
        name: "Token cadence",
        pick: "Batch at frame boundaries (~16ms)",
        alts: ["setData on every token"],
        why: { k: "Why batch", t: "Token-rate mutations on a shared cache make the bubble jitter. One flush per frame reads as a natural cadence — progress without anxiety." },
        cost: { k: "Trade-offs", t: "A small token buffer to manage next to the cache, and up to one frame between a token arriving and it appearing." },
        fix: { k: "Why it's design", t: "Streaming is motion design. The cadence is documented as a token alongside the brand-loading motion and Confirm enter/exit — not hand-tuned per screen." },
    },
];

type Verdict = "Correct" | "Acceptable" | "Monitor" | "Gap";

const SCORECARD: { decision: string; verdict: Verdict; reason: string }[] = [
    { decision: "Frontend stateless, backend state machine", verdict: "Correct", reason: "Interrupt, reroute, missing info — UI never invents state" },
    { decision: "SSE over WebSocket", verdict: "Correct", reason: "Chat is one-way — no server push needed" },
    { decision: "ErrorBoundary per panel", verdict: "Correct", reason: "Left/right panel crash isolation" },
    { decision: "Resume from last persisted token", verdict: "Correct", reason: "Refresh mid-stream continues — no torn UI" },
    { decision: "Rollback on write rejection", verdict: "Correct", reason: "Specific reason + next step; attempt logged to audit" },
    { decision: "All 24 displays lazy-loaded", verdict: "Correct", reason: "Could add prefetch on onInitialJson" },
    { decision: "RQ cache as streaming buffer", verdict: "Acceptable", reason: "Works, but setData bypasses fetch lifecycle" },
    { decision: "Frame-batched token writes (~16ms)", verdict: "Correct", reason: "Without it, the bubble jitters" },
    { decision: "End-of-flow confirm only", verdict: "Monitor", reason: "No mid-flight (step-level) approval yet" },
    { decision: "No AbortController", verdict: "Gap", reason: "Stale streams not cancelled on re-ask" },
];

// ── Trade-off tabs ────────────────────────────────────────────────────────────

function TradeoffTabs() {
    const [active, setActive] = useState(0);
    const refs = useRef<(HTMLButtonElement | null)[]>([]);
    const t = TRADEOFFS[active];

    const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
        const n = TRADEOFFS.length;
        let next = -1;
        if (e.key === "ArrowRight") next = (active + 1) % n;
        else if (e.key === "ArrowLeft") next = (active - 1 + n) % n;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = n - 1;
        if (next < 0) return;
        e.preventDefault();
        setActive(next);
        refs.current[next]?.focus();
    };

    return (
        <>
            <S.TabBar role="tablist" aria-label="Key trade-offs">
                {TRADEOFFS.map((x, i) => (
                    <button
                        key={x.name}
                        ref={(el) => { refs.current[i] = el; }}
                        role="tab"
                        id={`tradeoff-${i}`}
                        aria-selected={i === active}
                        aria-controls="tradeoff-panel"
                        tabIndex={i === active ? 0 : -1}
                        onClick={() => setActive(i)}
                        onKeyDown={onKeyDown}
                    >
                        <span className="idx">TRADE-OFF 0{i + 1}</span>
                        <span className="t">{x.name}</span>
                    </button>
                ))}
            </S.TabBar>
            <S.TabPanel key={active} role="tabpanel" id="tradeoff-panel" aria-labelledby={`tradeoff-${active}`}>
                <S.Versus>
                    <span className="pick">{t.pick}</span>
                    {t.alts.map((a) => (
                        <span key={a} style={{ display: "contents" }}>
                            <span className="vs">vs</span>
                            <span className="alt">{a}</span>
                        </span>
                    ))}
                </S.Versus>
                <S.Triad>
                    <div className="t"><div className="k">{t.why.k}</div><p>{t.why.t}</p></div>
                    <div className="t cost"><div className="k">{t.cost.k}</div><p>{t.cost.t}</p></div>
                    <div className="t fix"><div className="k">{t.fix.k}</div><p>{t.fix.t}</p></div>
                </S.Triad>
            </S.TabPanel>
        </>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────

// ── Lens content (from the Design / PM / Engineer decks) ───────────────────────

const RISK_TIERS = [
    { n: "15+", tier: "Low-stakes", name: "Financial situation", mode: "Stay in chat — read and explain.", tone: "azure" },
    { n: "3+", tier: "Medium-stakes", name: "Roadmap", mode: "Structured artifact on the right panel.", tone: "" },
    { n: "8+", tier: "Medium-stakes", name: "Profile updates", mode: "Typed form — fill via chat or panel.", tone: "" },
    { n: "5+", tier: "High-stakes", name: "Retirement account writes", mode: "Four-layer Confirm before any write.", tone: "berry" },
];

const CONFIRM_LAYERS = [
    { l: "L1", name: "Capability", q: "Can the agent actually do this?" },
    { l: "L2", name: "Eligibility / Permissions", q: "Is this user allowed to do this?" },
    { l: "L3", name: "User-facing consent", q: "Did the user understand and confirm?", ux: true },
    { l: "L4", name: "Audit / Recovery", q: "Can we explain what happened later?" },
];

const COMPETITORS = {
    cols: ["Manus", "Genspark", "Lovable", "Codex", "Cursor", "Claude / Operator", "Athena (ours)"],
    rows: [
        { k: "Plan model", v: ["Multi-agent sub-task tree", "Lead → sub-agent orchestration", "Code generation, no plan UI", "Process plan mode", "Process plan, editable", "Step-by-step with confirms", "Outcome-level plan — roadmap before/after"] },
        { k: "Artifact", v: ["Files, reports", "Reports, decks, docs", "Editable web apps", "Code diffs", "Code diffs", "Generated content + actions", "Structured financial display via Registry — read-only today, editable on roadmap"] },
        { k: "User control", v: ["Pause / approve checkpoints", "Edit before run", "Inline editing, regenerate", "Approval mode + plan mode", "Plan edit + step approval", "Confirm + takeover modes", "Four-layer Confirm + interrupt / reroute branches"] },
        { k: "Trust signal", v: ["Visible task tree", "Citations, sources", "Live preview", "Diff transparency", "Diff + tests", "Disclaimer + watch mode", "Before/after evidence + disclaimer + audit trail"] },
        { k: "Failure model", v: ["Sub-task retry", "Re-route to fallback agent", "Regenerate the artifact", "Manual escalation", "Retry within agent loop", "Deny-and-continue (Anthropic)", "State-machine rollback + reroute — classifier-gated next"] },
        { k: "Domain stakes", v: ["Knowledge work", "Research, content", "App prototyping", "Coding", "Coding", "General web tasks", "ERISA retirement writes — fiduciary stakes"] },
    ],
};

const MECHANISMS = [
    { k: "01 · JSON Schema", t: "strict mode lets the model only output the shape we want." },
    { k: "02 · Temperature tiers", t: "Routing ≈ deterministic. Replies at 0.6 for warmth." },
    { k: "03 · System prompt", t: "Behaviour rules — tone, length, what to avoid." },
    { k: "04 · Few-shot examples", t: "In-prompt input/output pairs anchor the tone." },
    { k: "05 · Data injection", t: "Facts come from injected context — not the model's memory. The anti-hallucination layer." },
];

const SPECTRUM = [
    { n: "01", name: "Healthcare calc", how: "pure Python" },
    { n: "02", name: "JSON schema routing", how: "strict: true" },
    { n: "03", name: "Constrained reply", how: "temp 0.6 · few-shot", core: true },
    { n: "04", name: "Dashboard free reply", how: "temp 0.6 · prompt only" },
];

const SHAPE_STAGES = ["Start the AI interaction", "Explore and define intent", "Tune prompt and context", "Submit prompt", "Iterate and collaborate with AI", "Build trust and share context", "Expand the shared ecosystem"];

const CONTAINERS = [
    { k: "Container 01", name: "Chat message", sub: "What the AI says, how it says it", items: ["welcome / onboarding", "message", "streaming token", "history scroll", "tool-call progress", "feedback gathering", "trust builder badge"] },
    { k: "Container 02", name: "User input & control", sub: "What the user can do, how they steer", items: ["way-finder / quick query", "prompt input", "tuner / context picker", "submit / cancel", "confirm gate", "token usage"] },
    { k: "Container 03", name: "Display panel", sub: "What the AI produced — the evidence", items: ["artifact panel", "data viz / chart", "progressive form", "next-step guidance", "state tracker", "advisor hand-off"] },
];

const FAILURES = [
    { k: "01 · User interrupt", t: "User changes their mind mid-flow.", eg: "“Actually, never mind. What if I just contribute $200 instead?”", fix: "State machine accepts an interrupt transition. New intent re-enters COLLECT_INFO with prior data preserved." },
    { k: "02 · Missing info", t: "Required field never arrives.", eg: "User skips spouse age, employer match — but the calc needs them.", fix: "Right panel renders a typed form. User can fill via chat or form — both feed the same state." },
    { k: "03 · Reroute", t: "Different intent than expected.", eg: "Started “change risk”, but the answer is actually “open a 529 plan”.", fix: "Router re-classifies, state machine transitions to the new flow. Chat history preserved." },
    { k: "04 · Network / stream drop", t: "Connection dies mid-stream.", eg: "User refreshes. What they saw should be what they get.", fix: "React Query refetches the canonical message. Stream resumes from the server's last persisted token. No torn UI." },
    { k: "05 · Write rejection", t: "Record-keeper API says no.", eg: "Confirm pressed → POST → 4xx (account locked, plan rule blocks).", fix: "State machine rolls back to pre-confirm. Right panel shows the specific reason + a suggested next step. Audit trail logs the attempt." },
    { k: "Future · Classifier-gated", t: "Deny & continue.", eg: "A safety classifier denies the agent's next tool call mid-flight — but the session shouldn't end.", fix: "Borrow Anthropic auto mode's deny-and-continue: the agent finds a safer path on its own.", future: true },
];

const POSITIONING = {
    cols: ["OpenAI Operator", "Anthropic Auto Mode", "Athena Four-Layer"],
    rows: [
        { k: "Core idea", v: ["Confirm before any “significant” action (purchases, submits)", "Most actions auto-allow; classifier blocks dangerous ones", "Every write passes four gates: capability, eligibility, user confirm, audit"] },
        { k: "User confirm timing", v: ["Per consequential action, end-of-step", "Removed for non-flagged actions (reduces fatigue)", "End-of-flow today (L3). Step-level classifier on roadmap."] },
        { k: "Pre-confirm checks", v: ["Mostly heuristic (UI patterns, intent signals)", "Classifier (transcript + tool call) decides allow / block", "Hard-coded capability + eligibility flags. Deterministic, auditable."] },
        { k: "Failure handling", v: ["Hands control to user (takeover / watch mode)", "Deny-and-continue — agent retries within safety", "Rollback to pre-confirm + show specific reason"] },
        { k: "Audit / fiduciary proof", v: ["Conversation log", "Classifier decisions logged for review", "JWT-signed write + permanent audit trail per change"] },
        { k: "Optimized for", v: ["General web tasks, browser actions", "Long-running coding sessions with broad action space", "Irreversible writes to retirement accounts"] },
    ],
};

const COVERAGE = [
    { k: "01 · Unit", t: "Pure state transitions" },
    { k: "02 · Interaction", t: "Edit · approve · retry" },
    { k: "03 · Visual regression", t: "Layout across states" },
    { k: "04 · Accessibility", t: "Keyboard · contrast · screen reader" },
    { k: "05 · Error states", t: "Tool fail · partial · refusal", ai: true },
    { k: "06 · CI gate", t: "Not reusable until green" },
];

const AXES: { name: string; text: string; s: "shipped" | "partial" | "future" }[] = [
    { name: "Task understanding", text: "Tool router classifies user intent → display_item.id. A bounded tool surface keeps routing tight.", s: "shipped" },
    { name: "Plan visibility", text: "We show outcome-level plans (roadmap before/after). The process-level plan is the gap.", s: "partial" },
    { name: "Progressive disclosure", text: "Two-panel split — chat reveals intent, the right panel reveals evidence only when needed.", s: "shipped" },
    { name: "Trust signals", text: "Before/after, disclaimers, mono-token evidence. The Confirm card is the highest-trust surface in the system.", s: "shipped" },
    { name: "User controls", text: "Explicit confirm + interrupt + reroute + missing-info branches. End-of-flow only — no mid-flight approval yet.", s: "partial" },
    { name: "Artifact model", text: "Server-driven display today (read-only artifacts). Editable artifacts — the user adjusts the plan — is the next layer.", s: "future" },
    { name: "Failure recovery", text: "State machine rolls back to the last consistent state. Deny-and-continue isn't implemented yet.", s: "partial" },
    { name: "Relieved / anxious — the outcome axis", text: "The other seven exist to land users relieved, not anxious. ERISA + execute-on-behalf make this the hardest test.", s: "shipped" },
];

const LEVERAGE = [
    { d: "Two-panel layout", sub: "Chat intent · right-panel truth", lever: "Comprehension & trust", how: "Users see why the agent recommends what it does. Higher confidence → higher conversion to managed-account enrollment — the AUM driver." },
    { d: "Meeting Mode", sub: "Dedicated session for complex multi-step flows", lever: "Upsell channel", how: "Healthcare comparison, life insurance referral, advisor escalation. Revenue expansion, not cost saving." },
    { d: "Four-layer Confirm", sub: "Capability · Eligibility · Consent · Audit", lever: "Compliance unlock", how: "AI can write to ERISA-governed accounts because consent is layered and auditable — unlocking higher-stakes flows compliance would otherwise block." },
    { d: "Right panel as discovery layer", sub: "Every question is a signal", lever: "Roadmap signal", how: "Every question routes us toward what to build next — the feedback loop behind the 2026 platform integrations." },
];

// ── Lens tabs ─────────────────────────────────────────────────────────────────

const LENSES = [
    { id: "design", idx: "Lens 01 · Design", t: "Design", q: "AI as financial expert, not narrator." },
    { id: "engineering", idx: "Lens 02 · Engineering", t: "Engineering", q: "Reliable agents for non-deterministic workflows." },
    { id: "product", idx: "Lens 03 · Product", t: "Product", q: "“Save more” is the outcome." },
];

function CompareTable({ label, cols, rows }: { label: string; cols: string[]; rows: { k: string; v: string[] }[] }) {
    const last = cols.length - 1;
    return (
        <S.Table>
            <table aria-label={label}>
                <thead>
                    <tr>
                        <th scope="col" />
                        {cols.map((c, i) => <th key={c} scope="col" className={i === last ? "ours" : undefined}>{c}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={r.k}>
                            <th scope="row">{r.k}</th>
                            {r.v.map((v, i) => <td key={i} className={i === last ? "ours" : undefined}>{v}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </S.Table>
    );
}

function Shot({ src, alt, caption }: { src: StaticImageData; alt: string; caption?: string }) {
    return (
        <S.Figure>
            <div className="frame"><Image src={src} alt={alt} placeholder="blur" sizes="(max-width: 1100px) 100vw, 1064px" /></div>
            {caption && <figcaption>{caption}</figcaption>}
        </S.Figure>
    );
}

// ── Lens 01 · Design ──────────────────────────────────────────────────────────

function DesignLens() {
    return (
        <>
            <Reveal>
                <S.LensIntro>
                    <p className="lede">AI as financial expert, not narrator.</p>
                    <p className="sub">The version of the story I walk designers through: how the surface area was mapped, why only one layout survived, and how each panel earns trust.</p>
                </S.LensIntro>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 40 }}>
                    <S.Eyebrow>D1 · Capability</S.Eyebrow>
                    <S.H2>First, I mapped the surface area.</S.H2>
                    <S.Para><strong>30+ production agentic tools</strong>, grouped by what goes wrong if the agent gets it wrong. The stakes tier — not the feature — decides which UI pattern a tool gets.</S.Para>
                    <S.Cards $cols={4}>
                        {RISK_TIERS.map((r) => (
                            <div key={r.name} className={`c ${r.tone}`}>
                                <div className="k">{r.tier}</div>
                                <div className="big">{r.n}</div>
                                <h4>{r.name}</h4>
                                <p>{r.mode}</p>
                            </div>
                        ))}
                    </S.Cards>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>D2 · Layout exploration</S.Eyebrow>
                    <S.H2>Three layouts. One survived.</S.H2>
                    <S.Para>30+ tools · expert tone · evidence every turn. Only one layout could carry all three.</S.Para>
                    <S.Cards $cols={3}>
                        <div className="c">
                            <S.Wire $kind="inline" aria-hidden><span className="ln" style={{ width: "55%" }} /><div className="card"><span className="hl" /><span className="ln" /><span className="ln" style={{ width: "70%" }} /></div></S.Wire>
                            <div className="k">× Pattern A · Chat + inline cards</div>
                            <p>Good when the artifact is text. Breaks when the artifact is a chart, a confirm, or a write to a retirement account — evidence gets buried in scroll, with no persistence. Mixing prose with high-stakes evidence in one flow is dangerous.</p>
                        </div>
                        <div className="c">
                            <S.Wire $kind="popup" aria-hidden><span className="ln" style={{ width: "45%" }} /><div className="pop"><span className="ln" style={{ width: "40%" }} /><span className="ln" /></div></S.Wire>
                            <div className="k">× Pattern B · Chat + popup</div>
                            <p>OK for one-off confirms. Fails when the same flow needs before, after and plan visible together — modal stacking turns a 2-minute task into a 5-click maze.</p>
                        </div>
                        <div className="c picked">
                            <S.Wire $kind="two" aria-hidden><div className="col"><span className="ln" /><span className="ln" style={{ width: "70%" }} /><span className="ln" /></div><div className="col"><span className="ln" style={{ width: "50%" }} /><div className="bars"><span style={{ height: "35%" }} /><span style={{ height: "55%" }} /><span style={{ height: "75%" }} /><span style={{ height: "95%" }} /></div></div></S.Wire>
                            <div className="k">✓ Pattern C · Two-panel</div>
                            <p><strong>Intent on the left. Truth on the right.</strong> Chat owns nuance; the right panel owns structured evidence — chart, before/after, disclaimer, Confirm. Side by side, never stacked.</p>
                        </div>
                    </S.Cards>
                    <S.Takeaway>Inspired by code editors&apos; editor + preview split, IDEs&apos; source + result, and Bloomberg-style data terminals. None of those are chat — but all are designed for <strong>high-stakes decisions</strong>.</S.Takeaway>
                </S.Section>
            </Reveal>

            <S.Breakout>
                <Reveal>
                    <Shot src={TwoPanelImg} alt="Athena two-panel UI: the chat lays out today's plan on the left, the right panel shows Expert Moves, a projected retirement chart, and a Confirm prompt." caption="FIG. 01 · Production two-panel UI — chat for intent, right panel for evidence + controls." />
                </Reveal>
            </S.Breakout>

            <Reveal>
                <S.Section>
                    <S.Eyebrow>D3 · Left panel</S.Eyebrow>
                    <S.H2>Chat carries intent.</S.H2>
                    <S.Split>
                        <div>
                            <S.H3 style={{ marginTop: 0 }}>Financial expert. Not chatbot.</S.H3>
                            <S.Para>Trust calibration starts with the voice: the agent sounds like someone who could lose their license.</S.Para>
                        </div>
                        <S.Layers>
                            <li><span className="l">01</span><div><h5>Feedback every turn</h5><p>&ldquo;Was this helpful?&rdquo; calibrates trust in real time.</p></div></li>
                            <li><span className="l">02</span><div><h5>Scoped to financial</h5><p>Suggestion pills only show questions the agent can actually answer.</p></div></li>
                            <li><span className="l">03</span><div><h5>User control at input</h5><p>The user always presses send. AI never speaks unprompted.</p></div></li>
                        </S.Layers>
                    </S.Split>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>D4 · Right panel</S.Eyebrow>
                    <S.H2>Panel carries truth. Three modes — one system.</S.H2>
                </S.Section>
            </Reveal>
            <S.Breakout>
                <Reveal>
                    <S.FigRow $cols={3}>
                        <Shot src={ModeDataImg} alt="Data mode: a financial dashboard with total assets, retirement income, credit score, net-worth chart and account ratings." caption="01 · DATA — charts, tables, comparisons. Quantitative evidence behind every claim." />
                        <Shot src={ModeGuidanceImg} alt="Guidance mode: five numbered personalized steps for financial success." caption="02 · GUIDANCE — next steps to take. Discoverability built into the truth." />
                        <Shot src={ModeStateImg} alt="State mode: an Add a New Kid form showing which fields are filled and which are missing." caption="03 · STATE — what's known, what's missing. The conversation's progress, visible." />
                    </S.FigRow>
                </Reveal>
            </S.Breakout>

            <Reveal>
                <S.Section>
                    <S.Eyebrow>D5 · Discoverability</S.Eyebrow>
                    <S.Split>
                        <div>
                            <S.H2>Users don&apos;t know what to ask.</S.H2>
                            <S.Para>Chat replaced the dashboard&apos;s nav bar with a blank input box. Without scaffolding, users freeze — or default to &ldquo;what can you do?&rdquo; as their first question.</S.Para>
                            <S.Para>The right panel surfaces <strong>Expert Questions</strong> grouped by domain — Planning, Credit, Investments, Debt. Users don&apos;t have to know what to ask. They see what&apos;s possible.</S.Para>
                        </div>
                        <Shot src={DiscoverImg} alt="Expert Questions panel grouping sample questions under Planning, Credit, Investments and Debt." />
                    </S.Split>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>D6 · Trust</S.Eyebrow>
                    <S.H2>Confirm is not a button. It&apos;s a four-layer contract.</S.H2>
                    <S.Para>Too many confirms create fatigue, not trust — when every action asks for permission, users stop reading. The question isn&apos;t how many confirms; it&apos;s <strong>which moments deserve attention</strong>. Before a single agentic write:</S.Para>
                    <S.Layers>
                        {CONFIRM_LAYERS.map((c) => (
                            <li key={c.l} className={c.ux ? "ux" : undefined}>
                                <span className="l">{c.l}</span>
                                <div><h5>{c.name}</h5><p>{c.q}</p></div>
                                {c.ux ? <span className="here">← UX lives here</span> : <span />}
                            </li>
                        ))}
                    </S.Layers>
                    <S.Takeaway>The UI is one layer. The other three are invisible — but they make the visible one trustworthy. First functional prototype: an afternoon. Then a cross-functional dry-run with ML + compliance, then production.</S.Takeaway>
                </S.Section>
            </Reveal>
            <S.Breakout>
                <Reveal>
                    <Shot src={ConfirmImg} alt="Confirm view: current vs new equity risk target (80% to 90%), the new investment allocation table, a disclaimer, and an explicit Confirm button in chat." caption="FIG. 02 · Production view — before/after + disclaimer + explicit confirm." />
                </Reveal>
            </S.Breakout>

            <Reveal>
                <S.Section>
                    <S.Eyebrow>D7 · The signature move</S.Eyebrow>
                    <S.H2>AI as teammate, not narrator.</S.H2>
                    <S.Para>Most agentic systems narrate process: &ldquo;Step 1, Step 2, Step 3…&rdquo; A teammate doesn&apos;t narrate every step — they tell you what you&apos;ll have at the end.</S.Para>
                    <S.Quote>The plan users see isn&apos;t &ldquo;what the AI will do.&rdquo; It&apos;s what they&apos;ll have at the end.</S.Quote>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>D8 · Motion as a design system</S.Eyebrow>
                    <S.H2>Same motion, different brand.</S.H2>
                    <S.Para>The brand-loading sequence is one motion pattern driven by per-brand tokens — colour, glyph and rhythm change; the choreography stays. Loading is the user&apos;s first impression of the agent, and inconsistent motion across brands fractures the trust signal.</S.Para>
                    <S.FigRow $cols={2}>
                        <Shot src={BrandAthenaImg} alt="Athena brand loading state: purple glyph with chat bubbles drifting in." caption="BRAND 01 · ATHENA — purple glyph, cool tone." />
                        <Shot src={BrandCpImg} alt="Creative Planning brand loading state: teal glyph with the same bubble choreography." caption="BRAND 02 · CREATIVE PLANNING — teal glyph, warmer tone." />
                    </S.FigRow>
                    <S.Cards $cols={4}>
                        <div className="c"><p>Shared keyframes (bubble drift, glyph pulse)</p></div>
                        <div className="c"><p>Tokenized brand colour + glyph</p></div>
                        <div className="c"><p>Tokenized rhythm (slower = formal)</p></div>
                        <div className="c azure"><p><strong>One file, N brand configs</strong></p></div>
                    </S.Cards>
                    <S.Takeaway>Motion isn&apos;t decoration. It&apos;s <strong>the timing of trust</strong> — whether the agent feels alive, thinking, or stuck.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>D9 · Competitive landscape</S.Eyebrow>
                    <S.H2>Seven agentic products, side by side.</S.H2>
                    <S.Para>What each ships well — and where Athena&apos;s choices diverge.</S.Para>
                </S.Section>
            </Reveal>
            <S.Breakout>
                <Reveal>
                    <CompareTable label="Competitive landscape of agentic products" cols={COMPETITORS.cols} rows={COMPETITORS.rows} />
                </Reveal>
            </S.Breakout>
            <Reveal>
                <S.Quote>Most agentic products show what the agent does. Athena shows what you become.</S.Quote>
            </Reveal>
        </>
    );
}

// ── Lens 02 · Engineering ─────────────────────────────────────────────────────

function EngineeringLens() {
    return (
        <>
            <Reveal>
                <S.LensIntro>
                    <p className="lede">Building reliable agents for non-deterministic workflows.</p>
                    <p className="sub">The version I walk engineers through: the problem, the solutions, and how the system is maintained.</p>
                </S.LensIntro>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 40 }}>
                    <S.Eyebrow>E1 · The problem</S.Eyebrow>
                    <S.H2>AI UI is no longer deterministic.</S.H2>
                    <S.Para>Three kinds of uncertainty — each forces a different UI response.</S.Para>
                    <S.Cards $cols={3}>
                        <div className="c"><div className="k">01 · Model</div><h4>Output varies.</h4><p>Same prompt → different shape.</p><p className="eg">wording · confidence · completeness</p></div>
                        <div className="c"><div className="k">02 · Workflow</div><h4>Path branches.</h4><p>Same intent → different tree.</p><p className="eg">tools · artifacts · action paths</p></div>
                        <div className="c berry"><div className="k">03 · User-risk</div><h4>Stakes change.</h4><p>Reading a summary ≠ writing to an account.</p><p className="eg">same primitive · different review</p></div>
                    </S.Cards>
                    <S.Takeaway>So — how do we build UI for something that <strong>doesn&apos;t behave the same way twice</strong>?</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E2 · Model solution — guardrails</S.Eyebrow>
                    <S.H2>Non-determinism is a spectrum, not a switch.</S.H2>
                    <S.Cards $cols={4}>
                        {SPECTRUM.map((s) => (
                            <div key={s.n} className={`c${s.core ? " picked" : ""}`}>
                                <div className="k">{s.n}{s.core ? " · core" : ""}</div>
                                <h4>{s.name}</h4>
                                <p><code>{s.how}</code></p>
                            </div>
                        ))}
                    </S.Cards>
                    <S.Caption style={{ marginTop: 10 }}>FULLY DETERMINISTIC ←———————————————→ FULLY RANDOM</S.Caption>
                    <S.H3>Five mechanisms that control output</S.H3>
                    <S.Cards $cols={3}>
                        {MECHANISMS.map((m, i) => (
                            <div key={m.k} className={`c${i === 4 ? " azure" : ""}`}><div className="k">{m.k}</div><p>{m.t}</p></div>
                        ))}
                    </S.Cards>
                    <S.Takeaway>Lock logic with JSON. Lock tone with prompt + few-shot. The model only freestyles on <strong>how to say a known-correct answer</strong>.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E3 · Workflow solution — component patterns</S.Eyebrow>
                    <S.H2>The shape is already emerging.</S.H2>
                    <S.Para>The industry has mapped the AI interaction journey (shapeof.ai, 7 stages): {SHAPE_STAGES.join(" → ")}. The journey is mapped — the implementation is what we build. Its components scatter into <strong>three implementation containers</strong>:</S.Para>
                    <S.Cards $cols={3}>
                        {CONTAINERS.map((c) => (
                            <div key={c.name} className="c azure">
                                <div className="k">{c.k}</div>
                                <h4>{c.name}</h4>
                                <p>{c.sub}</p>
                                <ul>{c.items.map((i) => <li key={i}>{i}</li>)}</ul>
                            </div>
                        ))}
                    </S.Cards>
                    <S.H3>Two panels. One registry.</S.H3>
                    <S.Split>
                        <S.Code>{`// displayPanel.tsx
if (isLoading)  → Loader
if (noContent)  → DefaultDisplay
else → DisplayRegistry[id](
         content, fadeIn,
         handleNewChatQuery
       )`}</S.Code>
                        <S.Para style={{ marginBottom: 0 }}><strong>AI returns an id. UI looks up a contract.</strong> The model never generates UI — it picks from a registry whose components are already reviewed, tested, and tiered by risk.</S.Para>
                    </S.Split>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E4 · Architecture signature</S.Eyebrow>
                    <S.H2>The frontend doesn&apos;t remember. The state machine never forgets.</S.H2>
                    <S.Para>Multi-step agentic flows break in messy ways. Users interrupt. They give incomplete info. They reroute mid-flow. They abandon and come back tomorrow. If the UI tries to remember any of this, it will lie — confidently — to the next render.</S.Para>
                    <S.Machine>
                        <div className="row">
                            <span className="s user">user</span><span className="arr">→</span>
                            <span className="s">START</span><span className="arr">→</span>
                            <span className="s">COLLECT INFO</span><span className="arr">→</span>
                            <span className="s">CONFIRM</span><span className="arr">→</span>
                            <span className="s">EXECUTE</span>
                        </div>
                        <div className="branches">↳ branches: <span className="b">interrupt</span><span className="b">missing-info</span><span className="b">reroute</span><span className="b">timeout</span></div>
                        <div className="note">Each branch is handled by the backend — the frontend re-renders from server state on every tick.</div>
                    </S.Machine>
                    <S.Callout style={{ marginTop: 22 }}>
                        <span className="k">Decision</span>
                        Frontend is stateless. A backend state machine owns every transition. Defined shoulder-to-shoulder with ML engineers — the model&apos;s output schema is the contract that lets the frontend stay stateless. This pattern didn&apos;t exist in our domain; I designed it, shipped it, and validated it in production.
                    </S.Callout>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E5 · Two panels, two error boundaries</S.Eyebrow>
                    <S.H2>If one panel crashes, the other keeps rendering.</S.H2>
                    <S.Para>The left panel handles <strong>conversation</strong>; the right handles <strong>dynamic data visualization and explanation</strong>. Each is wrapped in its own ErrorBoundary.</S.Para>
                    <S.Arch>
                        <div className="bar">twoPanel.tsx — top-level layout</div>
                        <div className="panels">
                            <div className="panel">
                                <div className="head"><span className="dot" />ChatController (left)</div>
                                {LEFT_TREE.map((r) => (
                                    <div key={r.text} className={`row${r.level === 0 ? " root" : ""}`} style={{ paddingLeft: r.level * 16 }}>
                                        {r.pre && <span className="pre">{r.pre}</span>}{r.text}
                                    </div>
                                ))}
                                <span className="boundary">ErrorBoundary wraps panel</span>
                            </div>
                            <div className="panel display">
                                <div className="head"><span className="dot" />DisplayPanel (right)</div>
                                {RIGHT_TREE.map((r) => (
                                    <div key={r.text} className={`row${r.level === 0 ? " root" : ""}`} style={{ paddingLeft: r.level * 16 }}>
                                        {r.pre && <span className="pre">{r.pre}</span>}{r.text}
                                    </div>
                                ))}
                                <span className="boundary">ErrorBoundary wraps panel</span>
                            </div>
                        </div>
                    </S.Arch>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E6 · Streaming</S.Eyebrow>
                    <S.H2>Streaming is a cache mutation, not a render path.</S.H2>
                    <S.Para>React Query owns the message cache. Tokens append <strong>into</strong> it, not around it — so streaming and reload share one source of truth, and the message bubble holds zero internal state. That&apos;s the frontend half of &ldquo;the frontend doesn&apos;t remember.&rdquo;</S.Para>
                    <S.Flow>
                        {FLOW.map((f, i) => (
                            <li key={f.title}>
                                <div className="rail"><span className="n">{i + 1}</span><span className="line" /></div>
                                <div className="body">
                                    <h4>{f.title}</h4>
                                    <p>{f.detail}</p>
                                    <S.Code>{f.code}</S.Code>
                                </div>
                            </li>
                        ))}
                    </S.Flow>
                    <S.Takeaway>Where you put live state determines where bugs live. <strong>Cache mutation puts it in one place</strong>, by design.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E7 · Failure modes</S.Eyebrow>
                    <S.H2>Five ways an agent fails. Five distinct recoveries.</S.H2>
                    <S.Para>Generic &ldquo;Something went wrong&rdquo; toasts erase the difference between these. The state machine forces us to name each one — and name each one&apos;s recovery.</S.Para>
                    <S.Cards $cols={3}>
                        {FAILURES.map((f) => (
                            <div key={f.k} className={`c ${f.future ? "" : "berry"}`}>
                                <div className="k">{f.k}</div>
                                <h4>{f.t}</h4>
                                <p className="eg">{f.eg}</p>
                                <p><strong>{f.future ? "Plan" : "Recovery"}:</strong> {f.fix}</p>
                            </div>
                        ))}
                    </S.Cards>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E8 · Multi-flow orchestration</S.Eyebrow>
                    <S.H2>One user context. Three parallel recommendation flows.</S.H2>
                    <S.Para>From a single demographic + financial context, the agent spawns concurrent recommendation flows — each independently confirmable and individually trackable.</S.Para>
                    <Shot src={OrchestrationImg} alt="Orchestration topology: user data feeds the agent, which fans out to Investment Advice, Credit Improvement and Pay Down Debt recommendations." caption="FIG. 03 · Production orchestration topology — fan-out from context to per-domain flows." />
                    <S.Cards $cols={4}>
                        <div className="c"><div className="k">Independent domains</div><p>Investment, credit, debt — different data sources, latencies, stakes.</p></div>
                        <div className="c"><div className="k">Independent confirms</div><p>Approve one flow, skip another, defer the third. Granular consent.</p></div>
                        <div className="c"><div className="k">Independent failure</div><p>A credit-API outage doesn&apos;t stop the debt recommendation.</p></div>
                        <div className="c"><div className="k">Independent models</div><p>Each flow has its own model, prompt and eval harness — coordinated, not coupled.</p></div>
                    </S.Cards>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E9 · Code splitting</S.Eyebrow>
                    <S.H2>24 lazy components, loaded on demand.</S.H2>
                    <S.Para>The registry is also the split point: <code>display_item.id</code> maps to a lazy component, so the initial bundle stays small and each conversation only loads what it shows.</S.Para>
                    <S.Strategies>
                        {STRATEGIES.map((s) => (
                            <div key={s.title} className={`s${s.current ? " current" : ""}`}>
                                <span className="badge">{s.badge}</span>
                                <h4>{s.title}</h4>
                                <p>{s.text}</p>
                            </div>
                        ))}
                    </S.Strategies>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E10 · Industry positioning</S.Eyebrow>
                    <S.H2>Three approaches to &ldquo;don&apos;t act without consent.&rdquo;</S.H2>
                    <S.Para>Operator confirms some. Anthropic classifies most. Athena layers all — because the action is irreversible.</S.Para>
                </S.Section>
            </Reveal>
            <S.Breakout>
                <Reveal>
                    <CompareTable label="Consent models compared" cols={POSITIONING.cols} rows={POSITIONING.rows} />
                </Reveal>
            </S.Breakout>
            <Reveal>
                <S.Takeaway>All three converge on one principle: <strong>action stakes should set the trust budget</strong>. Athena&apos;s stakes are the highest — a write, irreversible, fiduciary. So the budget is layered.</S.Takeaway>
            </Reveal>

            <Reveal>
                <S.Section>
                    <S.Eyebrow>E11 · Maintenance — structure</S.Eyebrow>
                    <S.H2>Atomic Design didn&apos;t fit. Here&apos;s what did.</S.H2>
                    <S.Cards $cols={2}>
                        <div className="c berry">
                            <div className="k">What didn&apos;t work · Atomic Design</div>
                            <p><code>atom → molecule → organism → template</code></p>
                            <ul>
                                <li>Engineer-driven velocity beat design taxonomy</li>
                                <li>Hard to know where the boundaries were</li>
                                <li>Naming debates blocked shipping</li>
                            </ul>
                        </div>
                        <div className="c azure">
                            <div className="k">What did · Feature-first, then promote</div>
                            <ul>
                                <li><strong>Ship the feature.</strong> Concrete agentic workflow — no abstraction yet.</li>
                                <li><strong>Spot the pattern.</strong> Same state appears in 3+ workflows? It&apos;s real.</li>
                                <li><strong>Graduate to shared.</strong> Promote only proven patterns — with docs &amp; tests.</li>
                            </ul>
                        </div>
                    </S.Cards>
                    <S.Takeaway>Don&apos;t abstract until the pattern <strong>earns it</strong>.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E12 · Maintenance — docs &amp; tests</S.Eyebrow>
                    <S.H2>One source of truth, readable by humans and agents.</S.H2>
                    <S.Para>Figma holds visual intent, Storybook holds all states, React/TS holds the prop contract. The new requirement: <strong>docs coding agents can read</strong>. Each entry documents purpose &amp; usage rules; props, states and events; loading · streaming · error · empty; accessibility behaviour; and do / don&apos;t examples.</S.Para>
                    <S.Split>
                        <S.Code>{`// agent-readable component spec
<ConfirmationGate
  risk="high"
  requires={["edit", "review"]}
  tone="financial-expert"
/>`}</S.Code>
                        <S.Para style={{ marginBottom: 0 }}>Strong contracts let both humans and agents assemble UI <strong>without breaking the system</strong>.</S.Para>
                    </S.Split>
                    <S.H3>Untested components don&apos;t survive.</S.H3>
                    <S.Para>Component testing belongs in CI. Coverage is part of the trust experience.</S.Para>
                    <S.Cards $cols={3}>
                        {COVERAGE.map((c) => (
                            <div key={c.k} className={`c${c.ai ? " azure" : ""}`}><div className="k">{c.k}{c.ai ? " · AI-specific" : ""}</div><p>{c.t}</p></div>
                        ))}
                    </S.Cards>
                    <S.Takeaway>If the UI feels unstable, users won&apos;t trust the agent — <strong>even when the model output is good</strong>.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E13 · Key trade-offs</S.Eyebrow>
                    <S.H2>Engineering decisions that shaped the system.</S.H2>
                    <TradeoffTabs />
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E14 · Decision scorecard</S.Eyebrow>
                    <S.H2>Summary of key architectural choices.</S.H2>
                    <S.Score role="table" aria-label="Decision scorecard">
                        <div className="r h" role="row">
                            <span role="columnheader">Decision</span>
                            <span role="columnheader">Verdict</span>
                            <span role="columnheader">Key reason</span>
                        </div>
                        {SCORECARD.map((r) => (
                            <div key={r.decision} className="r" role="row">
                                <span className="d" role="cell">{r.decision}</span>
                                <span className={`v ${r.verdict.toLowerCase()}`} role="cell">{r.verdict}</span>
                                <span className="why" role="cell">{r.reason}</span>
                            </div>
                        ))}
                    </S.Score>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>E15 · Workflow in the AI era</S.Eyebrow>
                    <S.H2>Figma ↔ Code ↔ Playground.</S.H2>
                    <S.Para>Not a one-way handoff. A bi-directional loop where product, design, ML and frontend align faster.</S.Para>
                    <S.Loop>
                        <div className="node"><div className="k">NODE 01</div><h5>Figma</h5><p>visual intent · layout · review</p></div>
                        <span className="arr" aria-hidden>↔</span>
                        <div className="node"><div className="k">NODE 02</div><h5>Code</h5><p>interaction · a11y · real constraints</p></div>
                        <span className="arr" aria-hidden>↔</span>
                        <div className="node agentic"><div className="k">NODE 03 · AGENTIC</div><h5>Playground</h5><p>real agent behaviour · tool states</p></div>
                    </S.Loop>
                    <S.Cards $cols={4}>
                        <div className="c"><div className="k">AI skill</div><h4>Build with design system</h4><p>Scaffold from tokens &amp; primitives.</p></div>
                        <div className="c"><div className="k">AI skill</div><h4>A11y testing</h4><p>Keyboard · focus · SR coverage.</p></div>
                        <div className="c"><div className="k">AI skill</div><h4>Color contrast</h4><p>Automated WCAG checks.</p></div>
                        <div className="c"><div className="k">AI skill</div><h4>Edge case simulation</h4><p>Streaming · tool fail · refusal.</p></div>
                    </S.Cards>
                </S.Section>
            </Reveal>
        </>
    );
}

// ── Lens 03 · Product ─────────────────────────────────────────────────────────

function ProductLens() {
    return (
        <>
            <Reveal>
                <S.LensIntro>
                    <p className="lede">&ldquo;Save more&rdquo; is the outcome.</p>
                    <p className="sub">The version I walk PMs through: the receipts first, then the model, the ladder, and the loop that produced them.</p>
                </S.LensIntro>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 40 }}>
                    <S.Eyebrow>P1 · Track record</S.Eyebrow>
                    <S.H2>Before the framework, the receipts.</S.H2>
                    <S.Cards $cols={4}>
                        <div className="c azure"><div className="k">Business outcome</div><div className="big">$2B → $5B</div><p>2.5× AUM growth.</p></div>
                        <div className="c"><div className="k">B2B wedge</div><div className="big">3</div><p>New enterprise clients.</p></div>
                        <div className="c"><div className="k">Engagement scale</div><div className="big">20K+</div><p>Agentic conversations — and a 7× app login lift.</p></div>
                        <div className="c"><div className="k">Leading indicator</div><div className="big">+$1B</div><p>Organic, in the last 25 days of 2025.</p></div>
                    </S.Cards>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>P2 · The model — B2B2C</S.Eyebrow>
                    <S.H2>Three stakeholders. All have to win.</S.H2>
                    <S.Cards $cols={3}>
                        <div className="c"><div className="k">01 · Users</div><h4>Plan participants</h4><p>Need to understand &amp; act.</p></div>
                        <div className="c"><div className="k">02 · Advisors</div><h4>Human experts</h4><p>Need to scale, not repeat.</p></div>
                        <div className="c azure"><div className="k">03 · The wedge</div><h4>Financial firms</h4><p>Who pays. Need proof &amp; ROI for renewal.</p></div>
                    </S.Cards>
                    <S.Takeaway>Every product decision has to <strong>compound across all three</strong>.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>P3 · What&apos;s actually upstream</S.Eyebrow>
                    <S.H2>The behavior ladder.</S.H2>
                    <S.Para>Saving behavior is the north star, but nobody can design it directly. The interface works on the bottom rung — and each rung has to hold for the next one to matter.</S.Para>
                    <S.Ladder>
                        <li className="work"><span className="n">01</span>Engagement<span className="tag">WHERE WE WORK</span></li>
                        <li><span className="n">02</span>Comprehension</li>
                        <li><span className="n">03</span>Trust</li>
                        <li><span className="n">04</span>Guided action</li>
                        <li className="north"><span className="n">05</span>Saving behavior<span className="tag">NORTH STAR</span></li>
                    </S.Ladder>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section>
                    <S.Eyebrow>P4 · Migration story</S.Eyebrow>
                    <S.H2>From dashboard + advisor to AI-chat first, without breaking trust.</S.H2>
                    <S.Para>The hardest migration isn&apos;t technical. It&apos;s the mental model.</S.Para>
                    <S.Cards $cols={3}>
                        <div className="c"><div className="k">Stage 01 · Yesterday</div><h4>Dashboard + human advisor</h4><p>Users navigated tabs, filled forms, read charts — then booked a 30-min advisor call to actually decide anything.</p><p className="eg">Trust came from the chart. Action came from the human.</p></div>
                        <div className="c azure"><div className="k">Stage 02 · The decision</div><h4>Don&apos;t rebuild — re-route through chat</h4><ul><li>Display Registry renders existing dashboard components on the right panel. Same chart, new entry point.</li><li>An &ldquo;Ask Athena&rdquo; banner inside the legacy dashboard sends users to chat — without forcing the switch.</li></ul></div>
                        <div className="c"><div className="k">Stage 03 · Today</div><h4>AI-chat first, advisor on demand</h4><p>20,000+ conversations later, AI handles the routine work — and pulls in a human advisor only when the conversation calls for one.</p><p className="eg">The advisor scales. The trust holds.</p></div>
                    </S.Cards>
                    <S.Takeaway>Migration is a <strong>routing problem</strong>, not a redesign problem. Trust transfers through the components, not despite them.</S.Takeaway>
                    <Shot src={DashboardImg} alt="The legacy Athena Debt dashboard with an Ask Athena banner that sends users into chat." caption="The legacy dashboard, with the “Ask Athena” banner routing users into chat." />
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>P5 · Discovery</S.Eyebrow>
                    <S.H2>Every question is a signal.</S.H2>
                    <S.Para>AI usage isn&apos;t only an engagement metric. It&apos;s also a roadmap input.</S.Para>
                    <S.Cards $cols={2}>
                        <div className="c azure"><div className="k">High signal</div><h4>Retirement readiness · wayfinding intent</h4><p className="eg">&ldquo;What should I do next?&rdquo; · &ldquo;Can I retire at 60?&rdquo;</p></div>
                        <div className="c"><div className="k">Untapped · roadmap candidates</div><h4>Demand beyond retirement Q&amp;A</h4><p>529 college savings · HSA planning · Life insurance · Employer benefits</p></div>
                    </S.Cards>
                    <S.Takeaway>AI doesn&apos;t just answer. It <strong>teaches us what to build next</strong>.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>P6 · Direction</S.Eyebrow>
                    <S.H2>From Q&amp;A to guided workflows.</S.H2>
                    <S.Cards $cols={3}>
                        <div className="c azure"><div className="k">Low risk</div><h4>Stay in chat.</h4><p className="eg">&ldquo;Tell me the financial situation.&rdquo;</p></div>
                        <div className="c"><div className="k">Medium risk</div><h4>Structured artifact.</h4><p className="eg">&ldquo;Plan my 529 contribution.&rdquo;</p></div>
                        <div className="c berry"><div className="k">High risk</div><h4>Confirm · escalate.</h4><p className="eg">&ldquo;Change my contribution rate.&rdquo;</p></div>
                    </S.Cards>
                    <S.Takeaway>Different stakes — <strong>different governance</strong>.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>P7 · Design ↔ business</S.Eyebrow>
                    <S.H2>Design moves are business moves.</S.H2>
                    <S.Para>Two-panel isn&apos;t a UX preference. It&apos;s a business decision. Four design decisions, each tied to a B2B2C lever:</S.Para>
                    <S.Axes>
                        {LEVERAGE.map((l, i) => (
                            <li key={l.d}>
                                <span className="n">0{i + 1}</span>
                                <div><h5>{l.d} → {l.lever}</h5><p><em>{l.sub}.</em> {l.how}</p></div>
                                <span />
                            </li>
                        ))}
                    </S.Axes>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>P8 · The expansion lever</S.Eyebrow>
                    <S.H2>Chat is a UX. Meeting is a context.</S.H2>
                    <S.Para>Not every agentic task belongs in chat. Healthcare plan comparison needed more — so I built <strong>Meeting Mode</strong>: a separate session with its own cache, state, and exit.</S.Para>
                    <S.Split>
                        <S.Layers>
                            <li><span className="l">→</span><div><h5>Focused state</h5><p>Context that persists for hours.</p></div></li>
                            <li><span className="l">→</span><div><h5>Deterministic compute</h5><p>Numbers that reconcile, not approximate.</p></div></li>
                            <li><span className="l">→</span><div><h5>Shared visibility</h5><p>All parties see the same artifact.</p></div></li>
                            <li><span className="l">→</span><div><h5>Clear exit</h5><p>Explicit step-in, explicit step-out.</p></div></li>
                        </S.Layers>
                        <Shot src={MeetingImg} alt="Meeting Mode: a Retirement Meeting header, a life insurance comparison with an Expert Move column, a chart, recommendation drivers, and an exit button." caption="FIG. 04 · Meeting Mode — distinct header, isolated session, dedicated exit." />
                    </S.Split>
                    <S.H3>One Meeting primitive, many product surfaces.</S.H3>
                    <S.Cards $cols={2}>
                        <div className="c azure"><div className="k">Shipped</div><h4>Healthcare plan comparison</h4><p>PDF extraction · deterministic calculation · persistent state · isolated cache. The case that proved the primitive.</p></div>
                        <div className="c azure"><div className="k">Shipped</div><h4>Life insurance recommendation</h4><p>Same primitive: focused session, deterministic recommendation engine, distinct exit affordance.</p></div>
                    </S.Cards>
                    <S.Cards $cols={4}>
                        <div className="c"><div className="k">Hypothesis</div><h4>Estate &amp; beneficiary review</h4><p>Long-document parsing + multi-party context.</p></div>
                        <div className="c"><div className="k">Hypothesis</div><h4>Tax-loss harvesting</h4><p>Deterministic calc across many positions; needs audit.</p></div>
                        <div className="c"><div className="k">Hypothesis</div><h4>Mortgage / refinance</h4><p>Long-running, document-heavy scenario comparison.</p></div>
                        <div className="c"><div className="k">Hypothesis</div><h4>College / 529 planning</h4><p>Multi-year, multi-child; persistent state matters most.</p></div>
                    </S.Cards>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>P9 · Industry frontier</S.Eyebrow>
                    <S.H2>The same advice is compliant in chat — and somehow not in email.</S.H2>
                    <S.Para>An open product problem, not just at Athena — across every regulated industry shipping agentic AI.</S.Para>
                    <S.Cards $cols={3}>
                        <div className="c azure"><div className="k">Channel 01 · In-app chat</div><h4>Compliance: approved</h4><ul><li>Confirm pattern + disclaimer</li><li>Audit trail on every write</li><li>Stateful conversation — context preserved</li><li>User-initiated; the agent never pushes</li></ul></div>
                        <div className="c berry"><div className="k">Channel 02 · Email — the gap</div><h4>Compliance: friction</h4><ul><li>Push, not pull — the recipient didn&apos;t ask in the moment</li><li>No live disclaimers, no confirm</li><li>Pre-approved templates expected, not generative content</li><li>&ldquo;What if it forwards?&rdquo; amplifies risk</li></ul></div>
                        <div className="c"><div className="k">Channel 03 · Phone / SMS / Push</div><h4>Compliance: undefined</h4><ul><li>Phone — verbal disclaimer standards</li><li>SMS — character-limited disclosure</li><li>Push — what counts as &ldquo;disclosure&rdquo;?</li><li>Cross-channel context loss</li></ul></div>
                    </S.Cards>
                    <S.Takeaway>The next-frontier problem isn&apos;t agent capability. It&apos;s <strong>designing the trust contract per channel</strong> — and stitching them together.</S.Takeaway>
                </S.Section>
            </Reveal>

            <Reveal>
                <S.Section style={{ paddingTop: 0 }}>
                    <S.Eyebrow>P10 · Self-assessment</S.Eyebrow>
                    <S.H2>Eight axes. Honest scoring. The roadmap is the gap.</S.H2>
                    <S.Axes>
                        {AXES.map((a, i) => (
                            <li key={a.name}>
                                <span className="n">0{i + 1}</span>
                                <div><h5>{a.name}</h5><p>{a.text}</p></div>
                                <S.Status $s={a.s}>{a.s.toUpperCase()}</S.Status>
                            </li>
                        ))}
                    </S.Axes>
                    <S.Takeaway>Intentionally excluded: memory (handled at the backend, not surfaced in UX yet) and multimodal (single-channel today). Both are next frontier.</S.Takeaway>
                    <S.Quote>AI usage is both an engagement metric and a discovery channel.</S.Quote>
                </S.Section>
            </Reveal>
        </>
    );
}

function LensSwitcher() {
    const [active, setActive] = useState(0);
    const refs = useRef<(HTMLButtonElement | null)[]>([]);
    const topRef = useRef<HTMLDivElement | null>(null);

    const select = (i: number) => {
        setActive(i);
        const el = topRef.current;
        if (el && el.getBoundingClientRect().top < 0) {
            window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 60, behavior: "smooth" });
        }
    };

    const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
        const n = LENSES.length;
        let next = -1;
        if (e.key === "ArrowRight") next = (active + 1) % n;
        else if (e.key === "ArrowLeft") next = (active - 1 + n) % n;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = n - 1;
        if (next < 0) return;
        e.preventDefault();
        select(next);
        refs.current[next]?.focus();
    };

    const lens = LENSES[active];
    return (
        <div ref={topRef}>
            <S.LensBar>
                <div className="tabs" role="tablist" aria-label="Read this case study through a lens">
                    {LENSES.map((l, i) => (
                        <button
                            key={l.id}
                            ref={(el) => { refs.current[i] = el; }}
                            role="tab"
                            id={`lens-${l.id}`}
                            aria-selected={i === active}
                            aria-controls="lens-panel"
                            tabIndex={i === active ? 0 : -1}
                            onClick={() => select(i)}
                            onKeyDown={onKeyDown}
                        >
                            <span className="idx">{l.idx}</span>
                            <span className="t">{l.t}</span>
                            <span className="q">{l.q}</span>
                        </button>
                    ))}
                </div>
            </S.LensBar>
            <S.Lens key={lens.id} role="tabpanel" id="lens-panel" aria-labelledby={`lens-${lens.id}`}>
                {active === 0 && <DesignLens />}
                {active === 1 && <EngineeringLens />}
                {active === 2 && <ProductLens />}
            </S.Lens>
        </div>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AthenaAI() {
    return (
        <S.PageRoot>
            <Navigation />

            {/* ── Hero — a response mid-stream, its display, two boundaries ── */}
            <S.Hero>
                <S.HeroArt />
                <S.Console aria-hidden>
                    <svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice">
                        <g transform="translate(310 30) scale(0.74)">
                            {/* window */}
                            <rect x="840" y="110" width="520" height="340" rx="14" style={{ fill: "var(--hs-frame)", stroke: "var(--hs-stroke)" }} strokeWidth="1.5" />
                            <line x1="1100" y1="110" x2="1100" y2="450" style={{ stroke: "var(--hs-stroke)" }} strokeWidth="1" />

                            {/* left: conversation */}
                            <rect x="990" y="138" width="90" height="26" rx="13" style={{ fill: "var(--hs-azure)" }} opacity="0.9" />
                            <rect x="862" y="182" width="180" height="9" rx="4.5" style={{ fill: "var(--hs-ink)" }} opacity="0.7" />
                            <rect x="862" y="200" width="210" height="9" rx="4.5" style={{ fill: "var(--hs-mute)" }} />
                            <rect x="862" y="218" width="150" height="9" rx="4.5" style={{ fill: "var(--hs-mute)" }} />
                            <rect x="862" y="236" width="96" height="9" rx="4.5" style={{ fill: "var(--hs-mute)" }} />
                            <rect className="cursor" x="964" y="233" width="7" height="15" style={{ fill: "var(--hs-berry)" }} />
                            <rect x="862" y="404" width="218" height="28" rx="8" style={{ fill: "none", stroke: "var(--hs-stroke)" }} />

                            {/* right: display panel */}
                            <rect x="1122" y="138" width="110" height="10" rx="5" style={{ fill: "var(--hs-ink)" }} opacity="0.7" />
                            <rect x="1122" y="160" width="70" height="20" rx="4" style={{ fill: "var(--hs-azure-bg)" }} />
                            <polyline points="1122,300 1158,282 1194,290 1230,250 1266,262 1302,228 1336,236" fill="none" style={{ stroke: "var(--hs-azure)" }} strokeWidth="2.5" />
                            <line x1="1122" y1="320" x2="1336" y2="320" style={{ stroke: "var(--hs-stroke)" }} />
                            <g style={{ fill: "var(--hs-mute)" }}>
                                <rect x="1122" y="344" width="42" height="40" rx="4" />
                                <rect x="1172" y="358" width="42" height="26" rx="4" />
                                <rect x="1222" y="336" width="42" height="48" rx="4" />
                                <rect x="1272" y="350" width="42" height="34" rx="4" />
                            </g>

                            {/* error boundaries */}
                            <g fill="none" style={{ stroke: "var(--hs-berry)" }} strokeWidth="1.5" strokeDasharray="5 5" opacity="0.85">
                                <rect x="850" y="122" width="240" height="318" rx="10" />
                                <rect x="1110" y="122" width="240" height="318" rx="10" />
                            </g>
                            <g fontFamily="ui-monospace, monospace" fontSize="13" style={{ fill: "var(--hs-berry)" }}>
                                <text x="850" y="96">ErrorBoundary</text>
                                <text x="1110" y="96">ErrorBoundary</text>
                            </g>

                            {/* the stream itself */}
                            <g fontFamily="ui-monospace, monospace" fontSize="13" style={{ fill: "var(--hs-azure)" }}>
                                <text x="840" y="488">{`{"display_item":{"id":"net_worth_history"}}`}</text>
                                <text x="840" y="512" opacity="0.6">{`→ token → token → token`}</text>
                            </g>
                        </g>
                    </svg>
                </S.Console>
                <S.HeroInner>
                    <S.HeroEyebrow>Agentic AI · Athena</S.HeroEyebrow>
                    <S.HeroTitle>Athena<br />AI Chat</S.HeroTitle>
                    <S.HeroTagline>A production agent that doesn&apos;t just talk about retirement money — it writes to the account. Read through three lenses: design, engineering, product.</S.HeroTagline>
                </S.HeroInner>
            </S.Hero>

            <S.Wide>
                <Reveal>
                    <S.Stats>
                        <div className="cell"><div className="num hl">20K+</div><div className="lab">Agentic conversations<br />in production</div></div>
                        <div className="cell"><div className="num">30+</div><div className="lab">Production<br />agentic tools</div></div>
                        <div className="cell"><div className="num">$2B→$5B</div><div className="lab">AUM growth<br />(2.5×)</div></div>
                        <div className="cell"><div className="num">3</div><div className="lab">New enterprise<br />clients</div></div>
                    </S.Stats>
                </Reveal>
            </S.Wide>

            <S.Wrap>
                <Reveal>
                    <S.MetaGrid>
                        <div><S.MetaK>Project</S.MetaK><S.MetaV>Agentic AI migration — dashboard product → AI-chat-first</S.MetaV></div>
                        <div><S.MetaK>Role</S.MetaK><S.MetaV>Design Engineer · 6-person cross-functional team</S.MetaV></div>
                        <div><S.MetaK>Timeline</S.MetaK><S.MetaV>4–5 months, concept to production</S.MetaV></div>
                        <div><S.MetaK>Domain</S.MetaK><S.MetaV>ERISA-governed retirement plans</S.MetaV></div>
                    </S.MetaGrid>
                </Reveal>

                <Reveal>
                    <S.Section>
                        <S.Eyebrow>The problem</S.Eyebrow>
                        <S.H2>Users weren&apos;t lacking features.</S.H2>
                        <S.Para>Athena had powerful capabilities on <strong>disconnected surfaces</strong>. Users had to know where to go, what to look for, and how to interpret it. The goal: one coherent path through the product, with AI as the entry point, coordinator, and decision-support layer.</S.Para>
                        <S.Para>But a chat answers; an agent <strong>acts</strong>. Three forces make that a different design problem:</S.Para>
                        <S.Cards $cols={3}>
                            <div className="c"><div className="k">01 · Discoverability gap</div><h4>Users don&apos;t know what to ask.</h4><p>A blank input box replaced the nav bar. Without scaffolding, users freeze.</p></div>
                            <div className="c berry"><div className="k">02 · Action gap</div><h4>The agent takes action.</h4><p>An agent that writes to a record-keeper is a different problem from one that just answers. Stakes change everything.</p></div>
                            <div className="c"><div className="k">03 · Approval fatigue</div><h4>Too many confirms erode trust.</h4><p>When every action asks permission, users stop reading.</p></div>
                        </S.Cards>
                        <S.Quote>How might we turn scattered tools and data into an AI-guided workflow that is trustworthy, explainable, and user-controllable?</S.Quote>
                    </S.Section>
                </Reveal>

                <Reveal>
                    <S.H2 style={{ marginBottom: 8 }}>One system, three conversations.</S.H2>
                    <S.Para>I walked this work through with design, product, and engineering — each needed a different version of the story. Pick a lens.</S.Para>
                </Reveal>

                <LensSwitcher />

                <Reveal>
                    <S.Panel style={{ marginTop: 80 }}>
                        <S.Eyebrow>What&apos;s next</S.Eyebrow>
                        <S.PanelBig>The roadmap is the gap.</S.PanelBig>
                        <S.Para>The open items, kept visible instead of hidden:</S.Para>
                        <S.PanelList>
                            <li><strong>Process-level plans</strong> — outcome-level plans ship today; showing the steps is next.</li>
                            <li><strong>Step-level approval</strong> — classifier-gated, with deny-and-continue instead of ending the session.</li>
                            <li><strong>Editable artifacts</strong> — let users adjust the plan on the right panel, not just read it.</li>
                            <li><strong>AbortController</strong> — stale streams aren&apos;t cancelled when a user re-asks.</li>
                            <li><strong>Prefetch on onInitialJson</strong> — start loading the display as soon as the first chunk names it.</li>
                            <li><strong>A trust contract per channel</strong> — email, phone, SMS and push each need their own.</li>
                        </S.PanelList>
                        <S.Chips style={{ marginTop: 22 }}>
                            <S.Chip>Agentic UX</S.Chip>
                            <S.Chip>React</S.Chip>
                            <S.Chip>TanStack Query</S.Chip>
                            <S.Chip>SSE streaming</S.Chip>
                            <S.Chip>State machine</S.Chip>
                            <S.Chip>LLM guardrails</S.Chip>
                            <S.Chip>Design systems</S.Chip>
                        </S.Chips>
                    </S.Panel>
                </Reveal>

                <Reveal>
                    <S.Cta>
                        <S.H2>See the rest of Athena.</S.H2>
                        <S.Btns>
                            <S.Btn as={Link} href="/projects/athena">Athena case study →</S.Btn>
                            <S.Btn $ghost as={Link} href="/projects/athena-design-system">The design system</S.Btn>
                        </S.Btns>
                    </S.Cta>
                </Reveal>

                <S.Footer>
                    <span>© 2026 Debbie Chen</span>
                    <span><Link href="/">All work</Link> · <a href="mailto:yuan0061@gmail.com">yuan0061@gmail.com</a></span>
                </S.Footer>
            </S.Wrap>
        </S.PageRoot>
    );
}
