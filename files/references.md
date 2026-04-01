# references.md — StructMind
> Design, technical, and product references. Claude reads this every session.
> Last updated: March 2026

---

## 1. DESIGN INSPIRATION

### Primary Visual References
- **Linear** — dark UI, structured density, developer-aesthetic. Reference for nav, sidebar, list views.
- **Apple Health** — data card layout, chart presentation, color-coded categories. Reference for Flow stat screens.
- **Robinhood** — clean financial data display, number formatting, trend lines. Reference for Money Flow.
- **Apple Journal app** — entry cards, mood/tag UI, daily log feel. Reference for Brain Dump confirmation screen and journal-style entries.

### Dribbble / Designer References
- **Monty Hayton — Dark Charting** — rich dark chart UI, dense data, editorial feel. Primary reference for all StructMind data visualizations. Search: "dark charting monty hayton dribbble"
- **Paperpillar — Mobile App Design** — premium mobile UI patterns, card layouts, spacing. Reference for all mobile Flow screens. Search: "paperpillar dribbble mobile app"

### Design System Influences (in priority order)
1. **Apple HIG** — spacing, touch targets, mobile hierarchy. Never violate 44px minimum tap target.
2. **Vercel/Linear aesthetic** — dark surfaces, subtle borders, data density done right.
3. **Material Design** — structured layout, clear information hierarchy, component states.

### Visual Direction Summary
- Aesthetic: Luxury/industrial dark. Warm coffee brown base. Not cold or sterile.
- Charts: Rich and detailed — show everything. Monty Hayton-style density.
- Background: Deep coffee brown gradient + near-invisible notebook grid + hand-drawn doodle layer.
- Feel: App Store premium. Every screen should look shippable.

---

## 2. TECHNICAL REFERENCES

### Always consult these docs for StructMind technical questions:

| Technology | Docs URL | Notes |
|------------|----------|-------|
| Anthropic Claude API | https://docs.anthropic.com | Brain dump parser, model: claude-sonnet-4-20250514 |
| Supabase | https://supabase.com/docs | DB, Auth, storage. Never switch. |
| Next.js 14 App Router | https://nextjs.org/docs | Frontend framework. App Router only — not Pages Router. |
| Tailwind CSS | https://tailwindcss.com/docs | Styling. Use CSS variables for design tokens. |
| Vercel | https://vercel.com/docs | Deployment. Already set up. |

### Key API notes:
- Claude model: always `claude-sonnet-4-20250514` — never use older models
- Brain dump parser must return valid JSON only — no prose in response
- Supabase Auth handles users — never build custom auth
- All DB queries go through `/lib/supabase/` — never query directly from components

---

## 3. PRODUCT REFERENCES

### Apps to study for UX patterns:
- **Whoop / Oura** — how they surface health trends, streak logic, recovery scores
- **Notion** — modular block system (influences Flow toggle architecture)
- **Daylio** — fast mood/entry logging UX (influences Brain Dump speed)
- **Copilot Money** — category breakdown UI, spend trends (influences Money Flow)

### What StructMind is NOT trying to be:
- Not a social app (no feeds, no sharing, no followers)
- Not a productivity/task manager (no Kanban, no to-dos)
- Not a journaling app (journal is one Flow, not the core)
- Not a fitness tracker only (health is one Flow of ten)

---

## 4. LOCKED DESIGN TOKENS
> These are final. Never propose changing them.

```
Background base:       #1A1208
Background gradient:   linear-gradient(135deg, #1A1208 0%, #110E07 60%, #1C1510 100%)
Grid overlay:          ~5% opacity, color #C8B89A
Doodle layer:          3–6% opacity, color #C8B89A
Surface (cards):       #221A0F
Surface elevated:      #2C2216
Border subtle:         #332818
Border emphasis:       #4A3C28

Accent Coral:          #C4614A  (primary CTA)
Accent Teal:           #3D9E8C  (health, success)
Accent Cyan:           #4BA8B8  (data, links)
Accent Grass:          #6A9E52  (money, goals)
Accent Amber:          #B8893A  (warnings, streaks)

Text primary:          #F0EFEA
Text secondary:        #8A8990
Text tertiary:         #55545A

Chart colors:          #C4614A, #3D9E8C, #4BA8B8, #6A9E52, #B8893A, #8B6DB8
Font:                  Inter (Google Fonts)
```
