"use client"

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Navigation } from "@/components/common/navigation/navigation";
import { Reveal } from "@/components/common/reveal/reveal";
import * as S from './page.css';

// ── Content — from Debbie's design-system map (Excalidraw) ────────────────────

type GapItem = {
    n: string;
    name: string;
    outcome: string;
    symptoms: string[];
    think: string;
    criteria: string[];
    fix: string[];
    maintain: string[];
};

type GroupItem = { title: string; tag: string; note?: string; gaps: GapItem[] };

const GROUPS: GroupItem[] = [
    {
        title: "Foundation",
        tag: "Tokens · assets · type",
        gaps: [
            {
                n: "01",
                name: "Colors",
                outcome: "Token consistency · theme scalability · accessibility compliance",
                symptoms: ["Multi-brand", "Light / dark mode"],
                think: "For colors, I first decide whether the issue is a one-off style mismatch or a token-level gap. If the color needs to scale across brands, themes, or accessibility states, I push it into semantic tokens rather than hard-coded values. I also check contrast, document the usage, and add Storybook or visual regression coverage for critical states.",
                criteria: [
                    "Is this color a semantic token or just a one-off visual value?",
                    "Does it need to work across multi-brand, light/dark mode, and different product surfaces?",
                    "Does the foreground/background combination pass accessibility contrast?",
                    "Is the issue caused by design inconsistency, implementation drift, or missing token documentation?",
                    "Should we add a new token, reuse an existing token, or create a temporary exception?",
                    "Does this color need to be tested with visual regression or Playwright because it affects critical UI?",
                ],
                fix: ["Semantic tokens", "Color contrast checked with a Figma plugin", "Visual regression", "Playwright to check multi-brand"],
                maintain: [
                    "Every feature gets a multi-brand design",
                    "Check color contrast first — if it fails, bring it up and discuss an alternative",
                    "Implement in the codebase with tokens, or customize where needed",
                    "Add new usages to Storybook",
                    "Add to Playwright if needed",
                ],
            },
            {
                n: "02",
                name: "Icons",
                outcome: "Asset pipeline · naming convention · scalable migration",
                symptoms: ["Huge migrations", "Customized icons"],
                think: "For icons, I look at whether the problem is asset inconsistency, naming, accessibility, or migration scale. If icons are reused across the product, I prefer a standardized pipeline using SVGR or an icon package, with naming conventions, size rules, accessibility behavior, and Storybook examples.",
                criteria: [
                    "Is this icon part of the existing icon system, or is it a new custom asset?",
                    "Does it follow the naming convention and sizing rules?",
                    "Should it be imported manually, generated through SVGR, or added through an automated asset pipeline?",
                    "Is the icon decorative or meaningful for accessibility?",
                    "Does it need aria-hidden, label text, tooltip, or screen-reader support?",
                    "Will this icon be reused enough to justify adding it to the shared library?",
                    "Is this a one-time migration or a scalable process for future icons?",
                ],
                fix: ["An SVGR package to migrate icons automatically"],
                maintain: [
                    "New icons are created in Figma",
                    "Bring them to the front-end team to add",
                    "The codebase adds them automatically",
                    "Add new usages to Storybook",
                ],
            },
            {
                n: "03",
                name: "Typography",
                outcome: "Semantic hierarchy · responsive type scale · accessibility alignment",
                symptoms: ["Font-weight differences", "Hierarchy & a11y", "Responsiveness"],
                think: "For typography, I separate visual hierarchy from semantic hierarchy. An H1 style doesn't always mean the page should use an actual h1 tag there. I check the accessibility structure, responsive type scale, font rendering differences, and whether the style should be tokenized or handled as a local exception.",
                criteria: [
                    "Is this a visual style issue or a semantic hierarchy issue?",
                    "Does the heading style match the actual HTML structure?",
                    "Does the type scale work responsively across desktop, tablet, and mobile?",
                    "Are font-weight differences consistent between Figma and browser rendering?",
                    "Should this be a tokenized type scale or a local component override?",
                    "Does it support accessibility, readability, and localization?",
                    "Is this typography used as a system-level rule or only in one feature?",
                ],
                fix: [
                    "Tokenize, so design and codebase render the same effect",
                    "Annotate, and put the a11y hierarchy into practice",
                    "Responsiveness by situation: rem for system-level scaling, px at the component level when needed",
                ],
                maintain: [
                    "Document in Figma and Storybook",
                    "Make sure designers and engineers notice the contract behind each change and follow the guideline",
                    "Use a Figma plugin to make sure tokens are used",
                    "Annotate the hierarchy when designing new pages",
                    "Code review for correct style usage",
                ],
            },
        ],
    },
    {
        title: "Product state",
        tag: "Forms · errors · loading",
        note: "For complex products, the hardest design system work is often not the static component. It's the state model: loading, error, empty, disabled, success, retry, permission, and edge cases. I like to standardize these states so designers and engineers don't solve them differently every time.",
        gaps: [
            {
                n: "04",
                name: "Forms",
                outcome: "Consistency · a11y",
                symptoms: ["Validation", "Error messages"],
                think: "For forms, I clarify where validation rules come from and how they should behave across states. I standardize field rules, error messages, accessibility associations, and submit behavior so designers and engineers don't recreate form logic differently in every feature.",
                criteria: [
                    "Are validation rules defined by product, backend, frontend, or design?",
                    "Should validation happen on blur, on submit, or in real time?",
                    "Are error messages consistent, specific, and actionable?",
                    "Do required, optional, disabled, loading, success, and error states all exist?",
                    "Are form fields accessible with labels, descriptions, error associations, and keyboard navigation?",
                    "Should the rule live in a reusable schema, component, documentation, or product-specific logic?",
                    "Does the form need tests for edge cases and failed submission states?",
                ],
                fix: ["Standardized and documented the rules and error messages for each form field, and put them into practice in design and codebase"],
                maintain: [
                    "Unify and store the form-field rules and error messages",
                    "Implement them in the codebase",
                    "Add or update rules and fields in design and codebase as needed",
                ],
            },
            {
                n: "05",
                name: "Error state",
                outcome: "Consistency · systematically standardized",
                symptoms: ["FE / BE errors", "Error messages", "Component vs whole page"],
                think: "For error states, I first classify the error level and recovery path. A server failure, validation error, permission issue, and component-level error shouldn't all use the same UI. I define when to use inline messages, banners, modals, toasts, or full-page states, then document those patterns with examples and tests.",
                criteria: [
                    "Is the error system-level, page-level, feature-level, component-level, or field-level?",
                    "Is it caused by frontend validation, backend error, network failure, permission issue, or unavailable data?",
                    "Should the user retry, refresh, contact support, change input, or be redirected?",
                    "Should the error appear as inline text, toast, modal, banner, badge, or full-page state?",
                    "Is the error recoverable or blocking?",
                    "Does the copy explain what happened and what the user can do next?",
                    "Should this error become part of a reusable error-state pattern?",
                ],
                fix: [
                    "Map the different error situations systematically and standardize the messages",
                    "Decide the display style — overlay pop-up, badge, component-based, etc.",
                    "Decide whether an error is retryable, or simply redirects to the homepage",
                ],
                maintain: [
                    "Standardize and document error levels: server-level issues show different content by status code in an overlay pop-up; chat-model issues are retryable and skip the overlay",
                    "Feature- or component-based errors are handled individually and documented together",
                    "New error situations are discussed with the team",
                ],
            },
            {
                n: "06",
                name: "Loading state",
                outcome: "Consistency · systematically standardized",
                symptoms: ["Component vs whole page", "Animation, spinner, skeleton"],
                think: "For loading states, I choose the pattern based on scope and user expectation. A full-page load, card refresh, button submission, and AI streaming response all need different behavior. I also consider layout stability, stale data, accessibility, and whether skeletons or optimistic UI make the experience feel more responsive.",
                criteria: [
                    "Is the loading state page-level, section-level, component-level, or action-level?",
                    "Should it use skeleton, spinner, progress indicator, optimistic UI, or disabled button state?",
                    "Is the data expected to load quickly, slowly, incrementally, or through streaming?",
                    "Does the loading state preserve layout to avoid visual jump?",
                    "Does it communicate progress or just temporary waiting?",
                    "Is the loading state accessible for screen readers?",
                    "Should stale data remain visible while new data loads?",
                ],
                fix: [
                    "Standardized loading-state usage",
                    "Chat loading → a logo-based animation",
                    "Static dashboard pages → skeletons",
                    "Buttons → a component-level spinner",
                ],
                maintain: [
                    "Unify and store the loading-state rules",
                    "Implement them in the codebase",
                    "Add or update rules in design and codebase as needed",
                ],
            },
        ],
    },
    {
        title: "Complex components",
        tag: "Data viz · MUI · custom",
        note: "I think a good component is not just visually reusable. It needs a clear contract: props, variants, states, accessibility behavior, responsive rules, theming constraints, and examples. Otherwise teams keep using the same component in slightly different, incompatible ways.",
        gaps: [
            {
                n: "07",
                name: "Data viz",
                outcome: "Responsive data density · interaction clarity · accessible fallback states",
                symptoms: ["Width & height are hard to handle", "Whole page vs card-based", "Tooltip & legend length", "Screen-reader friendly", "Data density", "Interaction", "Fallback state"],
                think: "For data visualization, I first clarify the user's task and data density. Then I decide whether the chart type, layout, tooltip, legend, and interaction model still work across screen sizes. I also define fallback states like no data, partial data, API error, or permission-limited data, because charts often break at the edges.",
                criteria: [
                    "Is the chart being used for comparison, trend, distribution, relationship, ranking, or composition?",
                    "How much data can the chart display before it becomes unreadable?",
                    "Should the data be aggregated, truncated, paginated, filtered, or switched to another chart type?",
                    "Does the chart need to work as full-page, card-based, or embedded UI?",
                    "How should tooltip, legend, axis, and labels behave responsively?",
                    "Is the interaction hover-based, click-based, keyboard-accessible, or drilldown-based?",
                    "What are the fallback states: no data, partial data, delayed data, too much data, API error, permission restriction?",
                    "Can screen readers understand the chart through labels, summaries, or table alternatives?",
                ],
                fix: [
                    "A data-viz wrapper that standardizes width & height",
                    "2–3 versions per chart for different sizes (whole page, card-based)",
                    "Handle edge cases and standardize constraints for each visualization",
                ],
                maintain: [
                    "Document the different sizes in Storybook and Figma, marking constraints like max tooltip and legend length",
                    "Make sure the team knows the rules",
                    "Follow the rules by default; remaining edge cases are discussed with the team to find a solution",
                ],
            },
            {
                n: "08",
                name: "Components with MUI",
                outcome: "Consistency · team agreement",
                symptoms: ["Designers use the component template and understand its constraints"],
                think: "For MUI components, I decide whether the team should use the library directly or create a wrapper with a clearer product-specific contract. The key is making sure the Figma component, design tokens, MUI theme, props API, and implementation behavior all stay aligned.",
                criteria: [
                    "Should we use the MUI component as-is, wrap it, theme it, or replace it?",
                    "Does the default MUI behavior match the product's design and accessibility needs?",
                    "Are designers using a Figma component that maps cleanly to the actual MUI implementation?",
                    "Which props should be exposed, restricted, or abstracted?",
                    "Does the component support theming, variants, responsive behavior, and state consistency?",
                    "Are custom styles safe, or are they fighting the underlying library?",
                    "Should this become a design-system wrapper component?",
                ],
                fix: [
                    "Use the Figma component library that matches the pre-built library the team builds on",
                    "Keep designers and developers on the same page when building features or updating styles",
                ],
                maintain: [
                    "A standardized component library, with developers knowing which styles the team customizes — aligned on usage",
                    "Implement in the codebase following the rules",
                    "Bring updates to the team when needed",
                ],
            },
            {
                n: "09",
                name: "Customized components",
                outcome: "Consistency · a11y",
                symptoms: ["Props / API lists", "Styles & variants", "Component contract"],
                think: "For custom components, I avoid building a flexible monster component too early. I first define the component contract: props, variants, states, accessibility behavior, responsive rules, theming constraints, and examples. If it's reused often enough, I move it into the shared library with documentation and tests.",
                criteria: [
                    "Is this component truly custom, or can it be built from existing primitives?",
                    "Is it reused across multiple features, or is it feature-specific?",
                    "What is the component contract: props, variants, states, accessibility, responsive behavior, and theming?",
                    "What customization should be allowed, and what should be forbidden?",
                    "Does the component need Storybook examples for common and edge cases?",
                    "What test coverage is needed: unit, interaction, visual regression, or accessibility?",
                    "Could this component become too flexible and hard to maintain?",
                ],
                fix: ["Annotate props, usage, and variants clearly"],
                maintain: [
                    "New components are created in Figma",
                    "Bring them to the team to discuss usage and limitations",
                    "Implement in the codebase",
                ],
            },
        ],
    },
];

const EVOLUTION = [
    { name: "Foundation", body: "Typography, color palette, and spacing tokens." },
    { name: "Component library", body: "MUI, reusable components, and Storybook." },
    { name: "White-label architecture", body: "Brand themes for Athena and different enterprise clients." },
    { name: "Semantic tokens", body: "From raw colors to functional tokens — text, background, stroke." },
    { name: "Scalability & accessibility", body: "An SVG/SVGR icon pipeline, contrast validation, and dark-mode extensibility." },
    { name: "Maintenance & governance", body: "Incremental migration, design–code alignment, testing, and documentation." },
];

// ── Gap explorer — 3 layers × 3 gaps, as two rows of tabs ─────────────────────

function useArrowTabs(count: number, active: number, onSelect: (i: number) => void) {
    const refs = useRef<(HTMLButtonElement | null)[]>([]);
    const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
        let next = -1;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (active + 1) % count;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (active - 1 + count) % count;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = count - 1;
        if (next < 0) return;
        e.preventDefault();
        onSelect(next);
        refs.current[next]?.focus();
    };
    return { refs, onKeyDown };
}

function GapExplorer() {
    const [gi, setGi] = useState(0);
    const [ti, setTi] = useState(0);
    const group = GROUPS[gi];
    const gap = group.gaps[ti];

    const selectGroup = (i: number) => { setGi(i); setTi(0); };
    const groupTabs = useArrowTabs(GROUPS.length, gi, selectGroup);
    const gapTabs = useArrowTabs(group.gaps.length, ti, setTi);

    return (
        <S.Explorer>
            <S.LayerTabs role="tablist" aria-label="Design system layers">
                {GROUPS.map((g, i) => (
                    <button
                        key={g.title}
                        ref={(el) => { groupTabs.refs.current[i] = el; }}
                        role="tab"
                        id={`layer-${i}`}
                        aria-selected={i === gi}
                        aria-controls="layer-panel"
                        tabIndex={i === gi ? 0 : -1}
                        onClick={() => selectGroup(i)}
                        onKeyDown={groupTabs.onKeyDown}
                    >
                        <span className="idx">0{i + 1}</span>
                        <span className="t">{g.title}</span>
                        <span className="tag">{g.tag}</span>
                    </button>
                ))}
            </S.LayerTabs>

            <div role="tabpanel" id="layer-panel" aria-labelledby={`layer-${gi}`}>
                {group.note && <S.GroupNote>{group.note}</S.GroupNote>}

                <S.ExplorerBody>
                <S.GapTabs role="tablist" aria-orientation="vertical" aria-label={`${group.title} gaps`}>
                    {group.gaps.map((g, i) => (
                        <button
                            key={g.n}
                            ref={(el) => { gapTabs.refs.current[i] = el; }}
                            role="tab"
                            id={`gap-${g.n}`}
                            aria-selected={i === ti}
                            aria-controls="gap-panel"
                            tabIndex={i === ti ? 0 : -1}
                            onClick={() => setTi(i)}
                            onKeyDown={gapTabs.onKeyDown}
                        >
                            <span className="num">{g.n}</span>{g.name}
                        </button>
                    ))}
                </S.GapTabs>

                <S.Gap key={gap.n} role="tabpanel" id="gap-panel" aria-labelledby={`gap-${gap.n}`}>
                    <S.GapTop>
                        <h4><span className="num">{gap.n}</span>{gap.name}</h4>
                        <S.Outcome>{gap.outcome}</S.Outcome>
                    </S.GapTop>
                    <S.GapThink>{gap.think}</S.GapThink>
                    <S.GapCols>
                        <div>
                            <div className="k gap">The gap</div>
                            <ul>{gap.symptoms.map((s) => <li key={s}>{s}</li>)}</ul>
                        </div>
                        <div>
                            <div className="k fix">How I fixed it</div>
                            <ul>{gap.fix.map((s) => <li key={s}>{s}</li>)}</ul>
                        </div>
                        <div>
                            <div className="k">How it&apos;s maintained</div>
                            <ol>{gap.maintain.map((s) => <li key={s}>{s}</li>)}</ol>
                        </div>
                    </S.GapCols>
                    <S.Criteria>
                        <summary>Decision criteria · {gap.criteria.length} questions</summary>
                        <ul>{gap.criteria.map((q) => <li key={q}>{q}</li>)}</ul>
                    </S.Criteria>
                </S.Gap>
                </S.ExplorerBody>
            </div>
        </S.Explorer>
    );
}

export default function AthenaDesignSystem() {
    return (
        <S.PageRoot>
            <Navigation />

            {/* ── Hero — one component spec, redlined, resolved by tokens ── */}
            <S.Hero>
                <S.HeroArt />
                <S.Spec aria-hidden>
                    <svg viewBox="0 0 1440 600" preserveAspectRatio="xMidYMid slice">
                        <g transform="translate(310 30) scale(0.74)">
                        {/* the component card */}
                        <rect style={{ fill: "var(--hs-card)", stroke: "var(--hs-stroke)" }} x="860" y="130" width="360" height="220" rx="14" strokeWidth="1.5" />
                        <rect style={{ fill: "var(--hs-ink)" }} x="892" y="162" width="150" height="14" rx="7" opacity="0.75" />
                        <rect style={{ fill: "var(--hs-mute)" }} x="892" y="190" width="240" height="9" rx="4.5" opacity="0.8" />
                        <rect style={{ fill: "var(--hs-mute)" }} x="892" y="208" width="200" height="9" rx="4.5" opacity="0.6" />
                        {/* a tiny chart inside */}
                        <polyline style={{ stroke: "var(--hs-token)" }} points="892,300 940,282 988,290 1036,258 1084,266 1132,236 1188,244" fill="none" strokeWidth="2.5" opacity="0.9" />
                        <line style={{ stroke: "var(--hs-stroke)" }} x1="892" y1="318" x2="1188" y2="318" strokeWidth="1" />

                        {/* redline measurements */}
                        <g style={{ stroke: "var(--hs-red)" }} strokeWidth="1.5" fill="none" opacity="0.9">
                            <path d="M860,104 L1220,104" />
                            <path d="M860,96 L860,112 M1220,96 L1220,112" />
                            <path d="M1246,130 L1246,350" />
                            <path d="M1238,130 L1254,130 M1238,350 L1254,350" />
                            <path d="M860,162 L892,162" strokeDasharray="3 3" />
                        </g>
                        <g style={{ fill: "var(--hs-red)" }} fontFamily="ui-monospace, monospace" fontSize="13" opacity="0.95">
                            <text x="1018" y="94">360</text>
                            <text x="1260" y="245">220</text>
                            <text x="864" y="154">32</text>
                        </g>

                        {/* semantic tokens resolving the spec */}
                        <g fontFamily="ui-monospace, monospace" fontSize="13">
                            <rect style={{ fill: "var(--hs-tokbg)", stroke: "var(--hs-token)" }} x="860" y="384" width="152" height="30" rx="6" strokeWidth="1" />
                            <text style={{ fill: "var(--hs-token)" }} x="874" y="404">text.primary</text>
                            <rect style={{ fill: "var(--hs-tokbg)", stroke: "var(--hs-token)" }} x="1022" y="384" width="160" height="30" rx="6" strokeWidth="1" />
                            <text style={{ fill: "var(--hs-token)" }} x="1036" y="404">bg.surface</text>
                            <rect style={{ fill: "var(--hs-tokbg)", stroke: "var(--hs-token)" }} x="860" y="424" width="152" height="30" rx="6" strokeWidth="1" opacity="0.7" />
                            <text style={{ fill: "var(--hs-token)" }} x="874" y="444" opacity="0.8">stroke.subtle</text>
                        </g>

                        {/* two brands, one component */}
                        <g opacity="0.85">
                            <circle style={{ fill: "var(--hs-red)" }} cx="1300" cy="180" r="11" />
                            <circle style={{ fill: "var(--hs-token)" }} cx="1300" cy="214" r="11" />
                            <text style={{ fill: "var(--hs-soft)" }} x="1320" y="185" fontFamily="ui-monospace, monospace" fontSize="12">brand A</text>
                            <text style={{ fill: "var(--hs-soft)" }} x="1320" y="219" fontFamily="ui-monospace, monospace" fontSize="12">brand B</text>
                        </g>
                        </g>
                    </svg>
                </S.Spec>
                <S.HeroInner>
                    <S.HeroEyebrow>Design systems · Athena Advisory · 4 years</S.HeroEyebrow>
                    <S.HeroTitle>Four Years of<br />Design System Evolution</S.HeroTitle>
                    <S.HeroTagline>Not a fixed solution — a way of thinking: find the repeated gaps, decide the right level of systematization, make it maintainable, then make it AI-ready.</S.HeroTagline>
                </S.HeroInner>
            </S.Hero>

            <S.Wide>
                <Reveal>
                    <S.Stats>
                        <div className="cell"><div className="num hl">3–4 days</div><div className="lab">Feature development,<br />down from 2–3 weeks</div></div>
                        <div className="cell"><div className="num">1–2 days</div><div className="lab">For small design changes;<br />large ones in days</div></div>
                        <div className="cell"><div className="num">Week 1</div><div className="lab">New engineers<br />shipping features</div></div>
                        <div className="cell"><div className="num">2</div><div className="lab">Enterprise brands on one<br />component architecture</div></div>
                    </S.Stats>
                </Reveal>
            </S.Wide>

            <S.Wrap>
                <Reveal>
                    <S.MetaGrid>
                        <div><S.MetaK>Product</S.MetaK><S.MetaV>Athena Advisory — AI financial platform, $4B+ AUM</S.MetaV></div>
                        <div><S.MetaK>Role</S.MetaK><S.MetaV>Senior front-end lead — design–code alignment</S.MetaV></div>
                        <div><S.MetaK>Span</S.MetaK><S.MetaV>Four years · multiple designer turnovers</S.MetaV></div>
                        <div><S.MetaK>Built with</S.MetaK><S.MetaV>Figma · MUI · Storybook · SVGR · Jest · Playwright</S.MetaV></div>
                    </S.MetaGrid>
                </Reveal>

                <Reveal>
                    <S.Section>
                        <S.Eyebrow>The problem</S.Eyebrow>
                        <S.H2>Designers changed. Requirements changed. The system couldn&apos;t.</S.H2>
                        <S.Para>Over four years at a fast-paced fintech startup, Athena went through <strong>several designer turnovers</strong> and a steady stream of shifting requirements — while signing enterprise clients who each needed their own brand on the same product.</S.Para>
                        <S.Para>The real job wasn&apos;t drawing a component library once. It was keeping <strong>design and code consistent</strong> through all of that change, so every new person — designer, engineer, and now AI agent — could make changes safely instead of re-solving the same problem their own way.</S.Para>
                    </S.Section>
                </Reveal>
            </S.Wrap>

            <S.Wide>
                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>Evolution</S.Eyebrow>
                        <S.H2>Six stages, four years.</S.H2>
                        <S.Para>The system grew in the order the product needed it — foundations first, then the architecture to carry multiple brands, then the governance to keep it all honest.</S.Para>
                        <S.Timeline>
                            {EVOLUTION.map((e, i) => (
                                <li key={e.name}>
                                    <div className="n">STAGE {String(i + 1).padStart(2, "0")}</div>
                                    <h4>{e.name}</h4>
                                    <p>{e.body}</p>
                                </li>
                            ))}
                        </S.Timeline>
                    </S.Section>
                </Reveal>

                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>How I think</S.Eyebrow>
                        <S.H2>Four layers, every time.</S.H2>
                        <S.Para>I don&apos;t want to present this as a fixed solution. It&apos;s a way to show how I think about design system work — the same four layers, applied to every gap.</S.Para>
                        <S.Flow>
                            <li>
                                <div className="k">1 · Gaps</div>
                                <h4>Identify the recurring gaps</h4>
                                <p>Colors, icons, typography, accessibility, documentation, or design–code drift.</p>
                            </li>
                            <li>
                                <div className="k">2 · Fix</div>
                                <h4>The right level of systematization</h4>
                                <p>Semantic tokens, SVG pipelines, responsive type scales, or Storybook examples.</p>
                            </li>
                            <li>
                                <div className="k">3 · Maintain</div>
                                <h4>Make the fix last</h4>
                                <p>Documentation, workflows, code review rules, visual regression, and testing.</p>
                            </li>
                            <li>
                                <div className="k">4 · AI era</div>
                                <h4>Make it AI-readable</h4>
                                <p>design.md, SKILL.md, MCP connections, starter kits, templates, and guardrails.</p>
                            </li>
                        </S.Flow>
                    </S.Section>
                </Reveal>
            </S.Wide>

            <S.Wrap>
                <S.Section style={{ paddingTop: 0 }}>
                    <Reveal>
                        <S.Eyebrow>The gaps</S.Eyebrow>
                        <S.H2>Nine gaps, from foundations to state.</S.H2>
                        <S.Para>Three layers, three gaps each. Pick a gap to see the symptom, how I decide, what I built, and the workflow that keeps it from drifting again — open <strong>decision criteria</strong> for the questions I ask before choosing a fix.</S.Para>
                    </Reveal>

                    <Reveal>
                        <GapExplorer />
                    </Reveal>
                </S.Section>

                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>Workflows</S.Eyebrow>
                        <S.H2>Every fix ends in a workflow.</S.H2>
                        <S.Para>Every gap above ends the same way: <strong>a workflow and documentation</strong>. The pieces that hold the whole system together:</S.Para>
                        <S.Chips>
                            <S.Chip>Accessibility</S.Chip>
                            <S.Chip>Handoff process</S.Chip>
                            <S.Chip>Documentation</S.Chip>
                            <S.Chip>Figma / Storybook</S.Chip>
                            <S.Chip>Testing</S.Chip>
                            <S.Chip>Jest / Playwright</S.Chip>
                            <S.Chip>AI guardrails</S.Chip>
                        </S.Chips>
                    </S.Section>
                </Reveal>

                <Reveal>
                    <S.Section style={{ paddingTop: 0 }}>
                        <S.Eyebrow>The AI era</S.Eyebrow>
                        <S.H2>AI amplifies the system you already have.</S.H2>
                        <S.Para>I don&apos;t see AI as replacing design system judgment. I see it as <strong>amplifying well-structured systems</strong>. The better the tokens, component contracts, documentation, and examples are, the more safely AI can help generate code, tests, and docs.</S.Para>
                        <S.Quote>AI-readiness means making design and frontend systems explicit, structured, and machine-readable — so both humans and AI agents can make changes safely.</S.Quote>

                        <S.Duo>
                            <div className="side">
                                <div className="kind">Speed</div>
                                <h4>AI acceleration</h4>
                                <ul>
                                    <li>Generate Storybook stories</li>
                                    <li>Create usage docs</li>
                                    <li>Scaffold components</li>
                                    <li>Suggest tests &amp; edge cases</li>
                                    <li>Audit color contrast / a11y</li>
                                    <li>Compare Figma vs implementation</li>
                                    <li>Generate migration notes</li>
                                    <li>Summarize design decisions</li>
                                </ul>
                            </div>
                            <div className="side gov">
                                <div className="kind">Guardrails</div>
                                <h4>AI governance</h4>
                                <ul>
                                    <li>Design tokens</li>
                                    <li>Component API</li>
                                    <li>Naming conventions</li>
                                    <li>Accessibility rules</li>
                                    <li>design.md / SKILL.md</li>
                                    <li>Storybook examples</li>
                                    <li>MCP connections to Figma, codebase, docs &amp; repo</li>
                                    <li>Review checklist</li>
                                </ul>
                            </div>
                        </S.Duo>

                        <S.Para>Workflow integration — using design.md, SKILL.md, and MCP to connect Figma, the codebase, Storybook, documentation, and unit tests:</S.Para>
                        <S.Steps>
                            <li><h4>Design exploration</h4><p>Codex, Claude Design, and Stitch to explore new ideas quickly, then send them back to Figma.</p></li>
                            <li><h4>Design-to-code handoff</h4><p>MCP connects design and code seamlessly — the exact component, shipped to the codebase.</p></li>
                            <li><h4>Code generation with guardrails</h4><p>SKILL.md keeps generated code inside our guardrails and naming conventions.</p></li>
                            <li><h4>Documentation automation</h4><p>Generate Figma, Notion, or other docs for specific usage, plus Storybook stories and usage docs.</p></li>
                            <li><h4>QA &amp; audit automation</h4><p>Audit color contrast and accessibility; add unit and Playwright tests where needed, wired into CI/CD to raise coverage.</p></li>
                        </S.Steps>
                    </S.Section>
                </Reveal>

                <Reveal>
                    <S.Panel>
                        <S.Eyebrow>Outcome</S.Eyebrow>
                        <S.PanelBig>A system that outlived the people who started it.</S.PanelBig>
                        <S.Para>Through designer turnover and shifting requirements, design and code stayed in step — and the team got faster, not slower, as the product grew.</S.Para>
                        <S.PanelList>
                            <li>Feature development went from <strong>2–3 weeks to 3–4 days</strong>.</li>
                            <li>Large design changes landed in <strong>days</strong>; small ones in about <strong>1–2 days</strong>.</li>
                            <li>New engineers started shipping features in their <strong>first week</strong>.</li>
                            <li><strong>Two enterprise brands</strong> share one component architecture.</li>
                        </S.PanelList>
                    </S.Panel>
                </Reveal>

                <Reveal>
                    <S.Cta>
                        <S.H2>See the product it powers.</S.H2>
                        <S.Btns>
                            <S.Btn as={Link} href="/projects/athena">Athena case study →</S.Btn>
                            <S.Btn $ghost as={Link} href="/projects/athena-ai">The AI interface</S.Btn>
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
