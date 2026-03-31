# context.md — StructMind Session Memory
> Single overwrite file. Updated at end of every chat session with latest state.
> Keeps Claude token-efficient by condensing all prior session knowledge.
> Last updated: March 2026

---

## CURRENT BUILD STATE

**Phase:** 0 complete — planning, design system, schema, reference files all finalized
**Next phase:** Phase 1 — Supabase setup + auth + basic routing (IN PROGRESS in Claude Code)
**Codebase status:** Phase 1 actively being built by Claude Code. Node.js ✓, Homebrew ✓, Claude Code ✓, Supabase project created ✓
**Claude Code status:** Running Phase 1. Check Claude Code terminal for current status before starting next session.

---

## WHAT'S BEEN DECIDED THIS SESSION

### Design System (all LOCKED)
1. Background: deep coffee brown #1A1208 + gradient + fine 22px notebook grid (3–4% opacity) + dynamic doodle layer
2. Card surfaces: linen/fabric texture via SVG feTurbulence, 6–8% opacity — refined, premium
3. Depth: real directional shadows per elevation tier — cards visibly lift off background
4. Interactions: tactile — buttons scale(1.03) + glow on hover, scale(0.97) on press, spring cubic-bezier
5. Icons: SVG only — flat, 2-path stroke-based, 1.5px stroke. No emoji. No icon libraries. Ever.
6. Typography: Cormorant Garamond (display) + DM Sans (body) + DM Mono (labels) + Caveat (doodle handwriting). Inter banned.
7. Layout: dense, GoodNotes-inspired, no wasted space, 3–4 column grids on desktop
8. Dynamic doodle background: global + more intense on individual Flow pages

### Dynamic Doodle System (DECIDED)
- Placement: global background (all Flows combined) + more intense on individual Flow pages
- Art style: single-stroke SVG line art, #C8B89A only, no fills, hand-drawn feel
- Opacity: 4–7% global, 7–10% on Flow pages
- Component: DoodleBackground.tsx in /components/ui/
- Doodle library: Basketball, Cricket, Soccer, Table Tennis, Pool, Swimming, Hiking, Gym, Music (per artist + lyrics), Reading (per book genre), Painting, Travel landmarks, Pets, Shows/Movies/Games
- Slok's specific activities logged: basketball, cricket, soccer, table tennis, pool, swimming, hiking
- Slok's music: Post Malone, Khalid, Morgan Wallen, Shawn Mendes, Arijit Singh, Bollywood, Tate McRae, Taylor Swift, Alex Warren, Myles Smith, Shaboozy
- Slok's books: Rich Dad Poor Dad, The Go-Giver, Crucial Conversations, The Hard Thing About Hard Things, Psychology of Money
- Other doodle categories: show/movie/game quotes, painting/sketching art, travel landmarks, pets

### Branding
- Branding + logo MD file to be created in a future session

---

## PROJECT FILES — UPLOAD ALL TO CLAUDE.AI PROJECT

| File | Status |
|------|--------|
| StructMind_CLAUDE.md | Updated — full design system, doodles, interactions, typography |
| references.md | Updated — locked tokens, tech docs, design inspo |
| decisions-log.md | Updated — all new decisions logged |
| context.md | This file |

---

## WHAT CLAUDE SHOULD KNOW EVERY SESSION

**About Slok:**
- Clinical & Operations Manager, Seva Medcare (TX + OK pain clinics)
- Executive MHA, GWU (in progress)
- Building FWIU content brand in parallel
- Direct communicator — no fluff
- Cares deeply about design quality — premium or nothing
- Domain: fwiunderstand.com (FWIU landing page, future)

**About StructMind:**
- Personal life OS — AI brain dump → structured data across 10 Flows
- Tagline: From Scramble to Structure
- Personal use first, sellable product second
- Stack: Next.js 14 + Tailwind + Supabase + Claude API + Vercel
- Mobile first (iPhone), desktop second (Mac)

**Standing rules:**
- Read all 4 project files before answering
- Never re-question LOCKED decisions
- Consult docs.anthropic.com, supabase.com/docs, nextjs.org/docs as needed
- Token-efficient — don't re-explain what's already in the files

---

## OPEN QUESTIONS
- Brain Dump confirmation screen exact design
- Streak calculation logic (calendar days vs rolling 24hrs)
- People Flow — auto-log only or manual add too?
- Branding + logo — future session

---

## NEXT TASK FOR CLAUDE CODE

First check if Phase 1 is complete. If done, verify login/signup works, Supabase auth redirects correctly, 10 Flow routes stubbed, CSS variables in globals.css, committed to git.

If Phase 1 complete, paste this for Phase 2:

Read CLAUDE.md, context.md, references.md. Task: Phase 2 — App shell, nav, layout, full design system.

1. Sidebar nav — 10 Flow links, SVG icons (no emoji), active states
2. Top bar — app name, brain dump trigger, user avatar
3. Full design system in globals.css — CSS variables, 22px grid, linen texture mixin, shadow tiers, Google Fonts (Cormorant Garamond + DM Sans + DM Mono + Caveat)
4. DoodleBackground.tsx in /components/ui/ — accepts activeFlows[], SVG art at 4-7% opacity, fixed behind content
5. Base Card component — linen texture + depth shadow + hover lift interaction
6. Base Button component — primary (coral) + secondary (ghost), full interaction system
7. All 10 Flow pages stubbed with empty state (SVG icon + one line, no emoji)
8. Test at 375px mobile and desktop
9. Commit: "Phase 2 complete — app shell + design system + base components"

Rules: mobile first, SVG icons only, no emoji, no Inter, commit when done.
