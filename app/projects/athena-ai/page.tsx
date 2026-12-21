"use client"

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Navigation } from "@/components/common/navigation/navigation";
import { Reveal } from "@/components/common/reveal/reveal";
import * as S from './page.css';

// ── Content ───────────────────────────────────────────────────────────────────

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
        detail: "Every subsequent chunk is a raw text token. Each token appends to the response string and triggers a cache update — creating the typewriter effect.",
        code: `onStreamText(token) → response.response += token → query.setData() × N tokens`,
    },
    {
        title: "Completion + error handling",
        detail: "On done: status → 'idle', rating buttons enabled, next-suggested-questions invalidated. On error: status → 'error' with retryable flag and Alert UI.",
        code: `onDone() → status: 'idle' → invalidate('next-suggested-question')\nonError() → errorType: SERVER_ERROR | UNKNOWN_ERROR → retry button`,
    },
];

const CREDIT_CARDS = [
    { ep: "/api/card/credit-score/{id}", name: "Credit Score", desc: "Primary score with context header for personalization" },
    { ep: "/api/card/credit-score-history/{id}", name: "Score History", desc: "Historical trend data for chart visualization" },
    { ep: "/api/card/credit-score-summary/{id}", name: "Score Summary", desc: "Aggregated summary with improvement recommendations" },
    { ep: "/api/card/credit/utilization/{id}", name: "Credit Utilization", desc: "Current utilization rate with status indicator" },
    { ep: "/api/card/credit/on-time-payment/{id}", name: "On-Time Payment", desc: "Payment history percentage and streak" },
    { ep: "/api/card/credit/derogatory/{id}", name: "Derogatory Marks", desc: "Negative items affecting credit score" },
    { ep: "/api/card/credit/length/{id}", name: "Credit Length", desc: "Age of oldest and average account" },
    { ep: "same pattern", name: "Debt, Investment…", desc: "Same /api/card/{metric} pattern across all domains", placeholder: true },
];

const STRATEGIES = [
    { badge: "Current", title: "All 24 lazy", text: "Smallest initial bundle. Each display loads on first use. Trade-off: brief Suspense fallback on first render.", current: true },
    { badge: "Improvement", title: "Prefetch on onInitialJson", text: "When the first chunk arrives with display_item.id, trigger import() immediately. By the time streaming ends, the component is already loaded." },
    { badge: "Alternative", title: "Eager load top 5", text: "Pre-bundle the most common displays (net_worth, credit, debt, investment). Adds ~50–100KB to initial bundle for zero-delay on common cases." },
];

const TRADEOFFS = [
    {
        name: "Streaming transport",
        pick: "HTTP streaming (fetch)",
        alts: ["WebSocket", "SSE"],
        why: { k: "Why fetch streaming", t: "Chat is request-response — no server push needed. One fetch per conversation, no infra changes, works naturally with load balancers." },
        cost: { k: "Trade-offs", t: "No automatic reconnection. If the stream drops mid-response, users need to re-ask. No server-initiated push capability." },
        fix: { k: "Why it's fine", t: "LLM responses don't support resume — a full retry is the only sensible recovery anyway. WebSocket would be overkill for one-way streaming." },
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
        name: "Per-token cache updates",
        pick: "setData on every token",
        alts: ["rAF-batched updates"],
        why: { k: "Why per-token", t: "Zero-delay typewriter effect. React 18 automatic batching already reduces re-render overhead in practice." },
        cost: { k: "Trade-offs", t: "200 tokens = 200 cache updates. Long responses could cause dropped frames on low-end devices." },
        fix: { k: "If needed", t: "Add requestAnimationFrame batching — buffer tokens for 16ms then flush. Only worth it if profiling shows actual frame drops." },
    },
];

type Verdict = "Correct" | "Acceptable" | "Monitor" | "Gap";

const SCORECARD: { decision: string; verdict: Verdict; reason: string }[] = [
    { decision: "HTTP Streaming over WebSocket", verdict: "Correct", reason: "Chat is one-way — no server push needed" },
    { decision: "ErrorBoundary per panel", verdict: "Correct", reason: "Left/right panel crash isolation" },
    { decision: "Full retry on stream error", verdict: "Correct", reason: "LLM responses can't resume mid-stream" },
    { decision: "All 24 displays lazy-loaded", verdict: "Correct", reason: "Could add prefetch on onInitialJson" },
    { decision: "RQ cache as streaming buffer", verdict: "Acceptable", reason: "Works, but setData bypasses fetch lifecycle" },
    { decision: "Per-token setData", verdict: "Monitor", reason: "React 18 batching helps — profile if slow" },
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
                    <S.HeroEyebrow>System design deep dive · Athena Advisory</S.HeroEyebrow>
                    <S.HeroTitle>Athena<br />AI Chat</S.HeroTitle>
                    <S.HeroTagline>A conversational interface people trust with their money — two panels, a streaming pipeline, and the trade-offs that shaped them.</S.HeroTagline>
                </S.HeroInner>
            </S.Hero>

            <S.Wide>
                <Reveal>
                    <S.Stats>
                        <div className="cell"><div className="num hl">2</div><div className="lab">Independently bounded<br />panels</div></div>
                        <div className="cell"><div className="num">4</div><div className="lab">Phases in the<br />streaming pipeline</div></div>
                        <div className="cell"><div className="num">7</div><div className="lab">Independent endpoints<br />on the credit page</div></div>
                        <div className="cell"><div className="num">24</div><div className="lab">Display components,<br />lazy-loaded on demand</div></div>
                    </S.Stats>
                </Reveal>
            </S.Wide>

            <S.Wrap>
                <Reveal>
                    <S.MetaGrid>
                        <div><S.MetaK>Product</S.MetaK><S.MetaV>Athena Advisory — AI financial platform, $4B+ AUM</S.MetaV></div>
                        <div><S.MetaK>Role</S.MetaK><S.MetaV>Senior front-end lead — chat architecture &amp; API contract</S.MetaV></div>
                        <div><S.MetaK>Built with</S.MetaK><S.MetaV>React · TanStack Query · fetch streaming</S.MetaV></div>
                        <div><S.MetaK>Format</S.MetaK><S.MetaV>System design deep dive</S.MetaV></div>
                    </S.MetaGrid>
                </Reveal>

                {/* 01 — Architecture */}
                <Reveal>
                    <S.Section>
                        <S.Eyebrow>01 · Architecture</S.Eyebrow>
                        <S.H2>Two panels, two error boundaries.</S.H2>
                        <S.Para>The chat UI is split into two independently-bounded panels — the left handles <strong>conversation</strong>, the right handles <strong>dynamic data visualization and explanation</strong>. If one panel crashes, the other continues rendering.</S.Para>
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

                {/* 02 — Streaming */}
                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>02 · Streaming data flow</S.Eyebrow>
                        <S.H2>From user input to incremental response.</S.H2>
                        <S.Para>The streaming pipeline has four distinct phases — each updating the <strong>TanStack Query cache</strong> to trigger real-time UI updates across both panels.</S.Para>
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
                    </S.Section>
                </Reveal>

                {/* 03 — API redesign */}
                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>03 · API redesign</S.Eyebrow>
                        <S.H2>From monolithic responses to per-card endpoints.</S.H2>
                        <S.Para>During the chat migration, I collaborated with backend engineers to redesign the API from a monolithic page response to <strong>fine-grained, per-card endpoints</strong> — each mapped to a specific financial metric.</S.Para>
                        <S.Callout>
                            <span className="k">Decision</span>
                            Each financial metric gets its own endpoint under <code>/api/card/&#123;metric&#125;/&#123;household_id&#125;</code> — enabling independent loading, caching, and error handling per card. A failing credit utilization API won&apos;t prevent the credit score from rendering.
                        </S.Callout>
                    </S.Section>
                </Reveal>
            </S.Wrap>

            <S.Wide>
                <Reveal>
                    <S.BeforeAfter>
                        <div className="side">
                            <div className="kind">Before</div>
                            <h4>Page-level response</h4>
                            <div className="ep">GET /api/credit-score-page/&#123;household_id&#125;</div>
                            <S.Code>{`{
  score: 825,
  history: [...],
  utilization: 5%,
  onTimePayment: 98%,
  derogatory: [...],
  summary: {...}
}`}</S.Code>
                            <ul>
                                <li>Slowest metric blocks entire page</li>
                                <li>One failure = full page error</li>
                                <li>Can&apos;t cache metrics independently</li>
                            </ul>
                        </div>
                        <div className="side after">
                            <div className="kind">After</div>
                            <h4>Per-card endpoints</h4>
                            <div className="ep">GET /api/card/credit-score/&#123;household_id&#125;</div>
                            <div className="ep">GET /api/card/credit-score-history/&#123;household_id&#125;</div>
                            <div className="ep">GET /api/card/credit/utilization/&#123;household_id&#125;</div>
                            <div className="ep">GET /api/card/credit/on-time-payment/&#123;household_id&#125;</div>
                            <div className="ep more">+ 3 more parallel requests</div>
                            <ul>
                                <li>Each card renders as soon as its data arrives</li>
                                <li>Failed card shows error in isolation</li>
                                <li>Independent TanStack Query cache per metric</li>
                            </ul>
                        </div>
                    </S.BeforeAfter>
                </Reveal>

                <Reveal>
                    <S.Caption>CREDIT SCORE PAGE — 7 INDEPENDENT ENDPOINTS</S.Caption>
                    <S.Endpoints>
                        {CREDIT_CARDS.map((c) => (
                            <div key={c.ep} className={`card${c.placeholder ? " placeholder" : ""}`}>
                                <span className="ep">{c.ep}</span>
                                <h5>{c.name}</h5>
                                <p>{c.desc}</p>
                            </div>
                        ))}
                    </S.Endpoints>
                </Reveal>
            </S.Wide>

            <S.Wrap>
                <Reveal>
                    <S.Section style={{ paddingTop: 44 }}>
                        <S.Callout>
                            <span className="k">Why this granularity makes sense</span>
                            Each credit metric has a different data source, update frequency, and computational cost on the backend. Splitting them means the backend can optimize each independently — and the frontend can show fast metrics (score) while slow ones (history) are still loading.
                        </S.Callout>

                        <S.H3>Frontend × backend API contract</S.H3>
                        <S.Checklist>
                            <li>Defined consistent URL pattern: <code>/api/card/&#123;metric&#125;/&#123;household_id&#125;</code> across all domains</li>
                            <li>Specified response schema per card — what fields the frontend needed to render each display component</li>
                            <li>Agreed on consistent error shape so all card ErrorBoundaries could handle failures uniformly</li>
                            <li>Used <code>household_id</code> as the universal path parameter — matching the backend&apos;s aggregate root design</li>
                        </S.Checklist>

                        <S.H3>The trade-off</S.H3>
                        <S.Triad>
                            <div className="t"><div className="k">Why fine-grained</div><p>Credit metrics have different latency — score loads fast, history is slower. Splitting lets fast cards render immediately without waiting for slow ones.</p></div>
                            <div className="t cost"><div className="k">Cost</div><p>7 parallel requests instead of 1. More API contract coordination with backend. Each new card requires defining a new endpoint and response schema.</p></div>
                            <div className="t fix"><div className="k">Why worth it</div><p>TanStack Query deduplicates and caches each independently. Resilience gain is significant — one Experian API timeout no longer breaks the entire credit page.</p></div>
                        </S.Triad>
                    </S.Section>
                </Reveal>

                {/* 04 — Code splitting */}
                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>04 · Display panel code splitting</S.Eyebrow>
                        <S.H2>24 lazy components, loaded on demand.</S.H2>
                        <S.Para>Every display component is lazy-loaded via a <strong>registry pattern</strong>. The server response&apos;s <code>display_item.id</code> maps to the correct component — keeping the initial bundle small and only loading what&apos;s needed per conversation.</S.Para>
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

                {/* 05 — Trade-offs */}
                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>05 · Key trade-offs</S.Eyebrow>
                        <S.H2>Engineering decisions that shaped the system.</S.H2>
                        <TradeoffTabs />
                    </S.Section>
                </Reveal>

                {/* 06 — Scorecard */}
                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>06 · Decision scorecard</S.Eyebrow>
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
                    <S.Panel>
                        <S.Eyebrow>What&apos;s next</S.Eyebrow>
                        <S.PanelBig>Not every decision is finished.</S.PanelBig>
                        <S.Para>The scorecard keeps the open items visible instead of hiding them:</S.Para>
                        <S.PanelList>
                            <li><strong>No AbortController</strong> — stale streams aren&apos;t cancelled when a user re-asks. The one real gap.</li>
                            <li><strong>Prefetch on onInitialJson</strong> — start loading the display component as soon as the first chunk names it.</li>
                            <li><strong>rAF batching</strong> — buffer tokens for 16ms then flush, only if profiling shows actual frame drops.</li>
                        </S.PanelList>
                        <S.Chips style={{ marginTop: 22 }}>
                            <S.Chip>React</S.Chip>
                            <S.Chip>TanStack Query</S.Chip>
                            <S.Chip>HTTP streaming</S.Chip>
                            <S.Chip>ErrorBoundary</S.Chip>
                            <S.Chip>Code splitting</S.Chip>
                            <S.Chip>API design</S.Chip>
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
