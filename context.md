# context.md — StructMind
> Single overwrite file. Updated end of every session. Last updated: April 2026

## CURRENT STATE
**Phase:** Music + Money Flows complete · 7 of 10 flows live
**Next:** Journal Flow · People Flow · Academic Flow · Projects Flow · Vercel deploy
**Last commit:** b7d23cc
**Status:** localhost:3000 · build passes · TypeScript clean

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
| Mobile layout + SwipeableDeck | SwipeableDeck carousel replaces mobile widget grid (To-Do→Goals→Pinned Note→Quick Glance); mobile sidebar display:none toggle; Quick Glance bug fix (getCurrentBook ordered by started_at) | 036192e |
| Calendar complete rework | WeeklyStrip (mobile sticky 7-pill bar); ActivityCalendar desktop rewrite (live data, 32×32 rounded squares, intensity colors, EOD badge); getWeeklyCalendarData() in calendar.ts; /api/dashboard/calendar/week route; calendar removed from SwipeableDeck | a82ffb5 |
| Calendar + dashboard polish | Rounded squares (6px radius); pill visibility (warm fill on empty days); dog-ear → gold SVG checkmark badge; amber hover glow (3-layer); week label; auto-contrast date numbers; border-emphasis on empty cells; Focus Note placeholder; widget row height stretch; 35/65 split desktop layout | 985cf9b |
| EOD Phase A | eod_reviews table · DB migration · data layer (lib/supabase/eod.ts) · API routes (app/api/eod/) | ae8790c |
| EOD Phase B | Slide-in panel (EodPanel) · unsigned days list · EodPanelController | adc07bf |
| EOD Phase C | Full day review screen (EodDayReview) · entry list · prompts · reflection · recurring tasks · memory notes | 402f7be |
| UI polish | CSS var cleanup (11 hex → tokens in page.tsx) · body font 14→15px · Framer Motion page entrance + stagger (FlowsGrid, KpiStrip) · mobile sidebar AnimatePresence slide · KPI count-up useSpring · quick-glance 19s fix (relational select, single client, dead user_settings query removed) | a619c11 |
| Nutrition Flow | lib/supabase/nutrition.ts: avgDailyWater + MealEntry + meals[] per DayGroup · page.tsx: KPI (cal/protein/water avg, days logged) · meal breakdown · macro progress bars (protein/carbs/fat) · segmented water tracker · accent #B8A83A | a055fdf |
| Reading Flow | lib/supabase/reading.ts: Book/CurrentBook/ReadingStats types; getReadingStats/getBooks/getCurrentBook · page.tsx: KPI (finished/reading/want-to-read/avg days); current book spotlight card + progress bar; book list grouped by status with genre tags, dates, notes, star ratings · accent #8AAA5A | 6b3b5fb |
| Sports Flow | lib/supabase/sports.ts: SPORT_KEYWORDS + isSportType filter on workout_logs; getSportsStats/getSportsSessions/getSportBreakdown · page.tsx: KPI (this week/most played/streak/total); recent sessions cards; horizontal sport breakdown bars · accent #C4753A | 7b645fe |
| Work Flow | lib/supabase/work.ts: WorkLog/WorkStats; getWorkStats (logs/wins this week, open blockers, last date, wins streak); getWorkLogs · page.tsx: KPI row; log cards with color-coded left-bar sections (green wins / coral blockers / muted notes); wins streak segmented bar · accent #3A5F8A | e7bcba6 |
| Beta prep | Focus Note wired to pinned_notes (getPinnedNote, desktop widget + mobile deck) · How to Use page (Brain Dump steps, EOD steps, all 10 flows with trigger chips + examples, Quick Tips table) · flow/loading.tsx shimmer skeleton · IconHelp + Sidebar "How to Use" link | f591d55 |
| How to Use rebuild | Fullscreen route app/how-to-use (own layout, no sidebar) · ComponentPreview replaces Screenshot · TabNav (vertical desktop / horizontal mobile) · 8 sections: StartHere, BrainDump, Dashboard, Flows, EodSignoff, SidebarNav, SettingsSection, Tips (accordion FAQ) · Prev/Next nav · screenshots placeholder in public/how-to-use/ | da614a9 |
| Quick Glance fix | lib/supabase/quickGlance.ts + server-side fetch in page.tsx Promise.all + QuickGlance converted to server component (prop-driven) — eliminates post-hydration 19s waterfall | f8a31c2 |
| HTU redesign Phase 1 | TabNav rewrite: horizontal pill strip (desktop) + fixed bottom tab bar (mobile) · Framer Motion layoutId sliding coral pill · page.tsx renders TabNav once · 'use client' fixes on FeatureCard + StartHere | 15e7a52 |
| Graphify deep run | Full semantic extraction (5 parallel subagents, --mode deep) · AST 340+615 nodes+edges · Semantic 307+349 · Merged: 550 nodes, 722 edges, 83 named communities · Obsidian vault 633 notes at graphify-out/obsidian/ | b89ff4b |
| UI/UX polish pass | Mobile bottom tab bar (Home/Flows/Dump FAB/Help/More) · HTU TabNav SVG icons + 0.5625rem labels + safe-area · Back buttons all 5 flow pages (44px, chevron SVG) · nav-item.active coral + inset left bar · all hardcoded hex → CSS vars (section-label, kpi-*, EodDayReview FLOW_COLOR, reading STATUS_COLOR) · EOD button clears mobile tab bar · prefers-reduced-motion CSS + reducedSpring · IconChevronLeft/Flows/BrainDump added | d313207 |
| Phase 2 UX: Tab bar P1 | Bottom tab: Help→EOD, brain SVG FAB, layoutId pill centered, More toggle, open-eod-panel event, EodPanelController listener | 01621f1 |
| Phase 2 UX: Flows P2 | /flow index page (2-col grid, 10 flows, coming-soon badges) · FlowSwitcherStrip (scrollable pill strip on all flow pages) · back buttons → /flow | b8041f0 |
| Phase 2 UX: Nav P3 | HTU router.back() client component · back label Dashboard→Flows on all live flow pages | a777d3c |
| Phase 2 UX: Typography P4 | Mobile date 9px→13px DM Sans · TopBar date/breadcrumb/streak/count hardcoded hex → CSS vars · fontWeight 600→500 | 99635a6 |
| Phase 2 UX: EOD P5 | Remove floating EOD REVIEW button — EOD now via bottom tab bar only | eeb40b9 |
| Phase 2 UX: Sidebar P6 | Drawer slides from right (250px, borderLeft) · fontWeight 600→500 · tagline/user row hardcoded hex → CSS vars | 2daa1da |
| Music Flow | lib/supabase/music.ts · /flow/music (KPI, mood breakdown bars, by-artist song list) · isLive: true | 115e00b |
| Money Flow | lib/supabase/money.ts · /flow/money (KPI, category breakdown bars, daily expense log) · isLive: true | e06cf1f |
| Bug fixes | Blank dashboard: cleared .next cache + fixed duplicate layoutId="mobileTabPill" in MobileTabBar (Home/Flows pill now gated with !mobileOpen) | b9775d8 |
| Sidebar fix | Music + Money added to LIVE_FLOWS_NAV (were hardcoded to 5 flows) + IconMusic/IconMoney imported | 9d40cfe |

## FLOW ARCHITECTURE — SINGLE SOURCE OF TRUTH
`lib/flows/config.ts` is the only place to touch when adding/enabling a flow.
Every consumer reads from it — no other file needs editing:

| Consumer | What it reads |
|----------|--------------|
| `components/dashboard/FlowsGrid.tsx` | `LIVE_FLOWS` + `FLOW_CONFIG[key].{label,accent,bg,sub,route}` + `FLOW_ICONS[key]` |
| `components/ui/Sidebar.tsx` | `LIVE_FLOWS_NAV` (hardcoded — still needs manual entry + Icon import) · `FLOW_CONFIG[key].accent` · `HIDDEN_FLOWS` |
| `components/ui/FlowSwitcherStrip.tsx` | `FLOW_CONFIG` (all entries) |
| `app/(dashboard)/flow/page.tsx` | `FLOW_CONFIG` + `HIDDEN_FLOWS` |

**To add a new live flow:** Set `isLive: true` in `FLOW_CONFIG` → FlowsGrid, FlowSwitcherStrip, flow/page auto-update.
**Sidebar still needs:** manual `LIVE_FLOWS_NAV` entry + `IconXxx` import (known gap — tracked in OPEN DECISIONS).

Fields in `FLOW_CONFIG`: `label · isLive · accent · bg · sub · route`

## TECH NOTES
- Tailwind v4: `@import "tailwindcss"` (not @tailwind directives)
- Google Fonts `@import url(...)` must be BEFORE `@import "tailwindcss"` in globals.css
- next.config must be `.mjs` (Next.js 14)
- Supabase project ref: `dfhzfltbhxesmjakxxqi`
- CSS vars in globals.css `:root` — never hardcode colors
- CSS component classes (.card, .btn-primary, etc.) in globals.css @layer components
- KpiCard styles in globals.css @layer components (moved from <style> tag to fix SSR hydration)
- ActivityCalendar and WeeklyStrip use scoped `<style>` tags (both 'use client' — no hydration risk)
- DoodleBackground deferred to Phase 10
- Streak rule: calendar days (midnight reset) — RESOLVED
- updateStreak() called in saveBrainDump.ts after every confirmed save
- Quick Glance data via lib/supabase/quickGlance.ts → getQuickGlanceData(uid) called in dashboard page.tsx Promise.all — server component, prop-driven, no client fetch. API route /api/dashboard/quick-glance kept but no longer used by dashboard.
- firstName logic: first_name metadata → full_name first word → email prefix, capitalize
- Framer Motion: pageVariants + itemVariants in lib/motion.ts · PageEntranceWrapper wraps dashboard · FlowsGrid client component with containerVariants stagger · KpiStrip scroll container + cards use motion stagger · CountUp component uses useMotionValue+useSpring
- Mobile sidebar: AnimatePresence with motion.aside x:-240→0 + motion.div overlay opacity, spring from lib/motion.ts
- BrainDumpConfirm is a self-contained position:fixed overlay (z-index 300) — breaks free of BrainDumpModal's 520px panel; BrainDumpModal early-returns confirm view
- Question kinds: 'single' | 'exercise' | 'nutrition' | 'suggestion' — each rendered by its own isolated component (avoids hooks-in-loop)
- user_preferences table now has: weight_unit, distance_unit, calorie_goal, protein_goal, height_cm, weight_kg, age, gender
- voice_corrections table: stores wrong→corrected word pairs with count, used to improve Whisper output
- /api/brain-dump/estimate: haiku endpoint for book page count + calories burned estimates
- expense amount can be null from parser — always guard with `?? 0` or `!= null` before toFixed()
- Mobile topbar height: 52px (position: fixed, in Sidebar.tsx) — WeeklyStrip uses top: 52px sticky
- Desktop TopBar height: 56px (hidden on mobile via @media max-width: 899px)
- .widget-slot: min-height 195px, overflow visible — widgets use height: 100% to fill stretched row
- .top-right grid: 1fr 1fr 1fr fit-content(260px) — calendar takes natural width, others share remaining space
- 35/65 desktop split applies at min-width: 1024px; collapses to column below

## CALENDAR ARCHITECTURE
- **Desktop**: `components/dashboard/ActivityCalendar.tsx` — client component, fetches `/api/dashboard/calendar?start=&end=`, 32×32px rounded squares, intensity color fill, EOD gold checkmark badge, amber hover glow
- **Mobile**: `components/ui/WeeklyStrip.tsx` — sticky at top:52px inside main, 7 pill buttons (Mon–Sun), same intensity system, EOD badge, opens DayModal
- **Data**: `lib/supabase/calendar.ts` — `getCalendarData()` (month range) + `getWeeklyCalendarData()` (7-day Mon–Sun)
- **API routes**: `/api/dashboard/calendar` (month), `/api/dashboard/calendar/week` (current week), `/api/dashboard/calendar/day` (modal entries)
- **Intensity system**: 0 logs = warm subtle fill + border-emphasis; 1–2 = coral 40%; 3–4 incomplete = amber 60%; 3+ complete = green 60%; 5+ complete = bright green 90%
- **EOD indicator**: gold circle (`--accent-amber`) with white SVG checkmark — 13px on desktop, 14px on mobile
- **Today**: always `border: 2px solid var(--text-primary)` + intensity fill coexist

## DASHBOARD LAYOUT (DESKTOP ≥1024px)
```
[Sidebar 220px] | [DashboardShell flex:1]
                    [TopBar 56px sticky]
                    [main padding 28px]
                      [top-section flex]
                        [top-left 35%]        [top-right 65% grid]
                        Hey, Name.             Focus Note | Goals | To-Do | Calendar
                        subtitle               (1fr)       (1fr)   (1fr)   (fit-content 260px)
                        quote
                      [KPI row — 4 cards]
                      [Brain Dump banner]
                      [Today's Summary]
                      [Quick Glance]
                      [All Flows 5-col grid]
```

## DASHBOARD LAYOUT (MOBILE ≤768px)
```
[Mobile TopBar fixed 52px]
[WeeklyStrip sticky top:52px — 7 day pills]
[main content]
  [SwipeableDeck: To-Do → Goals → Pinned Note → Quick Glance]
  [KPI row — 2 cols]
  [Brain Dump banner]
  [Today's Summary]
  [All Flows 3-col grid]
```

## OPEN DECISIONS
- **Sidebar LIVE_FLOWS_NAV still hardcoded** — only FlowsGrid is fully config-driven. Sidebar still needs manual `LIVE_FLOWS_NAV` entry + `IconXxx` import per new live flow. Fix: derive sidebar nav from `LIVE_FLOWS` + an icon map when adding next flow.
- People Flow: Brain Dump auto-log only, or manual add too?
- Branding + logo: future session
- Monthly budget UX: user_preferences has no monthly_budget column — budget card always shows "Set a budget in settings"
- Habits Flow: not in original spec — needs schema + UI design before building
- How to Use screenshots: ComponentPreview shows placeholder until PNGs dropped into public/how-to-use/

## NEXT TASK OPTIONS
- **Music Flow**: `/flow/music/page.tsx` + `lib/supabase/music.ts` — songs table (name, artist, type, mood, link)
- **Money Flow**: `/flow/money/page.tsx` + `lib/supabase/money.ts` — expenses table (date, description, amount, category)
- **Journal Flow**: `/flow/journal/page.tsx` + `lib/supabase/journal.ts` — journal_entries table
- **Vercel deploy**: set env vars, push, verify build
