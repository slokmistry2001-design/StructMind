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
| P2 | Build it like a product from day one | LOCKED | Even though personal use first — always think shippable |
| P3 | Primary end goal: personal use, secondary: sell to others | LOCKED | Not a Seva internal tool |
| P4 | Flows are modular — users can toggle on/off | LOCKED | Built for future monetization (tiered access) |
| P5 | Brain Dump is the core feature — everything else serves it | LOCKED | Don't over-build Flows at expense of Brain Dump quality |
| P6 | Top 3 priority Flows for v1 | DECIDED | Health, Nutrition, Reading — get these perfect first |
| P7 | Brain Dump used both end-of-day and throughout day | DECIDED | UI must support both quick entries and full recaps |
| P8 | Home dashboard shows Today's Summary | DECIDED | Not trends, not quick actions — today first |
| P9 | No advanced AI insights in v1 | LOCKED | Weekly summaries, pattern detection — Phase 2+ |

---

## DESIGN DECISIONS

| # | Decision | Status | Notes |
|---|----------|--------|-------|
| D1 | Dark mode only — no light mode ever | LOCKED | Non-negotiable |
| D2 | Coffee brown color base | LOCKED | #1A1208 — warm, not cold. Never revert to near-black. |
| D3 | Background: gradient + notebook grid + doodle layer | LOCKED | Subtle overlays only — never interfere with content |
| D4 | Data visualizations: rich and detailed | LOCKED | Show everything. Monty Hayton dark charting aesthetic. |
| D5 | Charts: solid fills at 80% opacity, no gradients on bars | LOCKED | Use chart color array in order |
| D6 | No pill buttons on desktop | LOCKED | Filled coral for primary, ghost for secondary |
| D7 | Skeleton loaders only — never spinners | LOCKED | |
| D8 | Empty states: always icon + one line — never blank | LOCKED | |
| D9 | Font: Inter only, max weight 600 | LOCKED | |
| D10 | Mobile first — 375px minimum width | LOCKED | Test every component at 375px |
| D11 | Design inspo: Apple Health, Robinhood, Linear, Apple Journal | DECIDED | Paperpillar + Monty Hayton for charts/mobile patterns |

---

## TECHNICAL DECISIONS

| # | Decision | Status | Notes |
|---|----------|--------|-------|
| T1 | Supabase — not switching databases | LOCKED | PostgreSQL + Auth + storage |
| T2 | Vercel — not switching hosts | LOCKED | Already set up |
| T3 | Next.js 14 App Router — not Pages Router | LOCKED | |
| T4 | Claude model: claude-sonnet-4-20250514 | LOCKED | Never use older models |
| T5 | Brain dump parser returns JSON only — no prose | LOCKED | Prompt lives in /lib/prompts/brainDumpParser.ts |
| T6 | One table per Flow in Supabase | DECIDED | See schema in CLAUDE.md Section 8 |
| T7 | Never drop columns or delete data without asking | LOCKED | Claude Code rule |
| T8 | Commit to git after every working feature | LOCKED | Claude Code rule |
| T9 | Each Flow has its own route: /flow/[name] | LOCKED | |

---

## OPEN DECISIONS
> Things not yet decided — resolve before building that phase

| # | Question | Context |
|---|----------|---------|
| O1 | What does the Brain Dump confirmation screen look like exactly? | Need to design before Phase 3 |
| O2 | How are streaks calculated — calendar days or rolling 24hrs? | Affects Health + Nutrition Flow logic |
| O3 | People Flow — auto-log from Brain Dump only, or manual add too? | Affects Phase 7 scope |
| O4 | Money Flow — manual entry only, or bank sync eventually? | v1 = manual. Post-v1 = TBD |
| O5 | PWA — add to home screen icon and splash screen design | Phase 10 |
| O6 | Pricing model when selling to others | Post-v1 |

---

## CHANGE LOG
> When a decision changes, log it here with date and reason.

| Date | Decision # | Change | Reason |
|------|-----------|--------|--------|
| March 2026 | D2 | Background changed from near-black #0D0D0F to coffee brown #1A1208 | Warmer, more premium feel. Aligns with brand personality. |
