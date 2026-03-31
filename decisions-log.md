# decisions-log.md — StructMind
> Running log of product, design, and technical decisions.
> Never re-question items marked LOCKED.
> Last updated: March 2026

---

## HOW TO USE THIS FILE
- LOCKED = final, don't revisit
- DECIDED = current direction, can revisit if strong reason
- OPEN = still being figured out

---

## PRODUCT DECISIONS

| # | Decision | Status | Notes |
|---|----------|--------|-------|
| P1 | No social features in v1 | LOCKED | No feeds, sharing, followers, public profiles |
| P2 | Build like a product from day one | LOCKED | Personal use first — always think shippable |
| P3 | Primary: personal use. Secondary: sell to others | LOCKED | Not a Seva internal tool |
| P4 | Flows are modular — users toggle on/off | LOCKED | Built for future monetization |
| P5 | Brain Dump is the core feature | LOCKED | Don't over-build Flows at expense of Brain Dump |
| P6 | Top 3 priority Flows for v1 | DECIDED | Health, Nutrition, Reading — get these perfect first |
| P7 | Brain Dump used both end-of-day and throughout day | DECIDED | UI supports both quick entries and full recaps |
| P8 | Home dashboard shows Today's Summary | DECIDED | Not trends, not quick actions — today first |
| P9 | No advanced AI insights in v1 | LOCKED | Weekly summaries, pattern detection — Phase 2+ |

---

## DESIGN DECISIONS

| # | Decision | Status | Notes |
|---|----------|--------|-------|
| D1 | Dark mode only — no light mode ever | LOCKED | Non-negotiable |
| D2 | Coffee brown color base #1A1208 | LOCKED | Warm, not cold. Never revert to near-black. |
| D3 | Background: gradient + fine 22px notebook grid + dynamic doodle layer | LOCKED | Grid at 3–4% opacity. GoodNotes aesthetic. |
| D4 | Data visualizations: rich and detailed | LOCKED | Show everything. Monty Hayton dark charting aesthetic. |
| D5 | Charts: solid fills 80% opacity, no bar gradients | LOCKED | Chart color array in order |
| D6 | No pill buttons on desktop | LOCKED | Filled coral primary, ghost secondary |
| D7 | Skeleton loaders only — never spinners | LOCKED | |
| D8 | Empty states: SVG icon + one line — never blank | LOCKED | |
| D9 | No emoji anywhere — ever | LOCKED | SVG icons only. Flat, 2-path stroke-based, 1.5px stroke. |
| D10 | Mobile first — 375px minimum | LOCKED | Test every component at 375px |
| D11 | Typography: Cormorant Garamond + DM Sans + DM Mono + Caveat | LOCKED | Inter banned. Never use Inter. |
| D12 | Card surfaces: linen/fabric texture | LOCKED | SVG feTurbulence, 6–8% opacity. Refined, premium. |
| D13 | Depth: real directional shadows per elevation tier | LOCKED | Cards visibly lift off background. Not decorative. |
| D14 | Interactions: tactile — scale + glow + spring | LOCKED | scale(1.03) hover, scale(0.97) press, spring cubic-bezier |
| D15 | Layout: dense, GoodNotes-inspired, no wasted space | LOCKED | 3–4 column grids desktop, 12px card padding, 8px gaps |
| D16 | Dynamic doodle background | DECIDED | Global + more intense on Flow pages. See doodle spec in CLAUDE.md. |
| D17 | Design inspo: Apple Health, Robinhood, Linear, Apple Journal, GoodNotes | LOCKED | Paperpillar + Monty Hayton for charts/mobile |

---

## TECHNICAL DECISIONS

| # | Decision | Status | Notes |
|---|----------|--------|-------|
| T1 | Supabase — not switching | LOCKED | PostgreSQL + Auth + storage |
| T2 | Vercel — not switching | LOCKED | Already set up |
| T3 | Next.js 14 App Router — not Pages Router | LOCKED | |
| T4 | Claude model: claude-sonnet-4-20250514 | LOCKED | Never use older models |
| T5 | Brain dump parser returns JSON only — no prose | LOCKED | Prompt in /lib/prompts/brainDumpParser.ts |
| T6 | One table per Flow in Supabase | DECIDED | See schema in CLAUDE.md Section 8 |
| T7 | Never drop columns or delete data without asking | LOCKED | |
| T8 | Commit to git after every working feature | LOCKED | |
| T9 | Each Flow route: /flow/[name] | LOCKED | |
| T10 | DoodleBackground.tsx in /components/ui/ | DECIDED | Accepts activeFlows[], SVG art, fixed behind content |

---

## OPEN DECISIONS

| # | Question | Context |
|---|----------|---------|
| O1 | Brain Dump confirmation screen exact design | Design before Phase 3 |
| O2 | Streak calculation — calendar days or rolling 24hrs? | Affects Health + Nutrition logic |
| O3 | People Flow — auto-log from Brain Dump only, or manual add too? | Affects Phase 7 scope |
| O4 | Money Flow — manual only or bank sync eventually? | v1 = manual |
| O5 | PWA icon + splash screen design | Phase 10 |
| O6 | Pricing model when selling to others | Post-v1 |
| O7 | Branding + logo | Future session — separate MD file |

---

## CHANGE LOG

| Date | Decision # | Change | Reason |
|------|-----------|--------|--------|
| March 2026 | D2 | Background from near-black #0D0D0F to coffee brown #1A1208 | Warmer, more premium feel |
| March 2026 | D3 | Grid changed from large cells to fine 22px GoodNotes-style | Slok found large grid too prominent |
| March 2026 | D9 | No emoji rule added — SVG icons only | Slok prefers clean flat symbols over emoji |
| March 2026 | D11 | Typography changed from Inter to Cormorant Garamond + DM Sans | Inter reads as stretched and generic |
| March 2026 | D12 | Linen texture added to cards | Cards felt too flat without texture |
| March 2026 | D13 | Real depth shadow system added | Shadows weren't reading — needed proper elevation system |
| March 2026 | D14 | Tactile interaction system added | UI felt flat and unresponsive |
| March 2026 | D15 | Density-first layout philosophy added | Too much empty space on Safari/desktop |
| March 2026 | D16 | Dynamic doodle system specced | Background art should reflect user's actual logged life |
