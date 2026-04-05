# context.md — StructMind
> Single overwrite file. Updated end of every session. Last updated: April 2026

## CURRENT STATE
**Phase:** Dashboard KPIs + streak engine complete
**Next:** Phase 4 — Health + Nutrition Flow pages
**Last commit:** 8656c25
**Status:** localhost:3000 · build passes · 0 TS errors

## COMPLETED PHASES
| Phase | What | Commit |
|-------|------|--------|
| 1 | Auth + routing + 10 flow stubs | f95b6ab |
| 2 | App shell, design system, SVG icons, sidebar, topbar, dashboard grid | 1dd131a |
| 2-redo | Sidebar (220px, Caveat tagline, collapsible flows, 900px), TopBar (breadcrumb, search, bell, Quick Add, avatar dropdown), Card/Button/Badge, shadow/grid tokens | 5829ef0 |
| 3 (Brain Dump) | Modal · Whisper · Claude parser · confirm screen · Supabase save (13 tables) | d3eb9a3 |
| 4 (additions) | Cycling placeholder · Toast notification · Inline entry editing on confirm screen | 8656c25 |
| 3 (Dashboard) | KPI row (streak, weekly, active flows, money), streak engine, QuickGlance skeletons, IconFlame, milestone badges | 2e4d9aa |

## TECH NOTES
- Tailwind v4: `@import "tailwindcss"` (not @tailwind directives)
- Google Fonts `@import url(...)` must be BEFORE `@import "tailwindcss"` in globals.css
- next.config must be `.mjs` (Next.js 14)
- Supabase project ref: `dfhzfltbhxesmjakxxqi`
- CSS vars in globals.css `:root` — never hardcode colors
- CSS component classes (.card, .btn-primary, etc.) in globals.css @layer components
- Modal/confirm use scoped `<style>` tags; KpiCard/QuickGlance use scoped styles too
- DoodleBackground deferred to Phase 10
- Streak rule: calendar days (midnight reset) — RESOLVED
- updateStreak() called in saveBrainDump.ts after every confirmed save
- Quick Glance data via /api/dashboard/quick-glance (server query, client fetch)

## OPEN DECISIONS
- People Flow: Brain Dump auto-log only, or manual add too?
- Branding + logo: future session
- Monthly budget UX: where does user set it? (user_settings table exists, no UI yet)

## NEXT TASK — PHASE 4
Build Health + Nutrition Flow pages:
- `/flow/health` — workout_logs list + exercise_sets, stats (total sessions, total volume), add-entry form
- `/flow/nutrition` — nutrition_logs list, stats (avg protein, avg calories), add-entry form
Page structure: stats cards (reuse KpiCard) + entry list + add-entry button. Server component fetches via new lib/supabase/health.ts and lib/supabase/nutrition.ts.
