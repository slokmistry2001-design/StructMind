# CLAUDE.md — StructMind
> From Scramble to Structure | Last updated: April 2026

## 1. APP
Personal life OS. AI brain dump → structured data across 10 Flows.
Stack: Next.js 14 App Router · Tailwind CSS v4 · Supabase · Claude API (claude-sonnet-4-20250514) · Vercel
Devices: 375px mobile-first · 1024px+ desktop

## 2. WORKFLOW RULES
1. Read the relevant skill first: plan-feature / build-feature / resume-build.
2. One plan step per response. Plan before coding. Never write code without a confirmed plan.
3. (Commit + context.md update handled by global CLAUDE.md rules.)

## 3. DESIGN — HARD RULES
**Colors (CSS vars only — never hardcode):**
`--bg-base` `--surface` `--surface-elevated` `--border-subtle` `--border-emphasis`
`--accent-coral` `--accent-teal` `--accent-cyan` `--accent-grass` `--accent-amber` `--accent-purple`
`--text-primary` `--text-secondary` `--text-tertiary`

**Typography:** Cormorant Garamond (display) · DM Sans (body) · DM Mono (labels). **Inter is banned.**

**Never:** emoji · font-weight > 600 · spinners (use skeleton loaders)
**Always:** mobile-first · linen texture on cards · depth shadows · SVG icons only · tactile hover/press

**Cards:** surface bg + linen texture + `box-shadow: 0 2px 8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)`
**Card hover:** `translateY(-2px) scale(1.015)`
**Buttons:** hover `scale(1.03)` + coral glow · press `scale(0.97)`
**Transition (CSS):** `all 0.2s cubic-bezier(0.34,1.56,0.64,1)` — simple hover state changes only (color, opacity, border).
**Motion (Framer):** Use Framer Motion for mount/unmount, page entrance, and count-up animations. Spring config: `{ type: "spring", stiffness: 300, damping: 20 }`. Import from `lib/motion.ts`.
**Background:** 22px notebook grid 3–4% opacity. DoodleBackground deferred to Phase 10.

## 4. THE 10 FLOWS
Health · Sports · Nutrition · Reading · Music · Academic · Work · Projects · People · Money
Each at `/flow/[name]` — list view · stats · add-entry form

## 5. KEY FILES
```
app/(auth)/login · signup
app/(dashboard)/layout · page · flow/[10 flows]
app/api/brain-dump/route.ts · api/transcribe/route.ts
components/ui/DashboardShell · TopBar · Sidebar · Icons
components/brain-dump/BrainDumpModal · BrainDumpConfirm · BrainDumpSkeleton
lib/supabase/client · server · middleware
lib/prompts/brainDumpParser.ts
lib/actions/saveBrainDump.ts
types/brainDump.ts
styles/globals.css
```

## 6. DB SCHEMA (all tables have RLS, user_id → auth.users)
```
workout_logs:   id, user_id, date, type, duration, notes
exercise_sets:  id, workout_id, exercise_name, weight, reps, sets
nutrition_logs: id, user_id, date, meal_name, protein, calories, meal_type
books:          id, user_id, title, author, status, genre, rating, notes, started_at, finished_at
songs:          id, user_id, name, artist, type, mood, link
expenses:       id, user_id, date, description, amount, category
journal_entries:id, user_id, date, mood, text, gratitude, tag, photos[]
people:         id, user_id, name, relationship, dob, contact, notes  [UNIQUE user_id+name]
interactions:   id, user_id, person_id, date, note
academic_logs:  id, user_id, course, assignment, notes, date
work_logs:      id, user_id, date, notes, wins, blockers
project_logs:   id, user_id, project_name, milestone, notes, date
brain_dumps:    id, user_id, raw_text, parsed_json, confirmed_at
eod_reviews:    id, user_id, date, mood, note, signed_at, recurring_tasks[], memory_notes[]
goals:          id, user_id, text, flow, target_date, completed
todos:          id, user_id, text, due_date, completed, flow
pinned_notes:   id, user_id, text, updated_at
```

## 7. BUILD ORDER
- [x] Phase 1: Auth + routing
- [x] Phase 2: App shell + design system
- [x] Phase 3: Brain Dump (modal · Whisper · Claude parser · confirm screen · Supabase save)
- [x] Brain Dump voice pipeline + cleaning (Whisper vocab hints · /clean · /corrections · live waveform)
- [x] Confirm screen Q&A panel (combined cards · suggestion engine · AI estimates · body stats · do later)
- [x] Activity Calendar month view (28-day circle grid · DayModal · 10-table data layer)
- [x] Goals + Todo + Pinned Note widgets (tables · parser · save handlers)
- [x] Dashboard layout restructure (greeting · KPI row · calendar · Quick Glance)
- [x] Health Flow (/flow/health — stats + entry list)
- [x] EOD Sign-off (eod_reviews table · unsigned days panel · full day review screen)
- [x] Nutrition Flow (/flow/nutrition — KPI, meal breakdown, macros, water tracker)
- [x] Reading Flow (/flow/reading — KPI, current book spotlight, book list by status)
- [x] Sports Flow (/flow/sports — KPI, sessions, sport breakdown bars)
- [x] Work Flow (/flow/work — KPI, log cards, wins streak)
- [x] How to Use page (/how-to-use — standalone fullscreen, 8 tabs, ComponentPreview)
- [x] Focus Note widget wired to pinned_notes
- [x] Quick Glance server-side fetch (eliminated 19s post-hydration waterfall)
- [ ] Music Flow · Money Flow · Journal Flow
- [ ] People Flow · Academic Flow · Projects Flow
- [ ] Flow toggle settings (Phase 6)
- [ ] Vercel deploy + PWA + DoodleBackground (Phase 7)

## 8. SESSION PROTOCOL
**Start:** CLAUDE.md → `graphify query` graph first → context.md → relevant skill → state task in one line.
**End:** commit → update context.md (global rules handle this automatically).

## 9. CONTEXT NAVIGATION
1. ALWAYS query the knowledge graph (`graphify-out/graph.json`) before reading raw files.
2. Only read raw files if the graph answer is insufficient or Slok explicitly says so.

