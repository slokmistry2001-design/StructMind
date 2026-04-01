# CLAUDE.md — StructMind
> From Scramble to Structure
> Last updated: March 2026

## 1. WHAT THIS APP IS
StructMind is a personal life OS. An AI brain dump routes free text into structured data across 10 modules called Flows. Personal use first, then sell as a product.

Stack: Next.js 14 App Router · Tailwind CSS · Supabase (PostgreSQL + Auth) · Claude API (claude-sonnet-4-20250514) · Vercel · GitHub
Devices: Mobile first (375px min) · Desktop second (1024px+)

## 2. WORKFLOW RULES — ALWAYS FOLLOW
1. Read the relevant skill before every task: plan-feature before planning, build-feature before coding, resume-build after any interruption.
2. One step at a time. Never build more than one plan step per response.
3. Plan before coding. Never write code without a confirmed plan.
4. Commit after every step: git add -A && git commit -m "Step X: [description]"
5. Never drop DB columns or delete data without explicit confirmation.
6. Prefer str_replace edits over full file rewrites.
7. No explanations unless blocked. If blocked, state the blocker in one sentence and propose a fix.

## 3. DESIGN RULES — HARD
Colors (use as CSS variables — never hardcode):
--bg: #1A1208 | --surface: #221A0F | --surface2: #2C2216
--border: #332818 | --border2: #4A3C28
--coral: #C4614A | --teal: #3D9E8C | --cyan: #4BA8B8
--grass: #6A9E52 | --amber: #B8893A | --purple: #8B6DB8
--text: #F0EFEA | --text2: #8A8990 | --text3: #55545A

Typography: Cormorant Garamond (display) · DM Sans (body) · DM Mono (labels) · Caveat (doodles)
Inter is banned. Never use it.

Never: emoji anywhere · font-weight above 600 · spinners (use skeleton loaders)
Always: mobile first · linen texture on cards · depth shadows · SVG icons only · tactile hover/press states

Cards: background surface + linen texture (SVG feTurbulence 6-8% opacity) + box-shadow: 0 2px 8px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)
Card hover: translateY(-2px) scale(1.015) + shadow deepens
Buttons: hover scale(1.03) + coral glow · press scale(0.97)
Transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)
Background: 22px notebook grid at 3-4% opacity + dynamic SVG doodle layer at 4-7% opacity

## 4. THE 10 FLOWS
Health · Sports · Nutrition · Reading · Music · Academic · Work · Projects · People · Money
Each at /flow/[name] — list view · stats view · add-entry form

## 5. FILE STRUCTURE
app/(auth)/login · signup
app/(dashboard)/layout · page · flow/[10 flows]
app/api/brain-dump · flows/[flow]
components/ui/ — Button, Card, Input, DoodleBackground
components/charts/ · flows/ · brain-dump/
lib/supabase/ · lib/prompts/brainDumpParser.ts · lib/utils/
styles/globals.css · types/index.ts
skills/plan-feature/SKILL.md · build-feature/SKILL.md · resume-build/SKILL.md

## 6. DATABASE SCHEMA
workout_logs: id, user_id, date, type, duration, notes, created_at
exercise_sets: id, workout_id, exercise_name, weight, reps, sets
nutrition_logs: id, user_id, date, meal_name, protein, calories, meal_type
books: id, user_id, title, author, status, genre, rating, notes, started_at, finished_at
songs: id, user_id, name, artist, type, mood, link
expenses: id, user_id, date, description, amount, category
journal_entries: id, user_id, date, mood, text, gratitude, tag, photos
people: id, user_id, name, relationship, dob, contact, notes
interactions: id, user_id, person_id, date, note
academic_logs: id, user_id, course, assignment, notes, date
work_logs: id, user_id, date, notes, wins, blockers
project_logs: id, user_id, project_name, milestone, notes, date
brain_dumps: id, user_id, raw_text, parsed_json, confirmed_at, created_at

## 7. BRAIN DUMP PARSER
Model: claude-sonnet-4-20250514 — never change this.
Returns JSON only — no prose. File: /lib/prompts/brainDumpParser.ts

## 8. BUILD ORDER
- [x] Phase 0: CLAUDE.md + design system + schema
- [x] Phase 1: Supabase + auth + routing
- [x] Phase 2: App shell + design system + SVG icons + base components
- [ ] Phase 3: Brain Dump + Claude API parser
- [ ] Phase 4: Health + Nutrition Flows
- [ ] Phase 5: Reading + Music Flows
- [ ] Phase 6: Money + Journal
- [ ] Phase 7: People + Academic + Work + Projects
- [ ] Phase 8: Home dashboard
- [ ] Phase 9: Flow toggle settings
- [ ] Phase 10: Vercel deploy + PWA

## 9. SESSION PROTOCOL
Start: Read CLAUDE.md → read context.md → read relevant skill → state current task in one line.
End: Commit all work → update context.md with what was done and exact next task.
