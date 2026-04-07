# context.md — StructMind
> Single overwrite file. Updated end of every session. Last updated: April 2026

## CURRENT STATE
**Phase:** Q&A confirm panel improvements complete
**Next:** EOD Sign-off feature OR Nutrition Flow
**Last commit:** d15247f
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
| Visual overhaul Paste 1 | TopBar breadcrumb/badge/chevron, Sidebar tagline/colors/dots/user-row, KPI card sizing/hover | 6da2065 |
| Visual overhaul Paste 2 | Cards linen texture, BrainDump banner, Today's Summary, All Flows 5-col grid, Quick Glance left borders | b295702 |
| Bug fixes | Flow icons in sidebar restored, KPI hover glow (color-mix), italic font, sidebar blur, SkeletonCard border | 8c3f75d |
| UI polish | Date moved to TopBar + mobile bar, BrainDump border fixed, nav-item active state cleaned up | dbc8e78 |
| UI fixes | KPI colored top borders, empty Today's Summary collapsed, greeting typography (Hey, weight 400 / name italic 500) | b5dfdee |
| Greeting fix | first_name metadata priority, Supabase metadata patched, signup stores first_name | 8495329 |
| Visual polish multi-session | Color system, TopBar streak/count pills, typography, section links, Quick Add | 6b363f7 |
| Activity Calendar | 28-day circle grid (Mon→Sun), DayModal, calendar.ts data layer across 10 tables, dashboard header 2-col layout | f7522be |
| Brain Dump pipeline fix | todo + pinned_note + goals tables added; parser detects all 3; save handlers wired; project_name fix | 8d95ae1 |
| Brain Dump voice upgrade | voice_corrections + user_preferences tables; Whisper vocab hints; /clean route (Claude + personal context); /corrections route (learns edits); BrainDumpModal: live waveform, state machine, status banners | 9d7f4db |
| Confirm screen Q&A rebuild | BrainDumpConfirm: 85vw×85vh overlay, 40/60 grid, dark theme; Q cards per flow; live pill updates; progress bar; body stats one-time card; /estimate route (book pages + calories); Supabase recent context fetch; mobile tab layout | c1f8000 |
| Confirm screen Q&A improvements | Combined exercise card (weight×sets×reps), suggestion card ("same as last time?"), context-aware weight ranges per exercise type, nutrition combined card, send button on custom inputs, Do Later / EOD dismiss, dense left panel with inline summary | d15247f |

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
- firstName logic: first_name metadata → full_name first word → email prefix, capitalize
- BrainDumpConfirm is a self-contained position:fixed overlay (z-index 300) — breaks free of BrainDumpModal's 520px panel; BrainDumpModal early-returns confirm view
- Question kinds: 'single' | 'exercise' | 'nutrition' | 'suggestion' — each rendered by its own isolated component (avoids hooks-in-loop)
- user_preferences table now has: weight_unit, distance_unit, calorie_goal, protein_goal, height_cm, weight_kg, age, gender
- voice_corrections table: stores wrong→corrected word pairs with count, used to improve Whisper output
- /api/brain-dump/estimate: haiku endpoint for book page count + calories burned estimates
- expense amount can be null from parser — always guard with `?? 0` or `!= null` before toFixed()

## OPEN DECISIONS
- People Flow: Brain Dump auto-log only, or manual add too?
- Branding + logo: future session
- Monthly budget UX: user_preferences.calorie_goal exists but no UI to set it yet
- EOD Sign-off: schema needed (eod_reviews table?), feature not yet designed
- Habits Flow: not in original spec — needs schema + UI design before building

## NEXT TASK OPTIONS
- EOD Sign-off feature: end-of-day review of incomplete Brain Dump fields
- Nutrition Flow: `/flow/nutrition/page.tsx` + `lib/supabase/nutrition.ts`
- Reading Flow: `/flow/reading/page.tsx` + `lib/supabase/reading.ts`
- How to Use page: onboarding / feature guide
