# context.md — StructMind Session Memory
> Single overwrite file. Updated at end of every chat session with latest state.
> Last updated: April 2026

---

## CURRENT BUILD STATE

**Phase:** 3D complete — Brain Dump fully wired end-to-end
**Next task:** Phase 4 — Health + Nutrition Flow pages (/flow/health, /flow/nutrition)
**Last commit:** d3eb9a3
**Codebase status:** Running locally at localhost:3000. Build passes, 0 TypeScript errors.

---

## WHAT WAS BUILT — PHASE 3A

- `components/brain-dump/BrainDumpModal.tsx` — full-screen bottom sheet (mobile) / centered modal (desktop), linen texture, depth shadow, Cormorant Garamond title, backdrop blur, Escape-to-close, body scroll lock, controlled textarea (16px iOS-safe font), coral "Dump It" button, ghost "Cancel", submit handler with 1.5s fake delay + skeleton + console.log
- `components/brain-dump/BrainDumpSkeleton.tsx` — 3 staggered shimmer bars, CSS var colors, no spinner
- Mic button with Web Speech API — `webkitSpeechRecognition` for iOS Safari, `continuous: false` + auto-restart on `onend` for seamless capture through silence, `baseTextRef` accumulates utterances cleanly, overlaid bottom-right of textarea, hidden if API unsupported
- Pulsing coral dot recording indicator — absolute positioned on mic button, CSS keyframe pulse animation, coral border on textarea while active
- `components/ui/DashboardShell.tsx` — client wrapper holds `isOpen` state, mounts `<BrainDumpModal>` at layout level
- `components/ui/TopBar.tsx` — Brain Dump button live (was disabled), accepts `onOpenBrainDump` prop
- `app/(dashboard)/layout.tsx` — uses DashboardShell, stays server component
- `components/ui/Icons.tsx` — `IconMic` added

---

## WHAT WAS COMPLETED BEFORE (Phase 1 + 2)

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
- DoodleBackground.tsx: 8 detailed SVG doodles. Currently hidden (if true return null) — restore in final phase.
- Sidebar: SM wordmark, SVG nav icons, coral active state, DM Mono username
- TopBar.tsx: desktop sticky header — page title, Brain Dump button, user avatar initial. Hidden on mobile.
- Mobile fix: .mobile-main adds paddingTop: calc(52px + 20px) to clear fixed top bar
- Dashboard: 5-col desktop / 3-col tablet / 2-col mobile Flow grid, 8px gaps
- 22px notebook grid at 3.5% opacity
- 3 workflow skills created: plan-feature, build-feature, resume-build

---

## TECH NOTES (critical for next session)

- Tailwind v4 — use `@import "tailwindcss"` not `@tailwind base/components/utilities`
- Google Fonts `@import url(...)` must come BEFORE `@import "tailwindcss"` in globals.css
- next.config must be `.mjs` not `.ts` (Next.js 14 limitation)
- Supabase project ref: dfhzfltbhxesmjakxxqi
- CSS variables: --bg-base, --surface, --surface-elevated, --border-subtle, --border-emphasis, --accent-coral, etc. defined in globals.css :root
- All CSS component classes (.card, .btn-primary, .btn-ghost, .input, .label, .nav-item) defined in globals.css @layer components
- Brain Dump modal uses scoped `<style>` tags inside the component (not globals.css)
- Web Speech API: use `webkitSpeechRecognition` for iOS Safari, `continuous: false` + auto-restart on `onend`

---

## OPEN DECISIONS
- Brain Dump confirmation screen exact design (needed before Phase 3B)
- Streak calculation — calendar days or rolling 24hrs?
- People Flow — auto-log from Brain Dump only, or manual add too?
- Branding + logo — future session

---

## OPEN ISSUE

**Mobile access:** app only accessible from same WiFi network as the Mac running `next dev`.
To get the Mac's local IP: `ipconfig getifaddr en0`
Then open `http://<IP>:3000` on iPhone (both must be on same WiFi).

---

## MIC / VOICE — COMPLETE (Whisper)

- `app/api/transcribe/route.ts` — POST endpoint: receives `audio` file via FormData, calls `whisper-1` via `openai` SDK, returns `{ transcript }`
- `BrainDumpModal.tsx` mic button: MediaRecorder records audio (250ms chunks), silence detection via AudioContext AnalyserNode (stops after 30s avg < 5), sends blob to /api/transcribe on stop, appends transcript with `setText(prev => ...)`. Falls back to Web Speech API if mic denied or Whisper fails. `isTranscribing` state shows pulsing coral dot + blinking "Transcribing..." DM Mono label. Web Speech fallback uses `textRef` to avoid stale closures.
- `openai` SDK installed (for Whisper). `OPENAI_API_KEY` added to .env.local.

## PHASE 3B — COMPLETE

- `lib/prompts/brainDumpParser.ts` — system prompt with 11-key JSON schema (objects not arrays), `review: string[]` for ambiguous items, `journal` key, inference rules, model constant `BRAIN_DUMP_MODEL = 'claude-sonnet-4-20250514'`
- `app/api/brain-dump/route.ts` — POST endpoint: validates `{ text }`, calls Claude via `@anthropic-ai/sdk`, JSON.parses response, returns `{ parsed }`. Handles bad input, non-JSON Claude output, and internal errors.
- `@anthropic-ai/sdk` installed (^0.82.0)
- `BrainDumpModal.tsx` — wired to POST /api/brain-dump. Skeleton shows during fetch. On success: `console.log(parsed)` + close. On error: inline coral error message below textarea.

## PHASE 3C — COMPLETE

- `types/brainDump.ts` — `ParsedDump` interface (11-key schema), `ConfirmItem`, `FlowKey`, `FLOW_CONFIG` (label + CSS color var + icon), `flattenParsed()` flattens raw Claude JSON into toggleable items; review[] items come in unchecked + amber-flagged
- `components/brain-dump/BrainDumpConfirm.tsx` — confirmation view: flow sections with coloured left-border + DM Mono label + icon, item rows with circular checkbox toggle (flow-coloured when checked), DM Mono detail line for numerics, amber "Needs Review" section for ambiguous items, Back + Confirm & Save actions, `bc-enter` fade-in animation
- `BrainDumpModal.tsx` — `view: 'input'|'confirm'` + `parsed: ParsedDump|null` state; on API success sets parsed + switches to confirm; Back returns to input; `onConfirm` logs confirmed items to console (Phase 3D will save); resets all state on close

## PHASE 3D — COMPLETE

- Supabase migration applied: 13 tables with RLS (workout_logs, exercise_sets, nutrition_logs, books, songs, expenses, journal_entries, people, interactions, academic_logs, work_logs, project_logs, brain_dumps)
- `types/brainDump.ts` — `ConfirmItem.rawData?: Record<string, unknown>` added; `flattenParsed` attaches raw insert payloads
- `lib/actions/saveBrainDump.ts` — browser Supabase client; inserts all confirmed items into correct tables concurrently (Promise.allSettled); people upserted by name + interaction logged; books upserted by title; exercise_sets linked to parent workout_log
- `BrainDumpModal.tsx` — `onConfirm` calls `saveBrainDump`, `isSaving`/`saveError` states, save errors shown inline without closing modal
- `BrainDumpConfirm.tsx` — `isSaving` prop: button disabled + "Saving..." label while in flight

## NEXT TASK — PHASE 4

Build Health + Nutrition Flow pages:
- `/flow/health` — list of workout_logs + exercise_sets, stats (total sessions, volume), add-entry form
- `/flow/nutrition` — list of nutrition_logs, stats (avg protein, avg calories), add-entry form
Both follow the same page structure: list view + stats card + add-entry button.
