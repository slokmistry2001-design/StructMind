# context.md — StructMind Session Memory
> Single overwrite file. Updated at end of every chat session with latest state.
> Last updated: April 2026

---

## CURRENT BUILD STATE

**Phase:** 3B complete + Whisper mic upgrade done
**Next task:** Phase 3C — confirmation screen (show parsed results, user confirms, save to Supabase)
**Last commit:** c3dbdaa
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
- `openai` SDK installed (for Whisper). `OPENAI_API_KEY` needed in .env.local — not yet added (ask Slok).

## PHASE 3B — COMPLETE

- `lib/prompts/brainDumpParser.ts` — system prompt with 11-key JSON schema (objects not arrays), `review: string[]` for ambiguous items, `journal` key, inference rules, model constant `BRAIN_DUMP_MODEL = 'claude-sonnet-4-20250514'`
- `app/api/brain-dump/route.ts` — POST endpoint: validates `{ text }`, calls Claude via `@anthropic-ai/sdk`, JSON.parses response, returns `{ parsed }`. Handles bad input, non-JSON Claude output, and internal errors.
- `@anthropic-ai/sdk` installed (^0.82.0)
- `BrainDumpModal.tsx` — wired to POST /api/brain-dump. Skeleton shows during fetch. On success: `console.log(parsed)` + close. On error: inline coral error message below textarea.

## NEXT TASK — PHASE 3C

Confirmation screen — after parsing:
- Show detected items grouped by Flow
- User can toggle off any item before confirming
- On confirm: save to correct Supabase tables simultaneously
- People mentioned auto-log to People Flow
- ANTHROPIC_API_KEY must be in .env.local before testing end-to-end (ask Slok for value)
