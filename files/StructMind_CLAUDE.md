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
Dark mode only. Clean, structured, high-contrast. Feels like a premium product — not a side project. Every screen should look like it belongs in the App Store. Inspired by GoodNotes dark mode — tight grid, dense information, no wasted space. Quality lives in the details — every surface, every interaction, every doodle.

### Personality
- Dark coffee brown base with subtle gradient — warm, grounded, not cold or sterile
- Fine notebook grid overlay (20–24px cells) — GoodNotes-style graph paper, barely visible
- Dynamic doodle layer — hand-drawn SVG art that reacts to the user's logged data
- Linen/fabric texture on card surfaces — refined, premium, never flat
- Layered depth — cards visibly lift off the background with directional shadows
- Tactile interactions — buttons and cards respond to hover with scale + glow
- No emojis anywhere — ever. Use clean flat SVG symbols or geometric unicode only
- Information density is a feature — pack data tightly, every pixel earns its place
- Data visualizations are a design feature, not an afterthought — make them beautiful

### Background Treatment
```
Background base:       #1A1208  — deep coffee brown
Background gradient:   linear-gradient(135deg, #1A1208 0%, #110E07 60%, #1C1510 100%)

Grid overlay:          SVG notebook grid, 3–4% opacity, color #C8B89A
                       Cell size: 20–24px — fine, tight lines. NOT large squares.
                       Reference: GoodNotes dark mode. Subtle enough to feel like paper texture.

Doodle layer:          Dynamic SVG hand-drawn art, 4–7% opacity, color #C8B89A
                       Global background: reacts to all Flows combined
                       Individual Flow pages: more intense (7–10% opacity), Flow-specific art
                       Art is always line-work only — no fills, no color
                       Never interferes with content — always behind everything
                       See Dynamic Doodle System section below for full spec

Noise/grain overlay:   SVG feTurbulence filter, 2–3% opacity — breaks up flat surfaces subtly

Surface (cards):       #221A0F + linen texture overlay
Surface elevated:      #2C2216 + linen texture overlay  — modals, popovers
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
Display/Headings:      Cormorant Garamond (Google Fonts) — elegant, editorial, not stretched
Body:                  DM Sans (Google Fonts) — clean, readable, compact
Mono/labels:           DM Mono (Google Fonts) — data values, timestamps, code
Doodle handwriting:    Caveat + Kalam (Google Fonts) — varying weights for lyric/quote doodles

Heading sizes:         clamp(24px, 3.5vw, 44px) — never oversized
Body size:             13–14px — compact, dense
Label size:            10–11px, letter-spacing 0.15em, uppercase
Line height:           1.4 body, 1.1 headings
Weights:               Cormorant 600 display, DM Sans 400/500 body — never above 600
Never use:             Inter, Roboto, Arial, system-ui — generic and stretched
```

### Spacing & Radius — Density First
```
Philosophy:            Dense layout. GoodNotes-inspired. No large empty zones.
Border radius:         8px default, 12px cards, 16px modals, 20px pills/badges
Card padding:          12px — tighter than standard
Page gutters:          16px mobile, 24px desktop
Card gap:              8px
Element gap:           6px inside cards
Max content width:     1200px — use full width, never narrow centered columns
Avoid:                 Hero sections, excessive whitespace, centered narrow text blocks
```

### Depth & Shadow System
```
Philosophy:            Cards must visibly lift off the background. Depth is real, not decorative.
                       Shadows are directional (light source from top-left). Layered surfaces.

Background:            #1A1208 — z-index 0
Cards (resting):       box-shadow: 0 2px 8px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.3)
                       — cards sit noticeably above background
Cards (hover):         box-shadow: 0 8px 24px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.4)
                       + transform: translateY(-2px) scale(1.015)
                       — cards visibly lift on hover
Modals/elevated:       box-shadow: 0 16px 48px rgba(0,0,0,0.7), 0 4px 16px rgba(0,0,0,0.5)
Inner shadow on cards: inset 0 1px 0 rgba(255,255,255,0.04) — subtle top highlight
```

### Linen Texture — Card Surfaces
```
Method:                SVG feTurbulence noise filter applied as pseudo-element overlay
Opacity:               6–8% — visible enough to feel textured, never distracting
Pattern:               Fine woven linen grain — horizontal bias, warm tone
Application:           Applied to all .card and .surface elements via ::after pseudo-element
                       position: absolute, inset: 0, pointer-events: none, z-index: 1
Color:                 #C8B89A at low opacity — warm, matches the coffee brown base
Reference:             Premium notebook cover texture. Refined. Never rough or noisy.
```

### Interaction System — Tactile UI
```
Philosophy:            Every interactive element must feel pressable and alive. No flat clicks.

Buttons (primary):
  Resting:             coral fill, subtle inner shadow, 1px border top highlight
  Hover:               scale(1.03), brightness +8%, box-shadow glow in coral at 25% opacity
  Active/press:        scale(0.97), shadow collapses — feels physically pressed
  Transition:          all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1) — slight spring

Buttons (secondary/ghost):
  Hover:               border brightens to border-emphasis, background tints to surface2
  Active:              scale(0.97)

Cards:
  Hover:               translateY(-2px) scale(1.015), shadow deepens, border brightens
  Transition:          all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)

Links/icon buttons:
  Hover:               color brightens to text-primary, scale(1.05)

Focus states:          Always visible — teal outline 2px, offset 2px. Never remove focus rings.
No emojis:             EVER. Use inline SVG icons or geometric unicode symbols only.
```

### Icons — SVG Only
```
Rule:                  No emojis. No icon libraries (no FontAwesome, no Heroicons).
                       Build all icons as minimal inline SVG — 2–4 paths max, geometric.
Style:                 Flat, 1–2 color, stroke-based (not filled). strokeWidth: 1.5px.
Size:                  16px default, 20px for nav, 12px for labels
Colors:                Use accent colors per Flow category, or text-secondary for neutral icons
Examples:
  Health:              Simple heartbeat line SVG
  Nutrition:           Minimal fork/plate geometry
  Money:               Simple upward trend line
  Reading:             Open book — two diagonal lines
  Music:               Single music note — stem + flag
  Brain Dump:          Pencil tip SVG — 3 lines
  Nav/close/add:       Pure geometric — X, +, →, ←
```

### Component Rules
```
Buttons:     Filled coral (primary), ghost border (secondary). No pill buttons on desktop.
             Both get full interaction system treatment above.
Cards:       surface bg + linen texture + border-subtle + 12px radius + depth shadow
             Hover: lift + scale + shadow deepen
Inputs:      Dark bg, border-subtle, teal focus ring (2px glow), DM Sans font
Charts:      Chart color array in order. Solid fills 80% opacity. No bar gradients.
             Chart canvas has subtle grid lines at 10% opacity in border color.
Empty:       Always icon (SVG) + one line — never blank space
Loading:     Skeleton loaders only — never spinners. Skeleton uses surface2 + shimmer animation.
Layout:      3–4 column grids on desktop. Dense. Full width up to 1200px max.
```

### Dynamic Doodle System
```
Concept:     Background SVG art layer that reflects the user's actual logged life.
             Purely decorative — line art only, low opacity, never interferes with content.
             This is a detail feature — quality over quantity. Subtle but high craft.

Placement:
  Global bg:           All Flow doodles combined, randomized positions, 4–7% opacity
  Flow pages:          Only that Flow's doodle set, higher opacity (7–10%), more dense

Rendering:
  - SVG elements absolutely positioned in a fixed background layer
  - Randomized position, rotation (±15°), scale (0.8–1.2x) per session
  - Never overlap main content areas — respect content z-index
  - Fade in on page load: opacity transition 1.5s ease

Art style:
  - Thin single-stroke line art — strokeWidth 1–1.5px
  - No fills. No color. Monochrome #C8B89A only.
  - Hand-drawn aesthetic — slight path wobble, not perfectly geometric
  - Think: architect's sketch pad, not clip art

Doodle library — by Flow/category:

SPORTS FLOW:
  Basketball:    Court diagram (key + arc), ball cross-section circles, player silhouette
  Cricket:       Wicket stumps, bat outline, pitch rectangle
  Soccer:        Goal post, ball pentagon pattern, field arc
  Table Tennis:  Table outline (top-down), paddle silhouette, ball trajectory arc
  Pool/Billiards: Table outline, cue stick, triangle rack, ball cluster
  Swimming:      Lane lines, swimmer silhouette mid-stroke, wave form
  Hiking:        Mountain ridge line, trail path, compass rose, elevation profile

HEALTH FLOW:
  Gym:           Barbell with plates, dumbbell, pull-up bar, kettlebell silhouette
  General:       Heartbeat/ECG line, simple human figure in motion

MUSIC FLOW:
  General:       Single music note, staff lines (5 lines), vinyl record circles
  Post Malone:   Star face tattoo dots (abstract), microphone
  Khalid:        Microphone silhouette, equalizer bars
  Morgan Wallen: Guitar outline (country aesthetic), hat silhouette
  Shawn Mendes:  Acoustic guitar outline, single note
  Arijit Singh:  Sitar outline, treble clef
  Bollywood:     Film strip outline, classical note patterns
  Tate McRae/Taylor Swift: Piano keys strip, treble clef, star scatter
  Myles Smith/Alex Warren/Shaboozy: Microphone, headphone outline
  Lyrics:        Handwritten lyric fragments in Caveat/Kalam font, varying sizes
                 Placed at low opacity, rotated slightly, scattered across background

READING FLOW:
  General:       Open book outline, bookmark, reading glasses
  Rich Dad Poor Dad: Coin stack, simple house outline, $ symbol (geometric)
  The Go-Giver:  Handshake outline, upward arrow
  Psychology of Money: Simple graph line, brain outline
  Self-improvement: Upward staircase, simple target/bullseye
  Non-fiction:   Stacked books side view

PERSONAL PROJECTS:
  Painting/Art:  Canvas on easel outline, paintbrush, palette circles
  Sketching:     Pencil outline, loose sketch marks

PEOPLE FLOW:
  General:       Simple connected node graph (social network), two figure silhouettes

TRAVEL (from journal/notes):
  Landmarks:     Eiffel Tower outline, Colosseum arc, Burj Khalifa, Empire State (detect from entries)
  General:       Compass rose, map pin, airplane silhouette, passport stamp circle

PETS:
  Dog:           Simple dog silhouette — sitting pose
  Cat:           Simple cat silhouette — seated

SHOWS/MOVIES/GAMES (from journal/people notes):
  General:       Film clapperboard, game controller outline, TV/screen outline
  Quotes:        Handwritten quote fragments in Caveat font, scattered, very low opacity

Implementation notes:
  - Doodle set is determined by scanning recent Flow entries (last 30 days)
  - If no relevant entries exist, fall back to generic geometric construction lines
  - Library stored in /lib/doodles/ as individual SVG path strings
  - Background component: /components/ui/DoodleBackground.tsx
  - Accepts prop: activeFlows[] — array of flow names with recent activity
  - Re-renders on route change to show relevant doodles per page
  - Performance: SVGs are static strings, no animation, minimal DOM nodes
```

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
