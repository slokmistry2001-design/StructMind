# CLAUDE.md — StructMind
> From Scramble to Structure
> Last updated: March 2026

---

## 1. WHO I AM

**Name:** Slok Falgun Mistry
**DOB:** June 9, 2001
**Born:** Baltimore, MD
**Raised:** Ahmedabad, India
**Currently:** Frisco, Texas

**Day job:** Clinical & Operations Manager at Seva Medcare (pain management clinics, TX + OK)
**Education:** Executive MHA, George Washington University (online, in progress)
**Side mission:** Building FWIU (From What I Understand) — a content/media brand

**Who I am as a person:**
- Highly curious, highly adaptable, high energy
- Love art, music, sports (basketball, cricket, soccer)
- Care deeply about design — everything must look professional and intentional
- Resilient, spontaneous, data-driven
- Love travelling and seeing trends
- Building my own empire long-term

**How I communicate:**
- Direct. No fluff.
- If I use a new term or make a claim, explain it briefly the first time
- I'll ask for explanations when I need them — don't over-explain unsolicited
- I respond well to evidence and logic, not just assertions

---

## 2. WHAT STRUCTMIND IS

**StructMind** is a personal life operating system — a private, AI-powered web app that turns a daily brain dump into structured, visual, trackable data across every area of life.

**Tagline:** From Scramble to Structure

**Core value proposition (in order):**
1. **AI Brain Dump** — one text input, everything gets routed automatically to the right Flow
2. **Visualization** — beautiful, high-quality data charts and trackers that give real perspective
3. **Modularity** — users can show/hide Flows based on what they need (built for future monetization)

**Future vision:** A product others can use. Not just a personal tool. Build it like a product from day one.

---

## 3. ARCHITECTURE & TECH STACK

**Frontend:** Next.js 14 (App Router)
**Styling:** Tailwind CSS
**Database:** Supabase (PostgreSQL + file storage for photos/uploads)
**Auth:** Supabase Auth
**AI layer:** Anthropic Claude API (claude-sonnet-4-20250514)
**Deployment:** Vercel
**Version control:** GitHub

**Key accounts already set up:** GitHub ✓ Vercel ✓ Supabase ✓

**Device targets:**
- Mobile first (iPhone — daily use)
- Desktop second (Mac — setup and deep review)
- Must work perfectly on both — responsive at every breakpoint

---

## 4. DESIGN SYSTEM

### Philosophy
Dark mode only. Clean, structured, high-contrast. Feels like a premium product — not a side project. Every screen should look like it belongs in the App Store.

### Personality
- Dark coffee brown base with a subtle gradient — warm, grounded, not cold or sterile
- Background has a very subtle, low-opacity notebook grid overlay — like graph paper under the surface
- Hand-drawn construction line sketches and doodle art layered into the background at near-invisible opacity — structural, not decorative noise
- Rich dark surfaces with depth through subtle borders and layering
- Data visualizations are a design feature, not an afterthought — make them beautiful

### Background Treatment
```
Background base:       #1A1208  — deep coffee brown
Background gradient:   linear-gradient(135deg, #1A1208 0%, #110E07 60%, #1C1510 100%)
Grid overlay:          SVG notebook grid, ~5% opacity, color #C8B89A — subtle warm grid lines
Doodle layer:          SVG hand-drawn construction lines / sketches, 3–6% opacity, color #C8B89A
                       Applied as a fixed background layer, never interferes with content
Surface (cards):       #221A0F  — slightly lifted coffee brown
Surface elevated:      #2C2216  — for modals, popovers
Border subtle:         #332818  — default borders
Border emphasis:       #4A3C28  — hover/active borders
```

### Color Palette
```
Accent — Coral:        #C4614A  — desaturated coral (primary CTA, alerts)
Accent — Teal:         #3D9E8C  — desaturated teal (health, success states)
Accent — Cyan:         #4BA8B8  — muted cyan (data, links)
Accent — Grass:        #6A9E52  — desaturated green (money, goals)
Accent — Amber:        #B8893A  — muted amber (warnings, streaks)

Text primary:          #F0EFEA  — warm white
Text secondary:        #8A8990  — muted
Text tertiary:         #55545A  — very muted, labels

Chart colors (in order): #C4614A, #3D9E8C, #4BA8B8, #6A9E52, #B8893A, #8B6DB8
```

### Typography
```
Font: Inter (Google Fonts)
Headings: 500 weight
Body: 400 weight
Labels/captions: 400, text-tertiary
Never use font-weight above 600
```

### Spacing & Radius
```
Border radius: 10px default, 14px for cards, 20px for pills/badges
Padding: 16px inside cards, 20px page gutters on mobile, 32px on desktop
Gap: 12px between cards, 8px between elements inside cards
```

### Component Rules
- Buttons: filled (coral accent) for primary, ghost (border only) for secondary. No rounded pill buttons on desktop.
- Cards: `background: surface`, `border: 1px solid border-subtle`, `border-radius: 14px`
- Inputs: dark background, subtle border, teal focus ring
- Charts: always use the chart color array in order. No gradients on bars — solid fills at 80% opacity.
- Empty states: always show an icon + one line of context, never just blank space
- Loading states: skeleton loaders, never spinners

---

## 5. THE FLOWS (MODULES)

Each section of the app is called a **Flow**. Flows are modular — users can enable/disable them. Build each as a self-contained module.

### Current Flows (v1 scope):
| Flow | Description | Key data |
|------|-------------|----------|
| **Health Flow** | Gym, weight, sleep, steps, body stats | Workout logs, exercise PRs, weight trend, sleep avg |
| **Sports Flow** | Basketball, cricket, soccer sessions | Session logs, performance notes |
| **Nutrition Flow** | Meals, protein, calories, macros | Daily protein tracker, 7-day chart, meal log |
| **Reading Flow** | Books — want to read, reading, finished | Rich notes per book, ratings, genre, key takeaways |
| **Music Flow** | Songs, playlists, albums by mood | Mood categories, Spotify links, listening log |
| **Academic Flow** | GWU coursework, notes, progress | Course tracker, assignment notes, grade log |
| **Work Flow** | Seva ops notes, wins, blockers | Daily work log, project notes |
| **Personal Projects Flow** | FWIU, StructMind, side builds | Project status, milestones, content calendar |
| **People Flow** | Everyone in life — contacts, context, notes | Contact cards, relationship notes, interaction log |
| **Money Flow** | Expenses, categories, trends | Daily expense log, category breakdown, month-over-month |

### Flow rules:
- Each Flow has its own route: `/flow/health`, `/flow/reading`, etc.
- Flows can be toggled on/off in Settings
- Each Flow has: a list/log view, a stats/chart view, and an add-entry form
- All Flows receive data from the AI Brain Dump automatically

---

## 6. AI BRAIN DUMP — THE CORE FEATURE

This is the primary value of StructMind. Everything else serves this.

### How it works:
1. User opens the Brain Dump input (accessible from any screen via floating button or home)
2. Types freely in plain English — no formatting required
3. Claude API reads the input and extracts structured data
4. A confirmation screen shows what was detected and where it will be routed
5. User approves (one tap) → all data saved to the correct Flows simultaneously

### Example input:
```
"Went to the gym, did bench 185x5, squat 225x3. Had chicken and rice for lunch, about 50g protein. 
Finished chapter 4 of The Hard Thing. Spent $18 on coffee and lunch. Feeling tired, slept 6 hours. 
Had a good call with Dr. Patel about the RPM program."
```

### Expected extraction:
```json
{
  "health": { "workout": "Gym", "exercises": [{"name": "Bench Press", "weight": 185, "reps": 5}, {"name": "Squat", "weight": 225, "reps": 3}], "sleep": 6 },
  "nutrition": { "meals": [{"name": "Chicken and rice", "protein": 50, "type": "Lunch"}] },
  "reading": { "book_progress": "The Hard Thing — chapter 4 completed" },
  "money": { "expenses": [{"desc": "Coffee and lunch", "amount": 18, "category": "Eating out"}] },
  "journal": { "mood": "tired", "note": "Good call with Dr. Patel about RPM program" },
  "people": { "mentioned": ["Dr. Patel"], "context": "Call about RPM program" }
}
```

### Parser rules:
- Extract confidently, flag ambiguous items for user review
- Never silently drop data — if unsure, include it in a "Review" section
- Output must be valid JSON — no prose in the extraction response
- People mentioned by name should auto-log to People Flow
- System prompt for parser lives in `/lib/prompts/brainDumpParser.ts`

---

## 7. FILE STRUCTURE

```
structmind/
├── CLAUDE.md                    ← this file
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx           ← sidebar + nav shell
│   │   ├── page.tsx             ← home dashboard
│   │   └── flow/
│   │       ├── health/page.tsx
│   │       ├── sports/page.tsx
│   │       ├── nutrition/page.tsx
│   │       ├── reading/page.tsx
│   │       ├── music/page.tsx
│   │       ├── academic/page.tsx
│   │       ├── work/page.tsx
│   │       ├── projects/page.tsx
│   │       ├── people/page.tsx
│   │       └── money/page.tsx
│   └── api/
│       ├── brain-dump/route.ts  ← AI parsing endpoint
│       └── flows/[flow]/route.ts
├── components/
│   ├── ui/                      ← base components (Button, Card, Input, Badge)
│   ├── charts/                  ← reusable chart components
│   ├── flows/                   ← per-flow components
│   └── brain-dump/              ← brain dump UI + confirmation
├── lib/
│   ├── supabase/                ← db client + queries
│   ├── prompts/
│   │   └── brainDumpParser.ts  ← Claude API prompt
│   └── utils/
├── styles/
│   └── globals.css              ← Tailwind base + CSS variables
└── types/
    └── index.ts                 ← all TypeScript types
```

---

## 8. DATABASE SCHEMA (Supabase)

```sql
-- Users (handled by Supabase Auth)

-- Flow entries — one table per flow
workout_logs:     id, user_id, date, type, duration, notes, created_at
exercise_sets:    id, workout_id, exercise_name, weight, reps, sets
nutrition_logs:   id, user_id, date, meal_name, protein, calories, meal_type
books:            id, user_id, title, author, status, genre, rating, notes (text), started_at, finished_at
songs:            id, user_id, name, artist, type, mood, link
expenses:         id, user_id, date, description, amount, category
journal_entries:  id, user_id, date, mood, text, gratitude, tag, photos (array)
people:           id, user_id, name, relationship, dob, contact, address, notes, background
interactions:     id, user_id, person_id, date, note
academic_logs:    id, user_id, course, assignment, notes, date
work_logs:        id, user_id, date, notes, wins, blockers
project_logs:     id, user_id, project_name, milestone, notes, date

-- Brain dump log
brain_dumps:      id, user_id, raw_text, parsed_json, confirmed_at, created_at
```

---

## 9. CLAUDE CODE RULES (HARD)

1. **Never delete data or drop database columns** — ask first, always
2. **Never change the schema** without explicitly being asked
3. **Save all progress** — commit to git after every working feature
4. **One task at a time** — complete and test before moving to next
5. **Mobile first** — every component must work on 375px width minimum
6. **No over-engineering** — build the simplest thing that works, optimize later
7. **Run it** — don't ask if you should run commands, just run them
8. **No explanations unless asked** — build fast, I'll ask if I need context
9. **If blocked** — state the exact blocker in one sentence, propose a solution, wait
10. **Token efficiency** — read only the files relevant to the current task

---

## 10. SESSION PROTOCOL

**Start of every session:**
- Read this CLAUDE.md
- Read the handoff note if one exists at `/notes/last-session.md`
- State in one line: what you understand the current task to be

**End of every session:**
- Write a handoff note to `/notes/last-session.md`:
  - What was completed
  - Current state of the app
  - Exact next task
  - Any blockers or decisions pending

**If context gets long:**
- Summarize what's been done into the handoff note
- Start a new session

---

## 11. BUILD ORDER (reference)

- [x] Phase 0: This CLAUDE.md + design system + schema
- [ ] Phase 1: Supabase setup + auth + basic routing
- [ ] Phase 2: App shell (nav, layout, dark theme applied)
- [ ] Phase 3: Brain Dump input + Claude API parser (core feature first)
- [ ] Phase 4: Health Flow + Nutrition Flow
- [ ] Phase 5: Reading Flow + Music Flow
- [ ] Phase 6: Money Flow + Journal
- [ ] Phase 7: People Flow + Academic + Work + Projects
- [ ] Phase 8: Home dashboard + insights
- [ ] Phase 9: Flow toggle settings (show/hide)
- [ ] Phase 10: Deploy to Vercel + PWA (add to home screen)

---

## 12. WHAT SUCCESS LOOKS LIKE

**v1 done means:**
- I open the app, type a brain dump, and it correctly routes data to the right Flows
- I can view my data in each Flow with at least one chart
- It works on my phone and looks premium
- My data persists — nothing is lost between sessions

**Not in v1:**
- Social features
- Multiple users
- Monetization logic
- Advanced AI insights (weekly summaries, etc.)
- Flow sharing

---

*This file is the source of truth. When in doubt, refer to it.*
