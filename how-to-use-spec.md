# How to Use Page — Full Spec

> Primary audience: Friends & family (non-technical)
> Tone: Warm & casual — "Here's the deal..." · "Super easy, just talk"
> Goal: A user understands what StructMind is, how to use it, and what every section means in under 5 minutes.

---

## Route & File Structure

```
app/how-to-use/page.tsx              — main page (server component)
app/how-to-use/layout.tsx            — no sidebar on this page (fullscreen)
components/how-to-use/
  TabNav.tsx                         — desktop vertical tab bar + mobile horizontal strip
  TabContent.tsx                     — content router
  sections/
    StartHere.tsx
    BrainDump.tsx
    Dashboard.tsx                    — dashboard widgets explainer
    Flows.tsx                        — 10 flows overview
    EodSignoff.tsx
    Sidebar.tsx                      — nav explainer
    Settings.tsx
    Tutorial.tsx                     — interactive walkthrough
    Tips.tsx                         — FAQ + quick tips
  FeatureCard.tsx                    — reusable explainer card with illustration slot
  Screenshot.tsx                     — wrapped <img> with border + caption
  Illustration.tsx                   — inline SVG illustrations
  TutorialStep.tsx                   — single step overlay component
  TutorialProgress.tsx               — dots/bar showing walkthrough progress
lib/tutorial.ts                      — progress state (localStorage) + step definitions
```

Add sidebar link at top of sidebar: "How to Use" with book-open icon, coral accent when hovered. Always visible, not a flow — sits in its own section at the bottom of the sidebar above the user avatar.

---

## Layout — Desktop (≥1024px)

```
┌─────────────────────────────────────────────────────────────────┐
│  [Back to Dashboard]         How to Use StructMind              │
│                              ────────────                       │
├──────────────────┬──────────────────────────────────────────────┤
│                  │                                              │
│  TAB NAV         │  CONTENT AREA                                │
│  (vertical)      │  (scrollable)                                │
│                  │                                              │
│  ● Start Here    │  [Section title — Cormorant 32px]            │
│  ○ Brain Dump    │  [Subtitle / intro sentence]                 │
│  ○ Dashboard     │                                              │
│  ○ Flows         │  [Content blocks — cards, screenshots,       │
│  ○ EOD Sign-off  │   illustrations, step-by-steps]              │
│  ○ Sidebar       │                                              │
│  ○ Settings      │  [Prev: X]              [Next: Y →]          │
│  ○ Tutorial      │                                              │
│  ○ Tips & FAQ    │                                              │
│                  │                                              │
│  240px           │  flex: 1, max-width 820px, centered          │
└──────────────────┴──────────────────────────────────────────────┘
```

- Tab nav: sticky, vertical, 240px wide
- Active tab: coral left border (2px) + surface-elevated background + coral text
- Hover: text-primary color
- Each tab item: icon (16px) + label (14px DM Sans) + optional small progress dot if completed

## Layout — Mobile (≤768px)

```
┌──────────────────────────────────────────┐
│  [← Back]    How to Use                  │
├──────────────────────────────────────────┤
│  [●Start][○Dump][○Dash][○Flows][○EOD]... │ ← horizontal scroll
├──────────────────────────────────────────┤
│                                          │
│  CONTENT (stacked)                       │
│                                          │
│  Content blocks...                       │
│                                          │
│  [Prev]              [Next →]            │
└──────────────────────────────────────────┘
```

- Horizontal scroll tab strip, sticky top
- Tap any tab to jump
- Content scrolls below

---

## Section 1 — Start Here (landing tab)

### Hero block
Large Cormorant Garamond headline: **"Hey — welcome to StructMind."**
Subtitle (Caveat, tertiary color): *"From scramble to structure, one dump at a time."*

### What is this? (short answer)
Warm, casual tone. 3-4 sentences max.

> "StructMind is your personal life tracker — but smarter. Instead of opening ten different apps to log your workout, meal, book, and expense, you just **talk** or **type** everything into one place called Brain Dump. We figure out what goes where."

### 3-column "How it works"
Three illustrated cards side by side (stack on mobile):

1. **You talk (or type)** — illustration: microphone with sound waves
   > "Tell us about your day. 'Did legs for 45 min, had 3 eggs for breakfast, read 20 pages of Atomic Habits.' Whatever pops into your head."

2. **We organize it** — illustration: sorting arrows into folders
   > "Our AI sorts what you said into the right category — health, nutrition, reading, whatever. You review it before it saves."

3. **Your life, visualized** — illustration: small chart/graph
   > "See patterns over time. Track streaks. Spot what's working. Show up for yourself."

### Big CTA at bottom
A big coral-bordered card: **"Start the 2-minute walkthrough →"** → links to Tutorial tab and auto-starts tour.

---

## Section 2 — Brain Dump (the core feature)

### Headline
**"This is the main thing. Everything starts here."**

### What it does
Warm explainer, 2 paragraphs:
> "Click the coral Brain Dump button on your dashboard. A popup opens. Hit the microphone and just talk — about anything. Your workout, what you ate, a book you started, a person you met, money you spent."
>
> "When you're done, we show you what we heard, broken into cards. You tap through each card, make small corrections if needed, and hit Save. That's it. Everything gets filed to the right flow automatically."

### Screenshot section
User uploads a screenshot of the Brain Dump modal. Display it in `<Screenshot>` component with:
- Border: 1px var(--border-emphasis)
- Subtle shadow
- Caption below (DM Mono 10px, tertiary): "The Brain Dump modal — voice or text, your choice"

### 3-step walkthrough (illustrated)
Numbered 1-2-3 with small inline illustrations:

**1. Open Brain Dump**
Illustration: coral button with cursor
> "Coral button on your dashboard, or press the floating mic anywhere in the app. Works on mobile too."

**2. Talk or type**
Illustration: speech bubble with waveform
> "Ramble. Seriously. 'Just got back from basketball, drank three waters, spent $12 on lunch, still need to email Mom.' We handle the mess."

**3. Confirm your entries**
Screenshot placeholder: confirm screen
> "We show you each thing we heard as its own little card. Tap a card, fix anything wrong, hit save. Done."

### "What can I Brain Dump?" examples grid
6 example chips showing real phrases users can say:
- "Did 30 min treadmill, felt good"
- "Read 15 pages of the new Murakami"
- "Lunch was chicken wrap, maybe 600 cal"
- "Mom called, caught up for an hour"
- "Spent $42 at Target on groceries"
- "Remember to submit MHA assignment Friday"

Each chip: DM Mono 11px, surface background, border subtle, coral quote marks on either side.

### Voice tips callout
A warm, casual box:
> **Pro tip:** "Talk like you'd tell a friend. You don't need to say 'log a workout' — just say 'did legs today, went hard.' We figure it out."

---

## Section 3 — Your Dashboard (widget-by-widget)

### Headline
**"Your dashboard is Home Base."**
Subtitle: *"Every widget has a purpose. Here's what each one does."*

### Full dashboard screenshot at top
Annotated screenshot with colored callout dots (1-6) pointing to each widget, matching the sections below.

### Widget cards (one per widget)
Each widget gets a `<FeatureCard>` block:

#### KPI Strip
- Screenshot: close-up of the 4 KPI cards
- Headline: **"KPI Strip"** (top of dashboard, 4 cards)
- What it shows: "Your streak (consecutive active days), weekly activity, active flows, and money spent this month."
- Why it matters: "A quick pulse check. If your streak drops or your spending jumps, you'll see it first here."
- Tip: "Hover any card on desktop to see a mini-chart of the last 8 weeks."

#### Focus Note
- Illustration: sticky note with pen
- What it shows: "One thing you want to remember today or this week. Your intention, a reminder, a quote — whatever."
- How to set it: "Use Brain Dump and say something like 'remember today I'm focusing on chest day' or 'pinned note: keep it simple'."
- Why it matters: "Everything else is data. This is a vibe."

#### To-Do
- Screenshot: to-do widget
- What it shows: "Things you need to do — from Brain Dump mentions of 'don't forget' or 'need to'."
- How to add: "Just say it. 'Remind me to pay rent Friday' → it shows up here with a due date."
- Why it matters: "Tasks live in the same place as your life log. No switching apps."

#### Goals
- Screenshot: goals widget
- What it shows: "Bigger-picture targets — 'read 12 books this year', 'hit 180g protein by June', 'run a 10k by summer'."
- How to add: "Say 'my goal is...' during a Brain Dump. We detect it."
- Why it matters: "Keeps the north star visible while you're in the weeds."

#### Activity Calendar
- Screenshot: calendar widget
- What it shows: "Last 28 days at a glance. Each day is colored by how many things you logged — coral (light), amber (decent), green (strong)."
- Gold star: "The gold checkmark means you did your EOD Sign-off that night."
- Why it matters: "Consistency is the whole game. This shows you the shape of your month."
- Tip: "Tap any day to see what you logged that day."

#### Quick Glance
- Screenshot: quick glance widget
- What it shows: "Latest entry across key flows — your current book, last workout, last meal, top expense."
- Why it matters: "Fast memory check. 'Did I work out this week? What was that book I started?'"

#### All Flows Grid
- Screenshot: 10-flow grid
- What it shows: "All 10 life areas we track. Each card shows a quick stat + flow color."
- Tap one: "Goes to that flow's deep-dive page with full history, charts, and detail."

---

## Section 4 — The 10 Flows

### Headline
**"10 areas of your life. Tracked without thinking."**
Subtitle: *"You don't pick a flow when you Brain Dump. We route it automatically."*

### Flow cards grid
Each of the 10 flows gets a card (5-column desktop, 2-column mobile). Each card:
- Flow icon in its accent color (12px SVG)
- Flow name (Cormorant 20px, accent color)
- One-sentence what-it-tracks
- Example phrase in DM Mono 10px, italic

**Health** (`#B84A4A`) — "Workouts, gym sessions, training."
> "Did 45 min legs, heavy today"

**Sports** (`#C4753A`) — "Basketball, cricket, soccer — play sessions."
> "Played pickup for an hour"

**Nutrition** (`#B8A83A`) — "Meals, calories, protein, water."
> "Chicken bowl, maybe 550 cal, 40g protein"

**Reading** (`#8AAA5A`) — "Books you're reading, finished, and want to read."
> "Started Atomic Habits, read 30 pages"

**Music** (`#3D6B45`) — "Songs on repeat, new finds, moods."
> "Can't stop playing the new Tame Impala"

**Academic** (`#3A8A8A`) — "Classes, assignments, study sessions."
> "Finished HSA 502 case study draft"

**Work** (`#3A5F8A`) — "Wins, blockers, daily log at Seva."
> "Big win today — closed the Rowlett issue"

**Projects** (`#7A4A8A`) — "Side projects like StructMind and FWIU."
> "Shipped the nutrition flow tonight"

**People** (`#8A4A6A`) — "People in your life, interactions."
> "Caught up with Mom for an hour"

**Money** (`#7A8AAA`) — "Expenses, spending by category."
> "Spent $42 at Target on groceries"

### Callout at bottom
> **Heads up:** Money tracking works with manual entries for now. Financial app integration (Plaid-style) is coming in a future update.

---

## Section 5 — EOD Sign-off

### Headline
**"End your day on purpose."**
Subtitle: *"Two minutes of closure that makes everything else worth it."*

### What it is (warm paragraph)
> "Every night before bed, you do an EOD — End of Day — Sign-off. It's a quick review of what you logged today, how you felt, and anything you want to remember. Takes 2 minutes. Makes tomorrow make sense."

### Screenshot: EOD review screen

### 3 parts explainer
1. **Review what you logged** — illustration of list
   > "We show everything you Brain Dumped today. You can add, edit, or delete any entry."

2. **Reflection** — illustration of speech bubble
   > "A few quick prompts: how was your mood, one win, one note. Takes 30 seconds."

3. **Sign off** — illustration of check mark
   > "Hit Sign Off. Your day gets a gold star on the calendar. Tomorrow starts clean."

### Why it matters callout
> "Most trackers just collect data. EOD Sign-off is what makes StructMind stick — it's the 2-minute ritual that turns tracking into reflection."

---

## Section 6 — Sidebar Navigation

### Headline
**"Here's what everything in the sidebar does."**

### Screenshot of sidebar with numbered callouts

### Callout list
1. **Logo + tagline** — always returns you to dashboard when clicked
2. **Dashboard** — home base, the main screen
3. **Flows** — expandable list of all 10 flows, click any for its deep-dive page
4. **How to Use** — you're here right now
5. **Settings** — preferences, profile, units (kg/lbs, goals)
6. **User avatar** — bottom, click for logout + account options

---

## Section 7 — Settings

### Headline
**"Make it yours."**

### Screenshot of settings page

### What you can set (list format)
- **Units** — kilograms or pounds, kilometers or miles
- **Calorie goal** — your daily target (for Nutrition Flow progress bars)
- **Protein goal** — your daily target
- **Body stats** — height, weight, age, gender (used for estimates like calories burned)
- **Personal corrections** — words Whisper keeps misheard. You can add them manually or they're learned automatically.

### Tip
> "You don't have to fill in anything — the app works with empty settings. But filling in your goals makes the progress bars actually mean something."

---

## Section 8 — Tutorial (Interactive Walkthrough)

### Headline
**"Let's walk through StructMind together."**
Subtitle: *"5 steps. 2 minutes. You'll be a pro."*

### Progress indicator at top
5 dots, filled as you progress. Filled dots = done. Current dot = larger + coral.

### Works as overlay on the real app
When user clicks "Start Walkthrough", we:
1. Navigate to /dashboard
2. Show a semi-transparent dark overlay with a cutout highlighting the real UI element
3. Show a speech-bubble tooltip next to it with the step content
4. Next/Prev/Skip buttons in tooltip

### The 5 steps

**Step 1 — The Brain Dump button**
Highlights: the coral Brain Dump banner on dashboard
Tooltip: *"This is where everything starts. Click to start a Brain Dump — voice or text. You don't even need to think about which flow — we handle that."*

**Step 2 — Your KPI Strip**
Highlights: the 4 KPI cards
Tooltip: *"Your pulse check. Streak, weekly activity, active flows, money this month. Hover a card to see its trend."*

**Step 3 — Activity Calendar**
Highlights: the 28-day calendar widget
Tooltip: *"Your month at a glance. Colored dots = how much you logged. Gold star = EOD sign-off done. Tap any day for detail."*

**Step 4 — All Flows**
Highlights: the 10-flow grid at bottom
Tooltip: *"10 life areas. Click any to see the full flow — history, charts, trends. Don't stress picking — Brain Dump routes automatically."*

**Step 5 — EOD Sign-off**
Highlights: the EOD panel button in top bar
Tooltip: *"Every night, take 2 minutes to review and sign off. That's the ritual that makes this work. Promise."*

### Completion state
After step 5, full-screen warm confirmation:
> **"You're ready."**
> *"Go Brain Dump something. Even just 'I'm testing this app' counts."*
> [Go to Dashboard →]

### Progress persistence
- Use `localStorage['structmind_tutorial_progress']` = `{ currentStep, completed, lastVisited }`
- If user closes mid-walk, next visit shows: "Pick up where you left off? [Resume] [Start Over]"
- If completed, show: "You've done the tutorial! ✓ Start it again?"

---

## Section 9 — Tips & FAQ

### Headline
**"Little things that help."**

### Tips (6 cards, 2-col grid)
1. **Voice works offline.** "Brain Dump records first, processes when you're back online."
2. **You can edit anything.** "Tap any entry on a flow page to edit or delete."
3. **Brain Dump learns your words.** "Weird gym terms, inside jokes, nicknames — add them in Settings once and we'll remember."
4. **Streak = calendar days.** "We check at midnight your time. Log at 11:59pm, you're good."
5. **No data entry forms.** "If you're ever about to open a form to add something, stop — use Brain Dump instead."
6. **Gold star = EOD done.** "Aim for a row of gold. That's the real streak that matters."

### FAQ (accordion)
- **What if I don't use voice?** Type into the Brain Dump box. Same result.
- **What happens if it routes something wrong?** Edit on the confirm screen before saving. After saving, edit from the flow page.
- **Is my data private?** Your data is stored in your personal Supabase account. We don't sell or share it.
- **Does it work offline?** Voice recording yes. Save requires connection. We'll sync when you're back.
- **Can I delete my data?** Yes — from Settings, or by deleting individual entries.
- **Can I export my data?** Not yet. CSV export is on the roadmap.
- **Why don't you have X feature?** We're in beta. Tell us what you want.

### Feedback CTA at bottom
Warm card:
> **"Found a bug? Have a feature request?"**
> *"We're actively building this. Your feedback shapes what ships next."*
> [Send Feedback →] (mailto: your email or a form link)

---

## Screenshot Strategy

**You provide (via `/public/how-to-use/`):**
- `dashboard-full.png` — full dashboard, ideally with some real data
- `dashboard-annotated.png` — same with numbered callouts (can make in Figma or manually)
- `brain-dump-modal.png` — Brain Dump modal open
- `confirm-screen.png` — confirm screen with some cards
- `eod-panel.png` — EOD review screen
- `sidebar-full.png` — sidebar open
- `settings-page.png` — settings
- `kpi-strip.png` — close-up of KPI cards
- `activity-calendar.png` — close-up of calendar
- `quick-glance.png` — close-up of quick glance
- `flows-grid.png` — 10-flow grid

Target: each image 1200×800px max for desktop, keep under 200kb (use webp where possible).

**Illustrations (we build as inline SVG in `Illustration.tsx`):**
- Microphone with sound waves
- Sorting arrows into folders
- Small chart/graph
- Speech bubble with waveform
- Sticky note with pen
- Check mark circle

---

## Styling Rules (strict)

- Follow ALL StructMind design tokens from CLAUDE.md
- Cormorant Garamond for headlines, DM Sans for body, DM Mono for labels, Caveat for accents
- No emoji except in tutorial tooltips if it fits the warm tone
- Every card: linen texture, subtle border, spring hover scale 1.02
- Screenshots: always wrapped in `<Screenshot>` with caption
- Max content width: 820px (readability)
- Line height: 1.65 for paragraphs
- Paragraph font size: 15px (not 13px — this is for reading)
- Generous whitespace between sections (80px desktop, 48px mobile)

---

## Tutorial Technical Notes

- Overlay component at root of app (layout.tsx)
- Reads from `lib/tutorial.ts` state
- When active: absolute positioned overlay with cutout using `clip-path` or mask
- Element highlighting: compute bounding rect of target element, create cutout at those coordinates
- Tooltip positioned adjacent (prefers right, falls back to bottom)
- Z-index: 9999
- Dismissing tutorial saves current step to localStorage

---

## Build Order (for Claude Code)

**Phase 1:** Shell + routing + sidebar link
- Create route, layout, tab nav component, empty section files
- Add sidebar link

**Phase 2:** Content sections (1 at a time, commit between each)
- Start Here
- Brain Dump
- Dashboard
- Flows
- EOD Sign-off
- Sidebar
- Settings
- Tips & FAQ

**Phase 3:** Tutorial
- Overlay infrastructure
- Step definitions
- localStorage progress
- Resume/restart logic

**Phase 4:** Polish
- Screenshot integration
- Illustrations
- Mobile responsive testing
- Animation polish (framer-motion page transitions between tabs)
