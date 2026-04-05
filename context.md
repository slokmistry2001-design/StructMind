# context.md — StructMind
> Single overwrite file. Updated end of every session. Last updated: April 2026

## CURRENT STATE
**Phase:** Health Flow complete
**Next:** Phase 5 — Nutrition Flow page
**Last commit:** 8495329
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
| 5 (Health Flow) | lib/supabase/health.ts · /flow/health/page.tsx — stats (sessions, volume, avg/week) + workout entry list + empty state | 8495329 |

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

## NEXT TASK — PHASE 5 (Nutrition Flow)
Build Nutrition Flow page:
- `/flow/nutrition` — nutrition_logs list, stats (avg protein, avg calories, total meals), add-entry form
Page structure: 4 KpiCards + meal entry list + empty state. Server component fetches via lib/supabase/nutrition.ts (to build).
Pattern: mirror Health Flow exactly — same card style, same header, same KpiCard grid.

## HEALTH FLOW NOTES
- `workout_logs.type` stores workout name string (e.g., "Push day") — display as-is
- Sleep entries stored as `type = 'sleep'` — excluded from workout list via `neq('type', 'sleep')`
- Volume computed as sum of weight × reps × sets across all exercise_sets for user
- lib/supabase/health.ts exports: `getHealthStats`, `getWorkoutEntries`, `HealthStats`, `WorkoutEntry`, `ExerciseSet`
