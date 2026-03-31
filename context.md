# context.md — StructMind Session Memory
> Single overwrite file. Updated at end of every chat session with latest state.
> Keeps Claude token-efficient by condensing all prior session knowledge.
> Last updated: March 2026

---

## CURRENT BUILD STATE

**Phase:** 0 complete — planning, design system, schema, reference files done
**Next phase:** Phase 1 — Supabase setup + auth + basic routing
**Codebase status:** Not started. Accounts set up (GitHub ✓ Vercel ✓ Supabase ✓)
**Claude Code status:** Not yet initiated — waiting on Phase 1 task brief

---

## WHAT'S BEEN DECIDED THIS SESSION

1. Background updated from near-black to deep coffee brown (#1A1208) with gradient, notebook grid overlay (~5% opacity), and hand-drawn doodle layer (3–6% opacity)
2. Design references locked in: Apple Health, Robinhood, Linear, Apple Journal, Monty Hayton dark charting, Paperpillar mobile UI
3. Top priority Flows for v1: Health, Nutrition, Reading
4. Home dashboard: Today's Summary view
5. Brain Dump usage: both end-of-day and throughout the day
6. End goal: personal use first, then sell as product to others
7. Three project files created: references.md, decisions-log.md, context.md
8. Workflow established: this chat = architect/planning, Claude Code = building

---

## PROJECT FILES IN THIS CHAT
Upload all of these to the Claude.ai project so every session has them:

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Master source of truth — design system, schema, architecture, rules |
| `references.md` | Design inspo, technical docs, locked tokens |
| `decisions-log.md` | All product/design/tech decisions with status |
| `context.md` | This file — condensed session memory |

---

## WHAT CLAUDE SHOULD KNOW EVERY SESSION

**About Slok:**
- Clinical & Operations Manager, Seva Medcare (TX + OK pain clinics)
- Executive MHA, GWU (in progress)
- Building FWIU content brand in parallel
- Direct communicator — no fluff, no over-explaining
- Cares deeply about design quality — premium or nothing

**About StructMind:**
- Personal life OS — AI brain dump → structured data across 10 Flows
- Tagline: From Scramble to Structure
- Personal use first, sellable product second
- Stack: Next.js 14 + Tailwind + Supabase + Claude API + Vercel
- Mobile first (iPhone daily), desktop second (Mac for review)

**Standing rules for this chat:**
- Always read CLAUDE.md + references.md + decisions-log.md + context.md before answering
- Never re-question LOCKED decisions
- Consult Anthropic docs (docs.anthropic.com) for any Claude API questions
- Consult Supabase docs for any DB/auth questions
- Consult Next.js docs for any routing/framework questions
- Be token-efficient — don't re-explain what's already in these files

---

## OPEN QUESTIONS (unresolved)
- Brain Dump confirmation screen exact design
- Streak calculation logic (calendar days vs rolling 24hrs)
- People Flow — auto-log only or manual add too?

---

## NEXT TASK FOR CLAUDE CODE
> Copy this into Claude Code to start Phase 1

```
Read CLAUDE.md. Your task is Phase 1: Supabase setup + auth + basic routing.

Steps in order:
1. Initialize Next.js 14 project with App Router + Tailwind CSS
2. Install and configure Supabase client (@supabase/supabase-js + @supabase/auth-helpers-nextjs)
3. Set up environment variables (.env.local) for Supabase URL + anon key
4. Build login page at /login — email + password, matches design system exactly
5. Build signup page at /signup — email + password + name
6. Set up Supabase Auth middleware for protected routes
7. Create basic dashboard layout at / — sidebar nav shell, dark theme applied, all 10 Flow routes stubbed
8. Apply full design system from CLAUDE.md Section 4 — CSS variables in globals.css
9. Test: login → redirects to dashboard, logout → redirects to login, all routes accessible
10. Commit to git with message: "Phase 1 complete — auth + routing + shell"

Rules: mobile first (375px min), no explanations unless blocked, commit after done.
```
