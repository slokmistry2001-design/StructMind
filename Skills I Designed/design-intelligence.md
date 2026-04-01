# design-intelligence.md — StructMind Design Skill
> Comprehensive UI/UX research, psychology, and premium app design principles.
> Applicable to StructMind by default. Can be applied to any project.
> Last updated: March 2026
> To update: tell Claude "update the design skill" and it will re-research and rewrite.

---

## HOW TO USE THIS FILE
Claude reads this before making any design decision, building any component, or reviewing any UI.
Every principle here is backed by research. Every rule has a reason.
When in doubt about any design decision — consult this file first.

---

## 1. THE PRIME DIRECTIVE — WHAT SEPARATES PREMIUM FROM GENERIC

Premium apps share one quality: **every detail looks intentional**. Nothing accidental. Nothing default. The user never consciously notices the craft — they just feel it. MacroFactor, Linear, Apple Health, Robinhood — these apps feel expensive because every pixel was a decision.

**The 5 qualities of a premium app:**
1. **Hierarchy is obvious** — the user always knows what to look at first
2. **Everything responds** — no element feels dead or flat
3. **Speed feels instant** — perceived performance matches or exceeds real performance
4. **Details reward attention** — zooming in reveals more craft, not less
5. **Personality is consistent** — the same aesthetic decision made 1000 times

**The aesthetic-usability effect (proven research):**
Users perceive visually attractive interfaces as more usable — even when functionality is identical. Beautiful = trustworthy = easier to use in the user's mind. Investing in visual quality is investing in perceived usability.

**StructMind application:**
Every component — even an empty state, even a skeleton loader — must look crafted. The dynamic doodles, linen texture, shadow system, and tactile interactions are all details that accumulate into a feeling of quality.

---

## 2. HUMAN PSYCHOLOGY LAWS — NON-NEGOTIABLE

### Fitts's Law
**Principle:** Time to hit a target = function of target size and distance from starting point. Bigger + closer = faster + more accurate.
**Research:** Developed 1954, universally validated. Violations directly increase error rates.
**Rules:**
- Minimum touch target: 44px × 44px on mobile (Apple HIG standard)
- Primary CTA (Brain Dump button): largest interactive element on screen
- Destructive actions (delete): small, distant, requiring deliberate effort
- Navigation items: generously spaced, never cramped
- **StructMind:** The Brain Dump floating button must be large, thumb-accessible, bottom-right on mobile

### Hick's Law
**Principle:** Decision time increases with number of choices. More options = slower decisions = more abandonment.
**Research:** Proven across hundreds of studies. Reducing choices from 10 to 3 can increase conversion rates significantly.
**Rules:**
- Maximum 5–7 items in any navigation menu
- Progressive disclosure: show only what's needed now, hide the rest
- Never show all 10 Flows at once if user has only enabled 3
- Each screen has exactly ONE primary action
- **StructMind:** Sidebar shows 10 Flows but primary action per page is always singular and obvious

### Miller's Law
**Principle:** Working memory holds 7 (±2) chunks of information at once.
**Rules:**
- Group related items into chunks (not lists of 12+)
- Cards are perfect chunks — one piece of data per card
- Never display more than 7 data points in a single view without grouping
- **StructMind:** Flow stat pages group metrics into cards — never a flat list of 15 numbers

### Jakob's Law
**Principle:** Users spend most of their time on other apps. They expect your app to work like apps they already know.
**Rules:**
- Follow platform conventions: hamburger menus, bottom tabs on mobile, left sidebar on desktop
- Don't innovate navigation patterns — innovate content and visual quality
- Back button always goes back. Logo always goes home.
- **StructMind:** Sidebar nav follows Linear/Apple Health conventions users already understand

### Peak-End Rule
**Principle:** People judge an experience by its most intense moment and its ending — not the average.
**Rules:**
- Make the first use of Brain Dump feel magical — this is the peak moment
- End every successful action with a satisfying confirmation (not just a toast)
- The Brain Dump confirmation screen is the peak moment of every session — design it accordingly
- **StructMind:** The moment Brain Dump routes data to Flows must feel like a reveal, not just a save

### Zeigarnik Effect
**Principle:** People remember incomplete tasks better than complete ones. Unfinished things create tension.
**Rules:**
- Progress indicators and streaks exploit this productively
- "3/5 days this week" is more motivating than "you've logged 3 days"
- Partially filled charts pull the user toward completing the data
- **StructMind:** Health/Nutrition streak indicators use this — incomplete weeks feel like an itch to scratch

### Von Restorff Effect (Isolation Effect)
**Principle:** When multiple similar objects are present, the one that differs from the rest is most remembered.
**Rules:**
- One accent color per screen maximum — coral for the primary CTA, nothing competing
- The Brain Dump button must stand out from everything else
- Never use two coral buttons on the same screen
- **StructMind:** Coral is reserved exclusively for primary CTAs. Everything else uses muted tones.

### The Aesthetic-Usability Effect
**Principle:** Users perceive beautiful interfaces as more usable, even when functionality is identical.
**Rules:**
- Visual quality is a functional investment, not decoration
- Ugly interfaces get blamed for bugs that beautiful interfaces get forgiven for
- Every component must look like it belongs in a $10/month app
- **StructMind:** Linen texture, shadow depth, and tactile interactions are functional — they make the app feel more reliable

---

## 3. COLOR PSYCHOLOGY & PALETTE SCIENCE

### How the brain processes color
- Color is processed **before** text or shapes — first impressions are color impressions
- Users decide if a design "feels trustworthy" within **50 milliseconds** — color is the primary signal
- Pure white text on pure black creates halation (text appears to glow/blur) — causes eye fatigue
- Off-white on very dark surfaces performs better for sustained reading

### Dark mode psychology
- Dark interfaces signal: premium, focused, technical, serious
- Warm dark backgrounds (brown, not cold gray) feel more inviting and less sterile
- Multiple surface levels are critical in dark mode — without them, hierarchy collapses
- Every accent must earn its place — if everything glows, nothing stands out
- Pure black (#000000) backgrounds are harsh — always use near-blacks with warmth

### StructMind color rules (derived from psychology):
```
Background #1A1208:    Warm coffee brown — premium, grounded, not cold tech
Coral #C4614A:         Desaturated coral — warm urgency without aggression
                       Used ONLY for primary CTAs — never decorative
Teal #3D9E8C:          Muted teal — health, success, calm progress
                       Signals positive completion states
Amber #B8893A:         Muted amber — streaks, warnings, time-sensitivity
                       Triggers mild urgency without alarm
Text #F0EFEA:          Warm white — never pure white, softer on dark backgrounds
Surface hierarchy:     4 levels (#1A1208 → #221A0F → #2C2216 → #332818)
                       Each level is a distinct elevation — never skip levels
```

### Contrast rules:
- Primary text on background: minimum 7:1 contrast ratio (WCAG AAA)
- Secondary text: minimum 4.5:1
- Never put two accent colors next to each other
- Charts: use the full color array in order — never pick randomly

---

## 4. TYPOGRAPHY SCIENCE

### Readability research (Nielsen Norman Group + academic studies):
- **Line length:** 45–75 characters per line for optimal reading speed
- **Line height:** 1.4–1.6× font size for body text — tighter kills comprehension
- **Font size:** 13–16px for body on screens — below 12px is inaccessible
- **Weight contrast:** Mix thin and bold (not medium and semibold) for hierarchy
- **All-caps:** Use sparingly — reduces reading speed by 10–25%

### Why Cormorant Garamond for StructMind:
- Serif fonts signal authority, permanence, and quality in data contexts
- High x-height and distinct letterforms — readable at display sizes
- Editorial quality — the same aesthetic choice as premium financial/health apps
- Creates contrast with DM Sans body copy — hierarchy is immediate

### Why DM Sans for body:
- Geometric humanist sans — neutral but not corporate
- Optimized for screen readability at small sizes
- Pairs with Cormorant without competing

### Typography hierarchy rules:
```
Level 1 — Page title:     Cormorant Garamond, 600, 28–44px clamp
Level 2 — Section header: Cormorant Garamond, 500, 20–24px
Level 3 — Card title:     DM Sans, 500, 15–16px
Level 4 — Body:           DM Sans, 400, 13–14px, line-height 1.5
Level 5 — Label/caption:  DM Mono, 400, 10–11px, letter-spacing 0.15em, uppercase
Level 6 — Data value:     DM Mono, 400, 13–14px — numbers always monospace
```

### Never do:
- Inter — generic, reads as default/unstyled in this palette context
- Font weight above 600 — heavy weights look bloated in dark mode
- Centered body text — harder to read, wastes horizontal space
- Mixing more than 3 fonts on one screen

---

## 5. PERCEIVED PERFORMANCE — MAKING THE APP FEEL FASTER

### The psychology of waiting (research-backed):
- Users begin noticing delays at **100ms** — this is the threshold of perception
- Beyond **1000ms** users feel the app is unresponsive and may abandon
- A 10-second wait with a blank screen feels like a minute
- The same 10-second wait with progressive content appearing feels like seconds
- **Perception > reality** — how fast something feels is more important than how fast it is

### Skeleton loaders (proven research):
- Skeleton screens feel **20–30% faster** than identical wait times with spinners (Viget research, academic study ECCE'18)
- Users rate skeleton screen experiences as significantly faster and easier to navigate
- Reason: progressive layout preview sets expectations and engages attention
- **Rule: never use spinners in StructMind — skeleton loaders only, always**

### Skeleton loader design rules:
```
Shape:      Match the exact layout of the loading content — not generic bars
Color:      surface2 (#221A0F) base + shimmer animation
Shimmer:    Horizontal gradient sweep, 1.5s loop, subtle — not flashy
Duration:   Show skeleton immediately (0ms delay) — never show blank screen first
Transition: Fade from skeleton to real content — never snap/flash
```

### Optimistic UI — making actions feel instant:
- Show the expected success state **immediately** on user action
- Execute the actual API call in the background
- Revert silently if the call fails (rare)
- Result: interactions feel instant even on slow networks
- **Apply to:** Brain Dump confirmation tap, Flow entry saves, toggle states, likes/streaks

### Page transition psychology:
- Staggered entrance animations (cards appearing in sequence) feel faster than simultaneous load
- 50ms stagger per item maximum — beyond this feels slow
- Exit animations: never delay navigation — exit fast (100ms max), enter slower (300ms)

### Prefetching:
- On hover over a nav item, begin prefetching that page's data
- Next.js Link component does this automatically for visible links
- **StructMind:** Dashboard should prefetch the top 3 priority Flow pages on load

---

## 6. BUTTON SCIENCE — EVERY DETAIL MATTERS

### Button psychology research:
- Button size directly affects conversion and error rates (Fitts's Law)
- Rounded corners (8–12px) are perceived as friendlier and more tappable than sharp corners
- Color contrast is the #1 factor in whether a button gets noticed
- Feedback within 100ms prevents "did it register?" anxiety

### Primary button rules:
```
Min size:        44×44px mobile, 36×36px desktop (Apple HIG minimum)
Color:           coral #C4614A — always the highest contrast element on screen
Border radius:   8–10px — rounded but not pill
Text:            DM Sans 500, 13–14px, never all-caps for primary
Padding:         14px vertical, 20px horizontal minimum
Shadow:          Subtle inner shadow + 1px top highlight border
Hover state:     scale(1.03) + glow (coral at 25% opacity) — spring transition
Active/press:    scale(0.97) + shadow collapses — physically pressed feeling
Disabled:        opacity 0.4, no hover effects, cursor: not-allowed
Transition:      all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1) — spring feel
```

### Secondary/ghost button rules:
```
Color:           Transparent bg, border-subtle border, text-secondary text
Hover:           Border brightens to border-emphasis, bg tints to surface2
Active:          scale(0.97)
Never:           Ghost buttons for destructive actions — always show danger clearly
```

### Destructive actions (delete, remove):
```
Color:           Red/danger — never coral (coral = positive action)
Placement:       Away from primary CTA, requires deliberate movement
Confirmation:    Always require a second confirmation — never one-tap delete
```

### CTA placement (Fitts's Law applied):
- Primary action: bottom-right on mobile (right thumb zone)
- Brain Dump FAB: bottom-right, 56px minimum, always visible
- Destructive actions: far from primary action, smaller, lighter
- Back/cancel: top-left (natural thumb zone for non-commitment)

---

## 7. ANIMATION & MOTION SCIENCE

### Disney's 12 animation principles (applied to UI):
The most applicable to app design:

**1. Squash and stretch** → buttons scale on press (0.97) and release (1.03) — feels physical
**2. Anticipation** → hover state before click — user sees the button "ready" before pressing
**3. Ease in/ease out** → all transitions use cubic-bezier, never linear — linear feels robotic
**4. Secondary action** → when a card lifts, its shadow deepens simultaneously — multiple properties move together
**5. Timing** → 150–300ms for UI micro-interactions, 300–500ms for page transitions

### Spring physics — why StructMind uses cubic-bezier(0.34, 1.56, 0.64, 1):
- This is an overshoot spring curve — the element goes slightly past its target then settles
- Creates a physical, bouncy feeling — like pressing a real button
- Never use linear or ease-in for interactive elements — they feel digital and dead
- `cubic-bezier(0.34, 1.56, 0.64, 1)` = slight overshoot, fast settle

### Motion rules:
```
Micro-interactions:    100–200ms — button press, hover state, toggle
Entrance animations:   200–400ms — card appears, modal opens
Exit animations:       100–200ms — always exit faster than entrance
Page transitions:      300–500ms — staggered card entrance preferred
Parallax/scroll FX:    Max 30% slower than scroll speed — more = nauseating
Reduced motion:        Always respect prefers-reduced-motion — offer static fallback
```

### What not to animate:
- Never animate layout changes — causes reflow jank
- Never animate font-size or width — computationally expensive
- Never loop decorative animations without user control
- Never block user interaction during animation

### Staggered entrance (recommended pattern):
```javascript
// Cards stagger in with 40ms delay each — feels organic, not robotic
cards.forEach((card, i) => {
  card.style.animationDelay = `${i * 0.04}s`; // max 0.4s total stagger
})
```

---

## 8. COGNITIVE LOAD & INFORMATION DENSITY

### What cognitive load is:
Working memory is limited (~7 chunks). Every element on screen competes for a chunk. Overloading = frustration, task abandonment, perceived complexity.

### Reducing cognitive load:
- **Chunking:** Group related information into cards — one topic per card
- **Progressive disclosure:** Show summary first, details on tap/expand
- **Visual hierarchy:** 3 levels maximum per screen (primary, secondary, tertiary)
- **White space as signal:** Grouping through proximity, not just borders
- **Consistent patterns:** Same action always looks the same — no surprises

### Density-first without overloading:
StructMind is deliberately dense (GoodNotes-inspired) but must not overwhelm.
Rules to balance both:
- Dense data within cards, but clear separation between cards (8px gaps)
- Labels always DM Mono 10px uppercase — clearly separate from data
- Numbers always DM Mono — instantly distinguishable from text
- Color coding per Flow — user builds a mental model quickly

### The F-pattern and Z-pattern (eye tracking research):
- Users scan in F-pattern on text-heavy screens (left rail, then across)
- Users scan in Z-pattern on visual screens (top-left → top-right → bottom-left → bottom-right)
- **StructMind sidebar:** Logo top-left, active Flow highlighted, user info bottom-left — follows F-pattern
- **Dashboard cards:** Most important metric top-left of each card — follows Z-pattern within card

---

## 9. DARK MODE DESIGN — SPECIFIC RULES

### Surface elevation hierarchy (critical for dark mode):
Without this, dark mode looks flat and unreadable. Every level must be distinct.
```
Level 0 — Background:     #1A1208  — base, lowest
Level 1 — Cards:          #221A0F  — +8 lightness
Level 2 — Elevated cards: #2C2216  — +8 more lightness
Level 3 — Overlays/modals:#332818  — highest surface
Borders:                  #332818 subtle, #4A3C28 emphasis
```
Never use more than 4 surface levels. Never skip levels.

### Accent color rules in dark mode:
- Desaturated accents only — saturated colors on dark backgrounds "vibrate" and fatigue eyes
- One dominant accent per section — coral for actions, teal for health, amber for time
- Glow effects: only on interactive elements, never decorative
- Pure white (#FFFFFF): never use — causes halation on dark backgrounds

### Text contrast in dark mode:
- Primary text (#F0EFEA on #1A1208): ~9:1 contrast — comfortable for sustained reading
- Secondary text (#8A8990): used for supporting info only, never for primary labels
- Tertiary (#55545A): metadata, timestamps — user should work to read these
- Never use pure gray-on-gray — always maintain minimum 3:1 contrast for any readable text

---

## 10. PREMIUM APP ANATOMY — WHAT MACROFACTOR AND LINEAR DO RIGHT

### MacroFactor (primary reference for StructMind data design):
- **Every number feels considered** — spacing around data values is precise
- **Typography does the heavy lifting** — different sizes/weights create hierarchy without borders
- **Charts are the hero** — visualizations are large, rich, and detailed
- **Dark surfaces with warm undertones** — not cold clinical gray
- **Minimal chrome** — UI frame recedes, data is the focus
- **Micro-details everywhere** — subtle gradients, precise alignment, nothing default

### Linear (primary reference for StructMind structure):
- **Density without clutter** — maximum information in minimum space
- **Keyboard-first, but mobile-friendly** — fast to navigate
- **Consistent visual language** — every list item, every card follows the same rules
- **Sidebar is a model** — subtle active states, clear hierarchy, no wasted space

### Apple Health (primary reference for Flow stat pages):
- **Color-coded categories** — instant recognition, no reading required
- **Card-based data** — each metric is self-contained
- **Summary + detail pattern** — today's summary on top, trends below
- **Ring/progress visualizations** — completion feels satisfying (Zeigarnik Effect)

### Robinhood (primary reference for Money Flow):
- **Numbers are the UI** — typographic hierarchy, not card hierarchy
- **Green/red only for financial direction** — never decorative
- **Chart dominance** — the chart is the page, not a widget on the page
- **Minimal labels** — numbers speak, labels support

### What all premium apps share:
1. **Intentional empty space** — every gap is a decision, not an accident
2. **Consistent component states** — hover, active, disabled all defined
3. **No default browser styling anywhere** — every element is custom
4. **Loading states match content layout** — skeleton = content shape
5. **Error states are designed** — failures look as intentional as success states
6. **Micro-copy is precise** — "No entries yet" vs "Nothing here" — word choice matters

---

## 11. MOBILE-FIRST DESIGN RULES

### iPhone-specific (StructMind's primary device):
```
Safe area:          Respect top notch and bottom home indicator — 44px top, 34px bottom
Thumb zone:         Bottom 60% of screen = comfortable reach. Top 30% = stretch zone.
Primary actions:    Always in thumb zone — bottom-right for right-handers
Tap targets:        44×44px minimum — no exceptions
Scroll direction:   Vertical only — never require horizontal scroll for content
Font minimum:       14px body — iOS auto-zooms inputs below 16px (prevent this)
```

### Touch interaction rules:
- 8px minimum gap between any two tappable elements
- Visual feedback within 100ms of every tap (optimistic UI or animation)
- Swipe gestures: always have a visible alternative tap target
- Long press: only for secondary/advanced actions, never required for primary flow

### Responsive breakpoints for StructMind:
```
Mobile:     375px–767px — single column, bottom nav consideration
Tablet:     768px–1023px — 2 column, sidebar may collapse
Desktop:    1024px+ — full sidebar, 3–4 column grids
Max width:  1280px — content doesn't stretch beyond this
```

---

## 12. EMPTY STATES, ERROR STATES, AND EDGE CASES

### Empty states (research: users form opinions during empty states):
- Never show a blank area — always show intent
- Formula: SVG icon (relevant to the Flow) + one-line explanation + optional subtle CTA
- Tone: neutral, not sad/apologetic — "No health entries yet" not "You haven't added anything!"
- Never use emoji in empty states — SVG icon only
- Example: Health Flow empty = heartbeat line SVG + "Log your first workout via Brain Dump"

### Error states:
- Errors must be designed as carefully as success states
- Red/danger only for actual errors — never for warnings
- Always explain what happened AND what to do: "Couldn't save entry — tap to retry"
- Never expose technical error messages to users (no stack traces, no HTTP codes)

### Loading hierarchy (what to show first):
1. Navigation/chrome (immediate — already cached)
2. Page title and headers (immediate)
3. Skeleton cards (immediate placeholder)
4. Critical data (first API response)
5. Secondary data and charts (subsequent responses)
6. Images and media (last — lazy loaded)

---

## 13. MICROINTERACTIONS — THE DETAILS THAT ACCUMULATE

### What microinteractions are:
Small, contained interactions that provide feedback, guide tasks, or add delight. Individually subtle. Collectively: the difference between feeling cheap and feeling premium.

### Critical microinteractions for StructMind:
```
Brain Dump submit:   Button compresses → brief loading state → confirmation reveal
Data saved:          Subtle green pulse on the relevant Flow icon in sidebar
Streak incremented:  Amber glow on streak counter, number rolls up
Empty state:         SVG icon fades in with slight upward drift on page load
Nav active state:    Left border accent slides in, background tints — not instant
Chart data load:     Bars/lines animate in from baseline (not fade) — 400ms ease-out
Card hover:          Shadow deepens + 2px lift — simultaneous, spring transition
Toggle on:           Thumb slides, track color transitions — 200ms spring
Number update:       Rolls/counts up to new value — never snaps
Error:               Element shakes horizontally (3 quick oscillations, 300ms total)
```

### The "delight without distraction" rule:
Every microinteraction must be:
- Purposeful (provides feedback or guidance)
- Fast (never delays the user)
- Skippable (reduced-motion preference respected)
- Consistent (same action = same animation, always)

---

## 14. ONBOARDING — FIRST IMPRESSIONS

### Research on first-use experience:
- Users form lasting opinions in the first 3 interactions
- If the first Brain Dump doesn't work perfectly, trust is damaged
- Progressive onboarding beats tutorial screens — show, don't tell
- Users skip tutorials — design for zero-tutorial comprehension

### StructMind onboarding principles:
- First screen after signup: immediately prompt a Brain Dump — don't show empty Flows
- The confirmation screen is the onboarding — seeing data route to Flows is the "aha moment"
- Empty states guide behavior: "Log your first workout via Brain Dump" — not "Nothing here yet"
- No tutorial modals — the UI should be self-explanatory

---

## 15. APPLYING THIS TO ANY PROJECT (GENERIC USE)

When applying this skill to a non-StructMind project, use this checklist:

**Visual Quality:**
- [ ] Surface hierarchy defined (min 3 levels, max 5)
- [ ] Typography system: display + body + mono (3 fonts max)
- [ ] Color palette: 1 primary accent, 2–3 supporting, never compete
- [ ] Depth system: shadows per elevation tier, not decorative
- [ ] Texture: noise/grain overlay on surfaces to break flatness (2–4%)

**Interaction Quality:**
- [ ] All buttons have hover + active states with spring transitions
- [ ] All cards have hover lift with shadow deepen
- [ ] Focus states visible on all interactive elements
- [ ] Loading states match content layout (skeleton, not spinner)
- [ ] Optimistic UI on all high-success-rate actions

**Psychology Compliance:**
- [ ] One primary CTA per screen (Von Restorff)
- [ ] Primary CTA in thumb zone on mobile (Fitts's Law)
- [ ] Maximum 7 items in any list/menu without grouping (Miller's Law)
- [ ] Progressive disclosure on complex forms (Hick's Law)
- [ ] Positive completion moment designed (Peak-End Rule)

**Performance Feel:**
- [ ] Skeleton loaders on all async content
- [ ] Optimistic UI on save/toggle/like actions
- [ ] Page transitions staggered (40ms per card)
- [ ] Prefetch adjacent pages on hover

**Mobile First:**
- [ ] 44px minimum tap targets
- [ ] Primary actions in bottom thumb zone
- [ ] 375px minimum width tested
- [ ] No horizontal scroll on any screen
