# Graph Report - .  (2026-04-18)

## Corpus Check
- 89 files · ~62,442 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 357 nodes · 440 edges · 63 communities detected
- Extraction: 79% EXTRACTED · 21% INFERRED · 0% AMBIGUOUS · INFERRED: 93 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 44|Community 44]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 52|Community 52]]
- [[_COMMUNITY_Community 53|Community 53]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 58|Community 58]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 61|Community 61]]
- [[_COMMUNITY_Community 62|Community 62]]

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 58 edges
2. `GET()` - 35 edges
3. `base()` - 14 edges
4. `POST()` - 13 edges
5. `10 Flows System` - 13 edges
6. `Design System` - 11 edges
7. `StructMind App` - 10 edges
8. `DB Schema` - 9 edges
9. `set()` - 6 edges
10. `flash()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `handleLogout()` --calls--> `createClient()`  [INFERRED]
  components/ui/Sidebar.tsx → lib/supabase/server.ts
- `loadCtx()` --calls--> `createClient()`  [INFERRED]
  components/brain-dump/BrainDumpConfirm.tsx → lib/supabase/server.ts
- `saveBodyStats()` --calls--> `createClient()`  [INFERRED]
  components/brain-dump/BrainDumpConfirm.tsx → lib/supabase/server.ts
- `GET()` --calls--> `createClient()`  [INFERRED]
  app/api/dashboard/kpi/route.ts → lib/supabase/server.ts
- `GET()` --calls--> `getCalendarData()`  [INFERRED]
  app/api/dashboard/kpi/route.ts → lib/supabase/calendar.ts

## Hyperedges (group relationships)
- **StructMind Core Tech Stack** — claude_structmind_app, claude_nextjs, claude_supabase, claude_claude_api, claude_vercel, claude_tailwind [EXTRACTED 1.00]
- **10 Life Flows** — claude_health_flow, claude_nutrition_flow, claude_reading_flow, claude_music_flow, claude_money_flow, claude_people_flow, claude_academic_flow, claude_work_flow, claude_projects_flow, claude_sports_flow [EXTRACTED 1.00]
- **Claude Skills Trio** — skill_plan_feature, skill_build_feature, skill_resume_build [EXTRACTED 1.00]
- **Locked Design Decisions** — decisions_d1_dark_only, decisions_d2_coffee_brown, decisions_d9_no_emoji, decisions_d11_typography, decisions_d12_linen_texture, decisions_d14_tactile [EXTRACTED 1.00]
- **Calendar Feature Architecture** — context_activity_calendar, context_weekly_strip, context_calendar_api, context_intensity_system [EXTRACTED 1.00]
- **Brain Dump Pipeline** — claude_brain_dump, claude_brain_dump_modal, claude_brain_dump_parser, claude_save_brain_dump, context_confirm_screen [EXTRACTED 1.00]

## Communities

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (33): daysAgo(), getActiveFlows(), getCurrentBook(), getFlowStreaks(), getGlobalStreak(), getLastWorkout(), getMonthlySpend(), getPinnedNote() (+25 more)

### Community 1 - "Community 1"
Cohesion: 0.09
Nodes (22): addMemoryNote(), addRecurringTask(), daysAgo(), getDayEntries(), getEodReview(), getFlowsLoggedBefore(), getMemoryNotes(), getRecurringTasks() (+14 more)

### Community 2 - "Community 2"
Cohesion: 0.07
Nodes (36): 10 Flows System, Academic Flow, Brain Dump Feature, Claude API (claude-sonnet-4-20250514), DB Schema, EOD Sign-off Feature, Health Flow, Money Flow (+28 more)

### Community 3 - "Community 3"
Cohesion: 0.09
Nodes (9): set(), getNutritionByDate(), getNutritionStats(), computeStreak(), getSportBreakdown(), getSportsSessions(), getSportsStats(), isSportType() (+1 more)

### Community 4 - "Community 4"
Cohesion: 0.13
Nodes (9): acceptSuggestion(), answerExerciseField(), answerNutritionField(), flash(), generateQuestions(), getExerciseWeightRange(), loadCtx(), patchItemRaw() (+1 more)

### Community 5 - "Community 5"
Cohesion: 0.12
Nodes (19): Design System, Session Protocol, Workflow Rules, Rationale: Typography Change from Inter, Rationale: Linen Texture Added, Rationale: Tactile Interaction Added, Rationale: Coffee Brown Color Change, Decision D11: Typography Stack (+11 more)

### Community 6 - "Community 6"
Cohesion: 0.16
Nodes (2): formatDate(), formatRelative()

### Community 7 - "Community 7"
Cohesion: 0.26
Nodes (14): base(), IconBell(), IconChart(), IconChevronDown(), IconClose(), IconDashboard(), IconFlame(), IconHealth() (+6 more)

### Community 8 - "Community 8"
Cohesion: 0.2
Nodes (0): 

### Community 9 - "Community 9"
Cohesion: 0.33
Nodes (5): cleanText(), handleMicToggle(), handleStopRecording(), sendToWhisper(), startRecording()

### Community 10 - "Community 10"
Cohesion: 0.33
Nodes (3): getCalendarData(), getDayEntries(), getWeeklyCalendarData()

### Community 11 - "Community 11"
Cohesion: 0.47
Nodes (4): computeWinsStreak(), getWorkLogs(), getWorkStats(), startOfWeek()

### Community 12 - "Community 12"
Cohesion: 0.5
Nodes (2): fetchUnsigned(), handleSignAll()

### Community 13 - "Community 13"
Cohesion: 0.5
Nodes (2): middleware(), updateSession()

### Community 14 - "Community 14"
Cohesion: 0.5
Nodes (0): 

### Community 15 - "Community 15"
Cohesion: 0.5
Nodes (0): 

### Community 16 - "Community 16"
Cohesion: 0.5
Nodes (0): 

### Community 17 - "Community 17"
Cohesion: 0.67
Nodes (3): getHealthStats(), getWorkoutEntries(), startOfMonth()

### Community 18 - "Community 18"
Cohesion: 0.67
Nodes (0): 

### Community 19 - "Community 19"
Cohesion: 0.67
Nodes (1): handleLogout()

### Community 20 - "Community 20"
Cohesion: 0.67
Nodes (0): 

### Community 21 - "Community 21"
Cohesion: 0.67
Nodes (0): 

### Community 22 - "Community 22"
Cohesion: 0.67
Nodes (0): 

### Community 23 - "Community 23"
Cohesion: 0.67
Nodes (0): 

### Community 24 - "Community 24"
Cohesion: 1.0
Nodes (0): 

### Community 25 - "Community 25"
Cohesion: 1.0
Nodes (0): 

### Community 26 - "Community 26"
Cohesion: 1.0
Nodes (0): 

### Community 27 - "Community 27"
Cohesion: 1.0
Nodes (0): 

### Community 28 - "Community 28"
Cohesion: 1.0
Nodes (0): 

### Community 29 - "Community 29"
Cohesion: 1.0
Nodes (0): 

### Community 30 - "Community 30"
Cohesion: 1.0
Nodes (0): 

### Community 31 - "Community 31"
Cohesion: 1.0
Nodes (0): 

### Community 32 - "Community 32"
Cohesion: 1.0
Nodes (0): 

### Community 33 - "Community 33"
Cohesion: 1.0
Nodes (0): 

### Community 34 - "Community 34"
Cohesion: 1.0
Nodes (0): 

### Community 35 - "Community 35"
Cohesion: 1.0
Nodes (0): 

### Community 36 - "Community 36"
Cohesion: 1.0
Nodes (0): 

### Community 37 - "Community 37"
Cohesion: 1.0
Nodes (0): 

### Community 38 - "Community 38"
Cohesion: 1.0
Nodes (0): 

### Community 39 - "Community 39"
Cohesion: 1.0
Nodes (0): 

### Community 40 - "Community 40"
Cohesion: 1.0
Nodes (0): 

### Community 41 - "Community 41"
Cohesion: 1.0
Nodes (0): 

### Community 42 - "Community 42"
Cohesion: 1.0
Nodes (0): 

### Community 43 - "Community 43"
Cohesion: 1.0
Nodes (0): 

### Community 44 - "Community 44"
Cohesion: 1.0
Nodes (0): 

### Community 45 - "Community 45"
Cohesion: 1.0
Nodes (0): 

### Community 46 - "Community 46"
Cohesion: 1.0
Nodes (0): 

### Community 47 - "Community 47"
Cohesion: 1.0
Nodes (0): 

### Community 48 - "Community 48"
Cohesion: 1.0
Nodes (0): 

### Community 49 - "Community 49"
Cohesion: 1.0
Nodes (0): 

### Community 50 - "Community 50"
Cohesion: 1.0
Nodes (0): 

### Community 51 - "Community 51"
Cohesion: 1.0
Nodes (0): 

### Community 52 - "Community 52"
Cohesion: 1.0
Nodes (0): 

### Community 53 - "Community 53"
Cohesion: 1.0
Nodes (0): 

### Community 54 - "Community 54"
Cohesion: 1.0
Nodes (0): 

### Community 55 - "Community 55"
Cohesion: 1.0
Nodes (0): 

### Community 56 - "Community 56"
Cohesion: 1.0
Nodes (0): 

### Community 57 - "Community 57"
Cohesion: 1.0
Nodes (1): User Preferences Table

### Community 58 - "Community 58"
Cohesion: 1.0
Nodes (1): Decision D3: Background System

### Community 59 - "Community 59"
Cohesion: 1.0
Nodes (1): Decision T5: Brain Dump Parser Returns JSON Only

### Community 60 - "Community 60"
Cohesion: 1.0
Nodes (1): Decision T7: Never Drop Columns Without Asking

### Community 61 - "Community 61"
Cohesion: 1.0
Nodes (1): Open Decision O2: Streak Calculation

### Community 62 - "Community 62"
Cohesion: 1.0
Nodes (1): Linear Design Reference

## Knowledge Gaps
- **31 isolated node(s):** `Music Flow`, `Sports Flow`, `Next.js 14 App Router`, `Vercel`, `Tailwind CSS v4` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 24`** (2 nodes): `flattenParsed()`, `brainDump.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (2 nodes): `layout.tsx`, `RootLayout()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (2 nodes): `page.tsx`, `SectionLabel()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 27`** (2 nodes): `page.tsx`, `MusicPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (2 nodes): `page.tsx`, `ProjectsPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (2 nodes): `page.tsx`, `AcademicPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (2 nodes): `page.tsx`, `MoneyPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 31`** (2 nodes): `page.tsx`, `PeoplePage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 32`** (2 nodes): `Card()`, `Card.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 33`** (2 nodes): `DashboardShell.tsx`, `handler()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 34`** (2 nodes): `Badge()`, `Badge.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (2 nodes): `Button()`, `Button.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 36`** (2 nodes): `Toast.tsx`, `Toast()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 37`** (2 nodes): `open()`, `BrainDumpBanner.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 38`** (2 nodes): `QuickGlance.tsx`, `daysLabel()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 39`** (2 nodes): `DayModal.tsx`, `handler()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 40`** (2 nodes): `BrainDumpSkeleton()`, `BrainDumpSkeleton.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 41`** (2 nodes): `useStreak.ts`, `useStreak()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (2 nodes): `createClient()`, `client.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 43`** (1 nodes): `next.config.mjs`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 44`** (1 nodes): `next-env.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 45`** (1 nodes): `postcss.config.js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 46`** (1 nodes): `css.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 47`** (1 nodes): `layout.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 48`** (1 nodes): `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 49`** (1 nodes): `loading.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 50`** (1 nodes): `DoodleBackground.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 51`** (1 nodes): `FlowPage.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 52`** (1 nodes): `KpiCard.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 53`** (1 nodes): `PageEntranceWrapper.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 54`** (1 nodes): `FlowsGrid.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 55`** (1 nodes): `motion.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 56`** (1 nodes): `brainDumpParser.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 57`** (1 nodes): `User Preferences Table`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 58`** (1 nodes): `Decision D3: Background System`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 59`** (1 nodes): `Decision T5: Brain Dump Parser Returns JSON Only`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 60`** (1 nodes): `Decision T7: Never Drop Columns Without Asking`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 61`** (1 nodes): `Open Decision O2: Streak Calculation`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 62`** (1 nodes): `Linear Design Reference`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createClient()` connect `Community 0` to `Community 1`, `Community 3`, `Community 4`, `Community 10`, `Community 11`, `Community 17`, `Community 19`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Why does `GET()` connect `Community 1` to `Community 0`, `Community 10`, `Community 3`, `Community 4`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `set()` connect `Community 3` to `Community 4`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Are the 57 inferred relationships involving `createClient()` (e.g. with `GET()` and `POST()`) actually correct?**
  _`createClient()` has 57 INFERRED edges - model-reasoned connections that need verification._
- **Are the 18 inferred relationships involving `GET()` (e.g. with `createClient()` and `getEodReview()`) actually correct?**
  _`GET()` has 18 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `POST()` (e.g. with `createClient()` and `saveEodReview()`) actually correct?**
  _`POST()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Music Flow`, `Sports Flow`, `Next.js 14 App Router` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._