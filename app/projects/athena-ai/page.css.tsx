import { styled } from "styled-components";
import { theme } from '../../theme';

const serif = `var(--font-fraunces), "Songti SC", "Noto Serif TC", Georgia, serif`;
const sans = `var(--font-inter), "PingFang TC", system-ui, sans-serif`;
const mono = `var(--font-jetbrains-mono), ui-monospace, monospace`;

// ── Page root ─────────────────────────────────────────────────────────────────
// Two-panel palette scoped to this page, following the site theme toggle:
// cool paper in light mode, a midnight console in dark mode. The duo carries
// meaning: azure = the decision (Athena's own brand blue); strawberry = its
// cost, or a gap still open. Site tokens are remapped so Navigation and any
// shared chrome inherit the page palette.

export const PageRoot = styled.div`
    /* light — cool paper */
    --azure: #2f5fd6;
    --berry: #c2365a;
    --ink: #1c2130;
    --ink-soft: #4e5568;
    --ink-mute: #6a7184;
    --line: rgba(28, 33, 48, 0.12);
    --line-strong: rgba(28, 33, 48, 0.26);
    --bg: #f5f7fb;
    --bg-soft: #eaeef6;
    --page-card: #fcfdff;
    --code-bg: #eef1f8;
    --azure-tint: #dfe7fb;
    --berry-tint: #f8e0e6;
    --panel-tint: #e3e9fa;
    --btn-hover: #2149ad;

    /* hero — light console */
    --hero-top: #e7ecf7;
    --hero-mid: #edf1f8;
    --hero-dot: rgba(28, 33, 48, 0.07);
    --hero-glow: rgba(47, 95, 214, 0.08);
    --hero-eyebrow: #2f5fd6;
    --hero-title: #1c2130;
    --hero-tagline: #4e5568;
    --hs-frame: #fcfdff;
    --hs-stroke: #c9cfdc;
    --hs-ink: #3a4152;
    --hs-mute: #b3b9c7;
    --hs-azure: #2f5fd6;
    --hs-berry: #c2365a;
    --hs-azure-bg: #dfe7fb;

    html.dark & {
        /* dark — midnight console */
        --azure: #6f9bff;
        --berry: #ff6f91;
        --ink: #eceff6;
        --ink-soft: #a5acbd;
        --ink-mute: #6d7487;
        --line: rgba(255, 255, 255, 0.09);
        --line-strong: rgba(255, 255, 255, 0.18);
        --bg: #0f121a;
        --bg-soft: #151925;
        --page-card: #1a1f2c;
        --code-bg: #131722;
        --azure-tint: #1a2544;
        --berry-tint: #33161f;
        --panel-tint: #182039;
        --btn-hover: #a3c0ff;

        --hero-top: #161b29;
        --hero-mid: #121621;
        --hero-dot: rgba(255, 255, 255, 0.05);
        --hero-glow: rgba(111, 155, 255, 0.13);
        --hero-eyebrow: #6f9bff;
        --hero-title: #eef1f7;
        --hero-tagline: #b9bfcd;
        --hs-frame: #1a1f2c;
        --hs-stroke: #343c50;
        --hs-ink: #e6e9f1;
        --hs-mute: #5b6378;
        --hs-azure: #6f9bff;
        --hs-berry: #ff6f91;
        --hs-azure-bg: #1a2544;
    }

    --background: var(--bg);
    --foreground: var(--ink);
    --card: var(--page-card);
    --muted-foreground: var(--ink-soft);
    --border: var(--line);
    --stroke-1: var(--line);
    --stroke-2: var(--line);
    --stroke-3: var(--line-strong);
    --brand-teal: var(--azure);

    background: var(--bg);
    color: var(--ink);
    min-height: 100vh;
    font-family: ${sans};
    font-size: 16px;
    line-height: 1.75;
    overflow-x: clip;
    transition: background-color 0.35s ease, color 0.35s ease;

    *::selection { background: var(--azure); color: var(--bg); }

    a:focus-visible, button:focus-visible {
        outline: 2px solid var(--azure);
        outline-offset: 3px;
        border-radius: 4px;
    }

    code {
        font-family: ${mono};
        font-size: 0.86em;
        color: var(--ink);
        background: var(--code-bg);
        padding: 1px 6px;
        border-radius: 5px;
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
// Themed canvas (light console / midnight in dark): the two-panel chat — a
// response mid-stream on the left, its display on the right — each wrapped in
// its own error boundary.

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

export const Console = styled.div`
    position: absolute;
    inset: 0;
    z-index: 1;
    opacity: 0.85;

    svg { width: 100%; height: 100%; }

    .cursor { animation: blink 1.1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0; } }

    @media (max-width: ${theme.breakpoints.md}) {
        opacity: 0.3;
    }
`

export const HeroInner = styled(Wrap)`
    position: relative;
    z-index: 3;
    width: 100%;
`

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
    .num.hl { color: var(--azure); }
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
    color: var(--azure);
    margin-bottom: 26px;

    /* a streaming cursor */
    &::before { content: "▍"; color: var(--berry); font-size: 12px; }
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

export const H3 = styled.h3`
    font-family: ${serif};
    font-weight: 500;
    font-size: clamp(21px, 2.6vw, 26px);
    color: var(--ink);
    margin: 48px 0 16px;
`

export const Para = styled.p`
    color: var(--ink-soft);
    margin-bottom: 20px;

    strong { color: var(--ink); font-weight: 500; }
`

export const Callout = styled.div`
    background: var(--azure-tint);
    border-radius: 12px;
    padding: 20px 24px;
    margin: 26px 0;
    color: var(--ink);
    font-size: 15px;

    .k {
        display: block;
        font-family: ${mono};
        font-size: 11px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--azure);
        margin-bottom: 6px;
    }
`

// ── Architecture: two panels ──────────────────────────────────────────────────

export const Arch = styled.div`
    border: 0.5px solid var(--line);
    border-radius: 14px;
    overflow: hidden;
    background: var(--card);
    margin-top: 32px;

    .bar {
        font-family: ${mono};
        font-size: 12px;
        color: var(--ink-mute);
        background: var(--bg-soft);
        padding: 10px 18px;
        border-bottom: 0.5px solid var(--line);
    }
    .panels { display: grid; grid-template-columns: 1fr 1fr; }
    .panel { padding: 22px 24px 20px; }
    .panel + .panel { border-left: 0.5px solid var(--line); }
    .head { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; font-weight: 500; color: var(--ink); font-size: 15px; }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--azure); }
    .panel.display .dot { background: var(--ink-mute); }
    .row { font-size: 14px; color: var(--ink-soft); line-height: 1.85; display: flex; gap: 6px; }
    .row.root { color: var(--ink); font-weight: 500; }
    .row .pre { font-family: ${mono}; color: var(--ink-mute); }
    .boundary {
        margin-top: 14px;
        font-family: ${mono};
        font-size: 11.5px;
        color: var(--berry);
        border: 1px dashed var(--berry);
        border-radius: 6px;
        padding: 4px 10px;
        display: inline-block;
    }

    @media (max-width: ${theme.breakpoints.md}) {
        .panels { grid-template-columns: 1fr; }
        .panel + .panel { border-left: none; border-top: 0.5px solid var(--line); }
    }
`

// ── Streaming steps ───────────────────────────────────────────────────────────

export const Flow = styled.ol`
    list-style: none;
    margin: 32px 0 0;
    padding: 0;

    li { display: grid; grid-template-columns: 36px 1fr; gap: 18px; }
    .rail { display: flex; flex-direction: column; align-items: center; }
    .n {
        width: 34px; height: 34px;
        border-radius: 50%;
        display: grid; place-items: center;
        font-family: ${mono};
        font-size: 13px;
        color: var(--azure);
        background: var(--azure-tint);
        border: 1px solid var(--azure);
        flex-shrink: 0;
    }
    .line { width: 1px; flex: 1; background: var(--line-strong); margin: 6px 0; }
    li:last-child .line { display: none; }
    .body { padding-bottom: 34px; min-width: 0; }
    h4 { font-size: 16px; font-weight: 500; color: var(--ink); margin: 5px 0 6px; }
    p { font-size: 15px; color: var(--ink-soft); margin: 0 0 12px; }
`

export const Code = styled.pre`
    font-family: ${mono};
    font-size: 12.5px;
    line-height: 1.7;
    color: var(--ink-soft);
    background: var(--code-bg);
    border: 0.5px solid var(--line);
    border-radius: 10px;
    padding: 14px 16px;
    white-space: pre-wrap;
    word-break: break-word;
    margin: 0;
`

// ── API redesign: before / after ──────────────────────────────────────────────

export const Caption = styled.div`
    font-family: ${mono};
    font-size: 12px;
    letter-spacing: 0.06em;
    color: var(--ink-mute);
    margin-top: 32px;
`

// ── Trade-off triad (why / cost / mitigation) ─────────────────────────────────

export const Triad = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    margin-top: 18px;

    .t {
        background: var(--card);
        border: 0.5px solid var(--line);
        border-radius: 12px;
        padding: 20px 20px 18px;
        border-top: 2px solid var(--azure);
    }
    .t.cost { border-top-color: var(--berry); }
    .t.fix { border-top-color: var(--ink-mute); }
    .k { font-family: ${mono}; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--azure); margin-bottom: 8px; }
    .t.cost .k { color: var(--berry); }
    .t.fix .k { color: var(--ink-mute); }
    p { font-size: 14px; color: var(--ink-soft); line-height: 1.6; margin: 0; }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
    }
`

// ── Code-splitting strategies ─────────────────────────────────────────────────

export const Strategies = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    margin-top: 28px;

    .s {
        background: var(--card);
        border: 0.5px solid var(--line);
        border-radius: 14px;
        padding: 22px 20px 20px;
    }
    .badge {
        display: inline-block;
        font-family: ${mono};
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 3px 10px;
        border-radius: 999px;
        margin-bottom: 12px;
        color: var(--ink-soft);
        border: 0.5px solid var(--line-strong);
    }
    .s.current .badge { color: var(--azure); background: var(--azure-tint); border-color: transparent; }
    h4 { font-size: 15px; font-weight: 500; color: var(--ink); margin-bottom: 6px; }
    p { font-size: 14px; color: var(--ink-soft); line-height: 1.6; margin: 0; }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
    }
`

// ── Trade-off tabs ────────────────────────────────────────────────────────────

export const TabBar = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    border: 0.5px solid var(--line);
    border-radius: 14px;
    overflow: hidden;
    margin-top: 32px;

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
    }
    button:last-child { border-right: none; }
    button:hover { color: var(--ink); background: var(--bg-soft); }
    button[aria-selected="true"] {
        color: var(--ink);
        background: var(--bg-soft);
        border-bottom-color: var(--azure);
    }
    .idx { font-family: ${mono}; font-size: 11px; letter-spacing: 0.14em; color: var(--ink-mute); }
    button[aria-selected="true"] .idx { color: var(--azure); }
    .t { font-family: ${serif}; font-size: 19px; font-weight: 500; line-height: 1.3; }

    @media (max-width: ${theme.breakpoints.md}) {
        button { padding: 14px 12px 12px; }
        .t { font-size: 15px; }
    }
`

export const TabPanel = styled.div`
    padding-top: 26px;
    animation: tabIn 0.28s ease;

    @keyframes tabIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: none; }
    }
`

export const Versus = styled.div`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 15px;
    color: var(--ink-soft);

    .pick {
        font-family: ${mono};
        font-size: 12.5px;
        color: var(--azure);
        background: var(--azure-tint);
        padding: 4px 12px;
        border-radius: 8px;
    }
    .alt {
        font-family: ${mono};
        font-size: 12.5px;
        color: var(--ink-mute);
        border: 0.5px solid var(--line-strong);
        padding: 4px 12px;
        border-radius: 8px;
    }
    .vs { font-family: ${mono}; font-size: 11px; color: var(--ink-mute); }
`

// ── Scorecard ─────────────────────────────────────────────────────────────────

export const Score = styled.div`
    border: 0.5px solid var(--line);
    border-radius: 14px;
    overflow: hidden;
    margin-top: 32px;
    background: var(--card);

    .r {
        display: grid;
        grid-template-columns: 1.6fr 0.8fr 2fr;
        gap: 16px;
        align-items: center;
        padding: 14px 20px;
        border-top: 0.5px solid var(--line);
        font-size: 14px;
    }
    .r.h {
        border-top: none;
        background: var(--bg-soft);
        font-family: ${mono};
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--ink-mute);
        padding: 11px 20px;
    }
    .d { color: var(--ink); }
    .why { color: var(--ink-soft); }
    .v {
        justify-self: start;
        font-family: ${mono};
        font-size: 11.5px;
        padding: 3px 10px;
        border-radius: 999px;
    }
    .v.correct { color: var(--azure); background: var(--azure-tint); }
    .v.acceptable { color: var(--ink-soft); background: var(--bg-soft); }
    .v.monitor { color: var(--berry); border: 0.5px solid var(--berry); }
    .v.gap { color: var(--bg); background: var(--berry); }

    @media (max-width: ${theme.breakpoints.md}) {
        .r { grid-template-columns: 1fr auto; gap: 6px 12px; }
        .r .why { grid-column: 1 / -1; }
        .r.h { display: none; }
    }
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

    li { color: var(--ink-soft); margin-bottom: 10px; }
    li::marker { color: var(--berry); }
    strong { color: var(--ink); font-weight: 500; }
`

// ── Chips ─────────────────────────────────────────────────────────────────────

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
        background: var(--azure);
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

// ══ Lens system ═══════════════════════════════════════════════════════════════

/* Breaks out of the reading column to the wide grid. */
export const Breakout = styled.div`
    position: relative;
    left: 50%;
    width: min(1064px, calc(100vw - 56px));
    transform: translateX(-50%);
`

export const LensBar = styled.div`
    position: sticky;
    top: 60px;
    z-index: 20;
    width: min(1064px, calc(100vw - 56px));
    margin-left: calc(50% - min(532px, 50vw - 28px));
    padding: 12px 0;
    margin-top: 24px;
    background: color-mix(in srgb, var(--bg) 88%, transparent);
    backdrop-filter: blur(10px);

    .tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        border: 0.5px solid var(--line);
        border-radius: 14px;
        overflow: hidden;
        background: var(--card);
    }
    button {
        appearance: none;
        background: transparent;
        border: none;
        border-right: 0.5px solid var(--line);
        border-bottom: 2px solid transparent;
        padding: 14px 20px 12px;
        text-align: left;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 1px;
        color: var(--ink-soft);
        transition: background-color 0.2s, color 0.2s, border-color 0.2s;
    }
    button:last-child { border-right: none; }
    button:hover { color: var(--ink); background: var(--bg-soft); }
    button[aria-selected="true"] {
        color: var(--ink);
        background: var(--bg-soft);
        border-bottom-color: var(--azure);
    }
    .idx { font-family: ${mono}; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-mute); }
    button[aria-selected="true"] .idx { color: var(--azure); }
    .t { font-family: ${serif}; font-size: 20px; font-weight: 500; line-height: 1.3; }
    .q { font-size: 12.5px; color: var(--ink-mute); }

    @media (max-width: ${theme.breakpoints.md}) {
        button { padding: 10px 10px 9px; }
        .t { font-size: 15px; }
        .q { display: none; }
    }
`

export const LensIntro = styled.div`
    padding: 56px 0 8px;

    .lede {
        font-family: ${serif};
        font-style: italic;
        font-size: clamp(22px, 3vw, 30px);
        line-height: 1.35;
        color: var(--ink);
    }
    .sub { color: var(--ink-soft); margin-top: 14px; }
`

export const Lens = styled.div`
    animation: lensIn 0.3s ease;

    @keyframes lensIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: none; }
    }
`

/* Generic card grid — tone sets the top rule: azure (decision), berry (cost / risk), mute */
export const Cards = styled.div<{ $cols?: number }>`
    display: grid;
    grid-template-columns: repeat(${p => p.$cols ?? 3}, 1fr);
    gap: 14px;
    margin-top: 26px;

    .c {
        background: var(--card);
        border: 0.5px solid var(--line);
        border-radius: 14px;
        padding: 22px 20px 20px;
        border-top: 2px solid var(--line-strong);
        min-width: 0;
    }
    .c.azure { border-top-color: var(--azure); }
    .c.berry { border-top-color: var(--berry); }
    .c.picked { border: 1px solid var(--azure); background: var(--azure-tint); }
    .k {
        font-family: ${mono};
        font-size: 11px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--ink-mute);
        margin-bottom: 8px;
    }
    .c.azure .k, .c.picked .k { color: var(--azure); }
    .c.berry .k { color: var(--berry); }
    h4 { font-family: ${serif}; font-size: 19px; font-weight: 500; color: var(--ink); margin-bottom: 8px; line-height: 1.3; }
    p { font-size: 14px; color: var(--ink-soft); line-height: 1.6; margin: 0 0 8px; }
    p:last-child { margin-bottom: 0; }
    .eg { font-style: italic; color: var(--ink-mute); }
    ul { margin: 8px 0 0; padding-left: 16px; }
    li { font-size: 13.5px; color: var(--ink-soft); line-height: 1.55; margin-bottom: 4px; }
    .big { font-family: ${serif}; font-size: 34px; line-height: 1; color: var(--ink); margin-bottom: 8px; }
    .c.azure .big { color: var(--azure); }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
    }
`

export const Figure = styled.figure`
    margin: 28px 0 0;

    .frame {
        border: 0.5px solid var(--line);
        border-radius: 14px;
        overflow: hidden;
        background: #fff;
    }
    img { display: block; width: 100%; height: auto; }
    figcaption {
        font-family: ${mono};
        font-size: 11.5px;
        letter-spacing: 0.04em;
        color: var(--ink-mute);
        margin-top: 10px;
    }
`

export const FigRow = styled.div<{ $cols?: number }>`
    display: grid;
    grid-template-columns: repeat(${p => p.$cols ?? 2}, 1fr);
    gap: 16px;
    align-items: start;

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
    }
`

export const Split = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
    align-items: center;

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
        gap: 12px;
    }
`

export const Quote = styled.blockquote`
    font-family: ${serif};
    font-style: italic;
    font-size: clamp(21px, 2.8vw, 28px);
    line-height: 1.4;
    color: var(--ink);
    border-left: 2px solid var(--azure);
    padding: 4px 0 4px 26px;
    margin: 36px 0;
`

export const Takeaway = styled.p`
    font-family: ${mono};
    font-size: 13px;
    color: var(--ink-soft);
    margin: 26px 0 0;
    padding-left: 18px;
    position: relative;

    &::before { content: "→"; position: absolute; left: 0; color: var(--azure); }
    strong { color: var(--ink); font-weight: 500; }
`

export const Table = styled.div`
    overflow-x: auto;
    border: 0.5px solid var(--line);
    border-radius: 14px;
    background: var(--card);
    margin-top: 26px;

    table { border-collapse: collapse; width: 100%; min-width: 760px; font-size: 13px; }
    th, td { text-align: left; vertical-align: top; padding: 12px 14px; border-top: 0.5px solid var(--line); }
    thead th {
        border-top: none;
        background: var(--bg-soft);
        font-family: ${mono};
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--ink-mute);
        font-weight: 400;
    }
    tbody th { font-weight: 500; color: var(--ink); white-space: nowrap; }
    td { color: var(--ink-soft); line-height: 1.5; }
    .ours { color: var(--ink); background: var(--azure-tint); }
    thead .ours { color: var(--azure); }
`

export const Ladder = styled.ol`
    list-style: none;
    padding: 0;
    margin: 26px auto 0;
    max-width: 640px;
    display: flex;
    flex-direction: column-reverse;
    gap: 22px;

    li {
        position: relative;
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 14px 20px;
        background: var(--bg-soft);
        border-left: 2px solid var(--azure);
        border-radius: 4px;
        font-weight: 500;
        color: var(--ink);
    }
    li + li::after {
        content: "↑";
        position: absolute;
        left: 50%;
        bottom: -21px;
        color: var(--ink-mute);
        font-size: 13px;
    }
    li.north { background: var(--azure-tint); border: 1px solid var(--azure); color: var(--azure); }
    li.work { background: var(--card); border: 1px solid var(--azure); }
    .n { font-family: ${mono}; font-size: 11px; color: var(--azure); }
    .tag { margin-left: auto; font-family: ${mono}; font-size: 11px; letter-spacing: 0.12em; color: var(--ink-mute); font-weight: 400; }
`

export const Machine = styled.div`
    margin-top: 26px;
    border: 0.5px solid var(--line);
    border-radius: 14px;
    background: var(--card);
    padding: 26px 24px;
    font-family: ${mono};
    font-size: 12.5px;

    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .s {
        padding: 6px 12px;
        border-radius: 8px;
        border: 1px solid var(--azure);
        color: var(--azure);
        background: var(--azure-tint);
        letter-spacing: 0.06em;
    }
    .s.user { border-color: var(--line-strong); color: var(--ink-soft); background: transparent; }
    .arr { color: var(--ink-mute); }
    .branches { margin-top: 18px; color: var(--ink-soft); display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .b { color: var(--berry); border: 1px dashed var(--berry); border-radius: 8px; padding: 4px 10px; }
    .note { margin-top: 16px; font-family: ${sans}; font-size: 13.5px; color: var(--ink-mute); }
`

export const Layers = styled.ol`
    list-style: none;
    padding: 0;
    margin: 26px 0 0;
    display: flex;
    flex-direction: column;
    gap: 8px;

    li {
        display: grid;
        grid-template-columns: 48px 1fr auto;
        align-items: center;
        gap: 14px;
        background: var(--card);
        border: 0.5px solid var(--line);
        border-radius: 12px;
        padding: 14px 18px;
    }
    li.ux { border: 1px solid var(--azure); background: var(--azure-tint); }
    .l { font-family: ${mono}; font-size: 13px; color: var(--azure); }
    h5 { font-size: 15px; font-weight: 500; color: var(--ink); margin: 0; }
    p { font-size: 13.5px; color: var(--ink-soft); margin: 0; }
    .here { font-family: ${mono}; font-size: 11px; color: var(--azure); letter-spacing: 0.08em; }
`

export const Status = styled.span<{ $s: "shipped" | "partial" | "future" }>`
    font-family: ${mono};
    font-size: 10.5px;
    letter-spacing: 0.1em;
    padding: 3px 9px;
    border-radius: 999px;
    white-space: nowrap;
    ${p => p.$s === "shipped" ? `color: var(--azure); background: var(--azure-tint);`
        : p.$s === "partial" ? `color: var(--ink-soft); background: var(--bg-soft); border: 0.5px solid var(--line-strong);`
        : `color: var(--berry); border: 0.5px dashed var(--berry);`}
`

export const Axes = styled.ol`
    list-style: none;
    padding: 0;
    margin: 26px 0 0;
    border: 0.5px solid var(--line);
    border-radius: 14px;
    background: var(--card);
    overflow: hidden;

    li {
        display: grid;
        grid-template-columns: 34px 1fr auto;
        gap: 4px 14px;
        padding: 14px 20px;
        border-top: 0.5px solid var(--line);
        align-items: start;
    }
    li:first-child { border-top: none; }
    .n { font-family: ${mono}; font-size: 12px; color: var(--ink-mute); padding-top: 2px; }
    h5 { font-size: 14.5px; font-weight: 500; color: var(--ink); margin: 0 0 2px; }
    p { font-size: 13.5px; color: var(--ink-soft); margin: 0; line-height: 1.55; }
`

export const Loop = styled.div`
    display: grid;
    grid-template-columns: 1fr auto 1fr auto 1fr;
    align-items: stretch;
    gap: 10px;
    margin-top: 26px;

    .node {
        background: var(--card);
        border: 0.5px solid var(--line);
        border-top: 2px solid var(--line-strong);
        border-radius: 12px;
        padding: 18px;
    }
    .node.agentic { border: 1px solid var(--azure); border-top-width: 2px; }
    .k { font-family: ${mono}; font-size: 11px; letter-spacing: 0.12em; color: var(--azure); margin-bottom: 6px; }
    h5 { font-family: ${serif}; font-size: 19px; font-weight: 500; color: var(--ink); margin-bottom: 4px; }
    p { font-family: ${mono}; font-size: 12px; color: var(--ink-soft); margin: 0; }
    .arr { align-self: center; color: var(--ink-mute); font-size: 18px; }

    @media (max-width: ${theme.breakpoints.md}) {
        grid-template-columns: 1fr;
        .arr { transform: rotate(90deg); justify-self: center; }
    }
`

export const Wire = styled.div<{ $kind: "inline" | "popup" | "two" }>`
    height: 150px;
    border-radius: 10px;
    background: var(--bg-soft);
    padding: 14px;
    margin-bottom: 14px;
    display: grid;
    gap: 8px;
    ${p => p.$kind === "two" ? `grid-template-columns: 0.8fr 1.2fr;` : `grid-template-rows: auto 1fr;`}

    .ln { height: 8px; border-radius: 4px; background: var(--line-strong); }
    .card { border: 1px solid var(--ink-mute); border-radius: 6px; background: var(--card); padding: 8px; display: flex; flex-direction: column; gap: 5px; }
    .card .hl { height: 7px; width: 60%; border-radius: 3px; background: var(--azure); }
    .pop { border-radius: 6px; background: var(--card); box-shadow: 0 6px 18px rgba(0,0,0,0.14); margin: 4px 18px; padding: 8px; display: flex; flex-direction: column; gap: 5px; }
    .col { background: var(--card); border-radius: 6px; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
    .bars { flex: 1; display: flex; align-items: flex-end; gap: 4px; }
    .bars span { flex: 1; background: var(--azure); border-radius: 2px; opacity: 0.8; }
`
