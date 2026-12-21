import { styled } from "styled-components";
import { theme } from '../../theme';

const serif = `var(--font-fraunces), "Songti SC", "Noto Serif TC", Georgia, serif`;
const sans = `var(--font-inter), "PingFang TC", system-ui, sans-serif`;
const mono = `var(--font-jetbrains-mono), ui-monospace, monospace`;

// ── Page root ─────────────────────────────────────────────────────────────────
// Redline-spec palette scoped to this page, following the site theme toggle:
// spec paper in light mode, the graphite canvas in dark mode. The duo carries
// meaning: redline vermilion = the gap a designer flags; token emerald = the
// system decision that closes it. Site tokens are remapped so Navigation and
// any shared chrome inherit the page palette.

export const PageRoot = styled.div`
    /* light — spec paper */
    --redline: #c2421f;
    --token: #127753;
    --ink: #1f2221;
    --ink-soft: #4f5553;
    --ink-mute: #6b716f;
    --line: rgba(31, 34, 33, 0.12);
    --line-strong: rgba(31, 34, 33, 0.26);
    --bg: #f6f6f3;
    --bg-soft: #ecece7;
    --page-card: #fcfcfa;
    --panel-tint: #f4e1d9;
    --token-tint: #dcefe6;
    --btn-hover: #9a3216;

    /* hero — light spec sheet */
    --hero-top: #e9ebe6;
    --hero-mid: #eef0eb;
    --hero-dot: rgba(31, 34, 33, 0.07);
    --hero-glow: rgba(18, 119, 83, 0.08);
    --hero-eyebrow: #c2421f;
    --hero-title: #1f2221;
    --hero-tagline: #4f5553;
    --hs-card: #fcfcfa;
    --hs-stroke: #c8ccc6;
    --hs-ink: #3a3f3d;
    --hs-mute: #aeb3b0;
    --hs-token: #127753;
    --hs-red: #c2421f;
    --hs-tokbg: #dcefe6;
    --hs-soft: #6b716f;

    html.dark & {
        /* dark — graphite canvas */
        --redline: #f26b4b;
        --token: #3ec28f;
        --ink: #edefee;
        --ink-soft: #a6acaa;
        --ink-mute: #6c7371;
        --line: rgba(255, 255, 255, 0.09);
        --line-strong: rgba(255, 255, 255, 0.18);
        --bg: #111413;
        --bg-soft: #171b1a;
        --page-card: #1c2120;
        --panel-tint: #2a1b16;
        --token-tint: #15271f;
        --btn-hover: #f79a83;

        /* hero — graphite canvas */
        --hero-top: #1a1f1e;
        --hero-mid: #161a19;
        --hero-dot: rgba(255, 255, 255, 0.05);
        --hero-glow: rgba(62, 194, 143, 0.12);
        --hero-eyebrow: #f26b4b;
        --hero-title: #eff1f0;
        --hero-tagline: #bcc3c0;
        --hs-card: #1c2120;
        --hs-stroke: #3a4341;
        --hs-ink: #edefee;
        --hs-mute: #6c7371;
        --hs-token: #3ec28f;
        --hs-red: #f26b4b;
        --hs-tokbg: #15271f;
        --hs-soft: #a6acaa;
    }

    --background: var(--bg);
    --foreground: var(--ink);
    --card: var(--page-card);
    --muted-foreground: var(--ink-soft);
    --border: var(--line);
    --stroke-1: var(--line);
    --stroke-2: var(--line);
    --stroke-3: var(--line-strong);
    --brand-teal: var(--redline);

    background: var(--bg);
    color: var(--ink);
    min-height: 100vh;
    font-family: ${sans};
    font-size: 16px;
    line-height: 1.75;
    overflow-x: clip;
    transition: background-color 0.35s ease, color 0.35s ease;

    *::selection { background: var(--redline); color: var(--bg); }

    a:focus-visible, summary:focus-visible {
        outline: 2px solid var(--redline);
        outline-offset: 3px;
        border-radius: 4px;
    }
`

// ── Layout wrappers ───────────────────────────────────────────────────────────

export const Wrap = styled.div`
    max-width: 860px;
    margin: 0 auto;
    padding: 0 28px;
`

export const Wide = styled.div`
    max-width: 1120px;
    margin: 0 auto;
    padding: 0 28px;
`

// ── Hero ──────────────────────────────────────────────────────────────────────
// Themed canvas (light spec sheet / graphite in dark): one component spec, redline
// measurements around it, and the semantic tokens that resolve them — shared
// by two brand themes.

export const Hero = styled.header`
    position: relative;
    min-height: 74vh;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 60px 0 64px;
    overflow: hidden;
`

export const HeroArt = styled.div`
    position: absolute;
    inset: 0;
    z-index: 0;
    background:
        radial-gradient(var(--hero-dot) 1px, transparent 1px) 0 0 / 22px 22px,
        radial-gradient(38% 52% at 70% 34%, var(--hero-glow), transparent 70%),
        linear-gradient(176deg, var(--hero-top) 0%, var(--hero-mid) 55%, var(--bg) 100%);
    transition: background 0.35s ease;

    &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(176deg, transparent 60%, var(--bg) 99%);
    }
`

export const Spec = styled.div`
    position: absolute;
    inset: 0;
    z-index: 1;
    opacity: 0.75;

    svg { width: 100%; height: 100%; }

    @media (max-width: ${theme.breakpoints.md}) {
        opacity: 0.35;
    }
`

export const HeroInner = styled(Wrap)`
    position: relative;
    z-index: 3;
    width: 100%;
`

/* Hero follows the theme on this page: light spec sheet / graphite canvas */
export const HeroEyebrow = styled.div`
    font-family: ${mono};
    font-size: 12px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--hero-eyebrow);
    margin-bottom: 22px;
`

export const HeroTitle = styled.h1`
    font-family: ${serif};
    font-size: clamp(40px, 6.8vw, 78px);
    line-height: 1.02;
    font-weight: 500;
    letter-spacing: -0.01em;
    color: var(--hero-title);
`

export const HeroTagline = styled.p`
    font-family: ${serif};
    font-style: italic;
    font-size: clamp(19px, 2.4vw, 26px);
    color: var(--hero-tagline);
    max-width: 44ch;
    margin-top: 26px;
    line-height: 1.4;
`

// ── Stat bar ──────────────────────────────────────────────────────────────────

export const Stats = styled.div`
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    border: 0.5px solid var(--line);
    border-radius: 14px;
    overflow: hidden;
    margin: 46px 0 0;
    background: var(--bg-soft);

    .cell { padding: 26px 22px; border-right: 0.5px solid var(--line); }
    .cell:last-child { border-right: none; }
    .num {
        font-family: ${serif};
        font-size: clamp(28px, 3.6vw, 40px);
        color: var(--ink);
        line-height: 1;
        margin-bottom: 8px;
        font-weight: 500;
    }
    .num.hl { color: var(--token); }
    .lab { font-size: 12px; color: var(--ink-mute); letter-spacing: 0.04em; line-height: 1.4; }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr 1fr;
        .cell:nth-child(2) { border-right: none; }
        .cell:nth-child(1), .cell:nth-child(2) { border-bottom: 0.5px solid var(--line); }
    }
`

// ── Meta strip ────────────────────────────────────────────────────────────────

export const MetaGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 24px;
    padding: 44px 0;
    border-bottom: 0.5px solid var(--line);

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr 1fr;
        gap: 22px;
    }
`

export const MetaK = styled.div`
    font-family: ${mono};
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-mute);
    margin-bottom: 8px;
`

export const MetaV = styled.div`
    font-size: 14px;
    color: var(--ink);
    line-height: 1.5;
`

// ── Section rhythm ────────────────────────────────────────────────────────────

export const Section = styled.section`
    padding: 86px 0;

    @media (max-width: ${theme.breakpoints.md}) {
        padding: 62px 0;
    }
`

export const Eyebrow = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-family: ${mono};
    font-size: 12px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--redline);
    margin-bottom: 26px;

    /* a redline dimension mark */
    &::before { content: "├─┤"; color: var(--token); font-size: 11px; letter-spacing: 0; }
`

export const H2 = styled.h2`
    font-family: ${serif};
    font-weight: 500;
    font-size: clamp(29px, 4.2vw, 44px);
    line-height: 1.12;
    letter-spacing: -0.01em;
    color: var(--ink);
    margin-bottom: 28px;
`

export const Para = styled.p`
    color: var(--ink-soft);
    margin-bottom: 20px;

    strong { color: var(--ink); font-weight: 500; }
`

export const Quote = styled.blockquote`
    font-family: ${serif};
    font-style: italic;
    font-size: clamp(22px, 3vw, 30px);
    line-height: 1.42;
    color: var(--ink);
    border-left: 2px solid var(--redline);
    padding: 4px 0 4px 28px;
    margin: 44px 0;
    max-width: 34ch;
`

// ── Evolution timeline ────────────────────────────────────────────────────────

export const Timeline = styled.ol`
    list-style: none;
    margin: 44px 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;

    li {
        position: relative;
        background: var(--card);
        border: 0.5px solid var(--line);
        border-radius: 14px;
        padding: 24px 22px 22px;
    }
    .n {
        font-family: ${mono};
        font-size: 11px;
        letter-spacing: 0.14em;
        color: var(--token);
        margin-bottom: 12px;
    }
    h4 {
        font-family: ${serif};
        font-size: 19px;
        font-weight: 500;
        color: var(--ink);
        margin-bottom: 8px;
        line-height: 1.25;
    }
    p { font-size: 14px; color: var(--ink-soft); margin: 0; line-height: 1.6; }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
    }
`

// ── Four-layer method flow ────────────────────────────────────────────────────

export const Flow = styled.ol`
    list-style: none;
    margin: 40px 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0;
    border: 0.5px solid var(--line);
    border-radius: 14px;
    overflow: hidden;

    li {
        padding: 24px 20px;
        border-right: 0.5px solid var(--line);
        background: var(--card);
        position: relative;
    }
    li:last-child { border-right: none; background: var(--token-tint); }
    .k {
        font-family: ${mono};
        font-size: 11px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--redline);
        margin-bottom: 10px;
    }
    li:last-child .k { color: var(--token); }
    h4 { font-family: ${serif}; font-size: 18px; font-weight: 500; color: var(--ink); margin-bottom: 8px; line-height: 1.25; }
    p { font-size: 13.5px; color: var(--ink-soft); margin: 0; line-height: 1.6; }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
        li { border-right: none; border-bottom: 0.5px solid var(--line); }
        li:last-child { border-bottom: none; }
    }
`

// ── Gap groups & cards ────────────────────────────────────────────────────────

export const GroupNote = styled.p`
    font-family: ${serif};
    font-style: italic;
    font-size: 17px;
    line-height: 1.55;
    color: var(--ink-soft);
    margin-bottom: 22px;
`

/* Breaks out of the 860px reading column to the 1120px wide grid, so the
   vertical gap list + card get full width and align with the layer tabs. */
export const Explorer = styled.div`
    margin-top: 40px;
    position: relative;
    left: 50%;
    width: min(1064px, calc(100vw - 56px));
    transform: translateX(-50%);
`

export const ExplorerBody = styled.div`
    display: grid;
    grid-template-columns: 220px 1fr;
    background: var(--card);
    border: 0.5px solid var(--line);
    border-radius: 14px;
    overflow: hidden;

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
    }
`

const tabFocus = `
    &:focus-visible {
        outline: 2px solid var(--redline);
        outline-offset: 3px;
    }
`

export const LayerTabs = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    border: 0.5px solid var(--line);
    border-radius: 14px;
    overflow: hidden;
    margin-bottom: 26px;

    button {
        appearance: none;
        background: var(--card);
        border: none;
        border-right: 0.5px solid var(--line);
        border-bottom: 2px solid transparent;
        padding: 18px 20px 16px;
        text-align: left;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 2px;
        color: var(--ink-soft);
        transition: background-color 0.2s, color 0.2s, border-color 0.2s;
        ${tabFocus}
    }
    button:last-child { border-right: none; }
    button:hover { color: var(--ink); background: var(--bg-soft); }
    button[aria-selected="true"] {
        color: var(--ink);
        background: var(--bg-soft);
        border-bottom-color: var(--redline);
    }
    .idx { font-family: ${mono}; font-size: 11px; letter-spacing: 0.14em; color: var(--ink-mute); }
    button[aria-selected="true"] .idx { color: var(--redline); }
    .t { font-family: ${serif}; font-size: 20px; font-weight: 500; line-height: 1.3; }
    .tag { font-family: ${mono}; font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-mute); }

    @media (max-width: ${theme.breakpoints.md}) {
        button { padding: 14px 12px 12px; }
        .t { font-size: 16px; }
        .tag { display: none; }
    }
`

/* The selected gap takes the panel's own color, so it flows into the content
   like a folder tab — no dividers, one continuous surface. */
export const GapTabs = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
    background: var(--bg-soft);
    padding: 20px 0 20px 16px;

    button {
        appearance: none;
        font-family: ${sans};
        font-size: 15px;
        text-align: left;
        color: var(--ink-soft);
        background: transparent;
        border: none;
        border-radius: 10px 0 0 10px;
        padding: 14px 20px;
        cursor: pointer;
        transition: background-color 0.2s, color 0.2s;
        ${tabFocus}
    }
    button:hover { color: var(--ink); }
    button[aria-selected="true"] {
        color: var(--ink);
        background: var(--card);
        font-weight: 500;
    }
    .num { font-family: ${mono}; font-size: 11px; margin-right: 10px; color: var(--ink-mute); }
    button[aria-selected="true"] .num { color: var(--redline); }

    @media (max-width: ${theme.breakpoints.md}) {
        flex-direction: row;
        flex-wrap: wrap;
        gap: 6px;
        padding: 12px 12px 0;

        button {
            font-size: 14px;
            border-radius: 10px 10px 0 0;
            padding: 9px 14px;
        }
    }
`

export const Gap = styled.article`
    padding: 30px 32px 26px;
    min-width: 0;
    margin-top: 0;
    animation: gapIn 0.28s ease;

    @keyframes gapIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: none; }
    }

    @media (max-width: ${theme.breakpoints.md}) {
        padding: 24px 20px 20px;
    }
`

export const GapTop = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 14px;

    h4 {
        font-family: ${serif};
        font-size: 22px;
        font-weight: 500;
        color: var(--ink);
    }
    .num { font-family: ${mono}; font-size: 12px; color: var(--redline); margin-right: 10px; }
`

export const Outcome = styled.span`
    font-family: ${mono};
    font-size: 11px;
    letter-spacing: 0.06em;
    color: var(--token);
    background: var(--token-tint);
    padding: 4px 10px;
    border-radius: 6px;
`

export const GapThink = styled.p`
    font-size: 15px;
    color: var(--ink-soft);
    margin-bottom: 20px;
`

export const GapCols = styled.div`
    display: grid;
    grid-template-columns: 0.8fr 1fr 1.2fr;
    gap: 22px;
    padding-top: 18px;
    border-top: 0.5px solid var(--line);

    .k {
        font-family: ${mono};
        font-size: 10.5px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--ink-mute);
        margin-bottom: 8px;
    }
    .k.gap { color: var(--redline); }
    .k.fix { color: var(--token); }
    ul, ol { margin: 0; padding-left: 18px; }
    li { font-size: 13.5px; color: var(--ink-soft); line-height: 1.55; margin-bottom: 6px; }
    li::marker { color: var(--ink-mute); }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
        gap: 18px;
    }
`

export const Criteria = styled.details`
    margin-top: 18px;
    border-top: 0.5px dashed var(--line-strong);
    padding-top: 14px;

    summary {
        cursor: pointer;
        font-family: ${mono};
        font-size: 12px;
        letter-spacing: 0.06em;
        color: var(--ink-soft);
        list-style: none;
        display: inline-flex;
        align-items: center;
        gap: 8px;
    }
    summary::-webkit-details-marker { display: none; }
    summary::before {
        content: "+";
        color: var(--redline);
        font-size: 14px;
        width: 10px;
        transition: transform 0.2s;
    }
    &[open] summary::before { content: "–"; }
    summary:hover { color: var(--ink); }

    ul { margin: 14px 0 0; padding-left: 18px; }
    li { font-size: 13.5px; color: var(--ink-soft); line-height: 1.55; margin-bottom: 6px; }
    li::marker { color: var(--redline); content: "?  "; font-family: ${mono}; }
`

// ── Workflow chips ────────────────────────────────────────────────────────────

export const Chips = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 8px 0 0;
`

export const Chip = styled.span`
    font-family: ${mono};
    font-size: 12px;
    color: var(--ink-soft);
    border: 0.5px solid var(--line-strong);
    padding: 5px 13px;
    border-radius: 6px;
`

// ── AI era: acceleration vs governance ────────────────────────────────────────

export const Duo = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin: 40px 0;

    .side {
        background: var(--card);
        border: 0.5px solid var(--line);
        border-radius: 14px;
        padding: 26px 24px;
        border-top: 2px solid var(--redline);
    }
    .side.gov { border-top-color: var(--token); }
    .kind { font-family: ${mono}; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 8px; font-weight: 500; color: var(--redline); }
    .side.gov .kind { color: var(--token); }
    h4 { font-family: ${serif}; font-size: 20px; font-weight: 500; color: var(--ink); margin-bottom: 14px; }
    ul { margin: 0; padding-left: 18px; }
    li { font-size: 14px; color: var(--ink-soft); line-height: 1.55; margin-bottom: 6px; }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
    }
`

export const Steps = styled.ol`
    list-style: none;
    margin: 28px 0 0;
    padding: 0;
    counter-reset: step;

    li {
        counter-increment: step;
        display: grid;
        grid-template-columns: 44px 1fr;
        gap: 6px 14px;
        padding: 18px 0;
        border-top: 0.5px solid var(--line);
    }
    li:last-child { border-bottom: 0.5px solid var(--line); }
    li::before {
        content: counter(step, decimal-leading-zero);
        font-family: ${mono};
        font-size: 12px;
        color: var(--token);
        padding-top: 3px;
        grid-row: span 2;
    }
    h4 { font-size: 15px; font-weight: 500; color: var(--ink); margin: 0; }
    p { font-size: 14px; color: var(--ink-soft); margin: 0; line-height: 1.6; }
`

// ── Role / reflection panels ──────────────────────────────────────────────────

export const Panel = styled.div`
    background: linear-gradient(160deg, var(--panel-tint), var(--bg-soft));
    border: 0.5px solid var(--line);
    border-radius: 16px;
    padding: 46px 40px;
    margin: 44px 0;

    @media (max-width: ${theme.breakpoints.md}) {
        padding: 34px 24px;
    }
`

export const PanelBig = styled.div`
    font-family: ${serif};
    font-size: clamp(25px, 3.4vw, 38px);
    color: var(--ink);
    line-height: 1.16;
    margin-bottom: 18px;
    font-weight: 500;
`

export const PanelList = styled.ul`
    margin: 8px 0 0;
    padding-left: 18px;

    li { color: var(--ink-soft); margin-bottom: 8px; }
    li::marker { color: var(--redline); }
    strong { color: var(--ink); font-weight: 500; }
`

// ── CTA & footer ──────────────────────────────────────────────────────────────

export const Cta = styled.div`
    text-align: center;
    padding: 96px 0;
    border-top: 0.5px solid var(--line);

    h2 { margin-bottom: 34px; }
`

export const Btns = styled.div`
    display: inline-flex;
    gap: 14px;
    flex-wrap: wrap;
    justify-content: center;
`

export const Btn = styled.a<{ $ghost?: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 9px;
    padding: 14px 28px;
    border-radius: 12px;
    text-decoration: none;
    font-size: 15px;
    transition: all 0.25s;

    ${p => p.$ghost ? `
        border: 0.5px solid var(--line-strong);
        color: var(--ink);
        &:hover { border-color: var(--ink); background: var(--bg-soft); }
    ` : `
        background: var(--redline);
        color: var(--bg);
        &:hover { background: var(--btn-hover); }
    `}
`

export const Footer = styled.footer`
    border-top: 0.5px solid var(--line);
    padding: 40px 0;
    font-size: 13px;
    color: var(--ink-mute);
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;

    a { color: var(--ink-soft); text-decoration: none; }
    a:hover { color: var(--ink); }
`
