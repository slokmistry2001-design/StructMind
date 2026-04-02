# context.md — StructMind Session Memory
> Single overwrite file. Updated at end of every chat session with latest state.
> Last updated: April 2026

---

## CURRENT BUILD STATE

**Phase:** 3A complete — Brain Dump input modal UI + voice input
**Next phase:** Phase 3B — POST to /api/brain-dump, call Claude API, return parsed JSON
**Last commit:** 4ecb2e8
**Codebase status:** Running locally at localhost:3000. Build passes, 0 TypeScript errors.

---

## WHAT WAS COMPLETED (Phase 1 + 2 + 3A)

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
- CLAUDE.md replaced with lean version
- 3 workflow skills created: plan-feature, build-feature, resume-build

### Phase 3A (commits 680dcea → 4ecb2e8)
- BrainDumpSkeleton.tsx: 3 staggered shimmer bars, CSS var colors, no spinner
- BrainDumpModal.tsx: full-screen bottom sheet (mobile) / centered modal (desktop), linen texture, depth shadow, Cormorant Garamond title, backdrop blur, Escape-to-close, body scroll lock
- Textarea: 16px font (iOS auto-zoom safe), linen texture, teal focus ring, coral border while recording
- Buttons: coral "Dump It" (disabled when empty or processing), ghost "Cancel"
- Submit handler: validates non-empty → console.log → 1.5s fake delay → skeleton → reset + close
- Voice input: Web Speech API (webkitSpeechRecognition for iOS Safari), continuous mode via auto-restart on onend, baseTextRef accumulates utterances cleanly, pulsing coral dot while recording, mic button overlaid bottom-right of textarea, hidden if API unsupported
- DashboardShell.tsx: client wrapper holds isOpen state, mounts BrainDumpModal at layout level
- TopBar.tsx: Brain Dump button now live (onOpenBrainDump prop)
- layout.tsx: uses DashboardShell, stays server component
- Icons.tsx: IconMic added

---

## TECH NOTES (critical for next session)

- Tailwind v4 is installed — use `@import "tailwindcss"` not `@tailwind base/components/utilities`
- Google Fonts `@import url(...)` must come BEFORE `@import "tailwindcss"` in globals.css
- next.config must be `.mjs` not `.ts` (Next.js 14 limitation)
- Supabase project ref: dfhzfltbhxesmjakxxqi
- CSS variables: --bg-base, --surface, --surface-elevated, --border-subtle, --border-emphasis, --accent-coral, etc. defined in globals.css :root
- All CSS component classes (.card, .btn-primary, .btn-ghost, .input, .label, .nav-item) defined in globals.css @layer components
- Brain Dump modal uses scoped <style> tags inside the component (not globals.css)
- Web Speech API: use webkitSpeechRecognition for iOS Safari, continuous=false + auto-restart on onend

---

## OPEN DECISIONS
- Brain Dump confirmation screen exact design (needed before Phase 3B)
- Streak calculation — calendar days or rolling 24hrs?
- People Flow — auto-log from Brain Dump only, or manual add too?
- Branding + logo — future session

---

## NEXT TASK — PHASE 3B

Read CLAUDE.md → read skills/plan-feature/SKILL.md → plan Phase 3B.

Phase 3B goal: Wire Brain Dump to Claude API

Key requirements:
- lib/prompts/brainDumpParser.ts — system prompt, returns JSON only
- POST /api/brain-dump — receives text, calls claude-sonnet-4-20250514, returns parsed JSON
- Modal: replace console.log with real API call
- Confirmation screen: show detected items per Flow, user confirms or edits before saving
- On confirm: save parsed data to correct Supabase tables simultaneously
- People mentioned by name auto-log to People Flow

Before starting Phase 3B: resolve confirmation screen design with Slok.
