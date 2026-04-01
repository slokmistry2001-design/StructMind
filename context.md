# context.md — StructMind Session Memory
> Single overwrite file. Updated at end of every chat session with latest state.
> Last updated: April 2026

---

## CURRENT BUILD STATE

**Phase:** 2 complete — app shell, design system, SVG icons, base components
**Next phase:** Phase 3 — Brain Dump input + Claude API parser
**Last commit:** 1dd131a
**Codebase status:** Running locally at localhost:3000. Build passes (16 routes, 0 errors).

---

## WHAT WAS COMPLETED (Phase 1 + 2)

### Phase 1 (commit f95b6ab)
- Next.js 14 App Router + Tailwind CSS v4 initialized
- Supabase @supabase/ssr — browser client, server client, middleware
- Auth middleware: unauthenticated → /login, authenticated → /
- Login page (/login) + Signup page (/signup)
- All 10 Flow routes stubbed: /flow/health, sports, nutrition, reading, music, academic, work, projects, people, money
- .env.local with Supabase credentials (gitignored)

### Phase 2 (commits db879cc → 1dd131a)
- Typography: Cormorant Garamond (headings) + DM Sans (body) + DM Mono (labels). Inter banned.
- All emoji removed — 15 SVG icon components in components/ui/Icons.tsx
- Card depth: directional box-shadow, linen horizontal-grain texture, hover lift translateY(-2px) scale(1.015)
- Tactile interactions: spring cubic-bezier(0.34,1.56,0.64,1), btn scale(1.03) hover + coral glow, scale(0.97) press
- DoodleBackground.tsx: 8 detailed SVG doodles (basketball court, barbell, cricket, music staff, books, compass rose, vinyl record, mountain). Currently hidden (if true return null) — restore in final phase.
- Sidebar: SM wordmark, SVG nav icons, coral active state, DM Mono username
- TopBar.tsx: desktop sticky header — page title, Brain Dump button (disabled), user avatar initial. Hidden on mobile.
- Mobile fix: .mobile-main adds paddingTop: calc(52px + 20px) to clear fixed top bar
- Dashboard: 5-col desktop / 3-col tablet / 2-col mobile Flow grid, 8px gaps
- 22px notebook grid at 3.5% opacity
- CLAUDE.md replaced with lean version
- 3 workflow skills created: plan-feature, build-feature, resume-build

---

## TECH NOTES (critical for next session)

- Tailwind v4 is installed — use `@import "tailwindcss"` not `@tailwind base/components/utilities`
- Google Fonts `@import url(...)` must come BEFORE `@import "tailwindcss"` in globals.css
- next.config must be `.mjs` not `.ts` (Next.js 14 limitation)
- Supabase project ref: dfhzfltbhxesmjakxxqi
- CSS variables: --bg-base, --surface, --surface-elevated, --border-subtle, --border-emphasis, --accent-coral, etc. defined in globals.css :root
- All CSS component classes (.card, .btn-primary, .btn-ghost, .input, .label, .nav-item) defined in globals.css @layer components

---

## OPEN DECISIONS
- Brain Dump confirmation screen exact design (needed before Phase 3)
- Streak calculation — calendar days or rolling 24hrs?
- People Flow — auto-log from Brain Dump only, or manual add too?
- Branding + logo — future session

---

## NEXT TASK — PHASE 3

Read CLAUDE.md → read skills/plan-feature/SKILL.md → plan Phase 3.

Phase 3 goal: Brain Dump input + Claude API parser

Key requirements:
- Floating Brain Dump button accessible from any screen (FAB on mobile, top bar button on desktop)
- Full-screen or modal input — large textarea, submit button
- POST to /api/brain-dump — calls Claude API (claude-sonnet-4-20250514), returns JSON
- Confirmation screen — shows what was detected per Flow, user confirms or edits
- On confirm — saves parsed data to correct Supabase tables simultaneously
- System prompt lives in /lib/prompts/brainDumpParser.ts
- Parser returns valid JSON only — no prose
- People mentioned by name auto-log to People Flow

Before starting Phase 3: resolve Brain Dump confirmation screen design with Slok.
