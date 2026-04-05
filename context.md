# context.md — StructMind
> Single overwrite file. Updated end of every session. Last updated: April 2026

## CURRENT STATE
**Phase:** 3D complete — Brain Dump end-to-end done
**Next:** Phase 4 — Health + Nutrition Flow pages
**Last commit:** 5829ef0
**Status:** localhost:3000 · build passes · 0 TS errors

## COMPLETED PHASES
| Phase | What | Commit |
|-------|------|--------|
| 1 | Auth + routing + 10 flow stubs | f95b6ab |
| 2 | App shell, design system, SVG icons, sidebar, topbar, dashboard grid | 1dd131a |
| 2-redo | Sidebar (220px, Caveat tagline, collapsible flows, 900px), TopBar (breadcrumb, search, bell, Quick Add, avatar dropdown), Card/Button/Badge components, shadow/grid tokens corrected, DoodleBackground removed | 5829ef0 |
| 3A | BrainDumpModal (textarea, skeleton, mic button) + DashboardShell | — |
| 3B | /api/brain-dump route + brainDumpParser.ts (Claude, 11-key JSON schema) | — |
| Whisper | MediaRecorder + /api/transcribe (Whisper-1) + Web Speech fallback | — |
| 3C | BrainDumpConfirm screen + types/brainDump.ts + flattenParsed() | — |
| 3D | 13 Supabase tables + RLS + saveBrainDump.ts + modal wired end-to-end | d3eb9a3 |

## TECH NOTES
- Tailwind v4: `@import "tailwindcss"` (not @tailwind directives)
- Google Fonts `@import url(...)` must be BEFORE `@import "tailwindcss"` in globals.css
- next.config must be `.mjs` (Next.js 14)
- Supabase project ref: `dfhzfltbhxesmjakxxqi`
- CSS vars defined in globals.css `:root` — use them, never hardcode colors
- CSS component classes (.card, .btn-primary, .btn-ghost, .input, .label, .nav-item) in globals.css @layer components
- Modal/confirm components use scoped `<style>` tags (not globals.css)
- DoodleBackground exists but is hard-disabled (`if (true) return null`) — deferred to Phase 10
- Mobile access: `ipconfig getifaddr en0` → open `http://<IP>:3000` on iPhone (same WiFi)

## OPEN DECISIONS
- Streak calc: calendar days or rolling 24hrs?
- People Flow: Brain Dump auto-log only, or manual add too?
- Branding + logo: future session

## NEXT TASK — PHASE 4
Build Health + Nutrition Flow pages:
- `/flow/health` — workout_logs list + exercise_sets, stats (total sessions, total volume), add-entry form
- `/flow/nutrition` — nutrition_logs list, stats (avg protein, avg calories), add-entry form
Same page structure: stats card + list + add-entry button. Fetch from Supabase browser client.
