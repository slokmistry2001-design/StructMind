# Graph Report - .  (2026-04-21)

## Corpus Check
- 109 files · ~103,050 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 320 nodes · 321 edges · 65 communities detected
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 41 edges (avg confidence: 0.75)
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
- [[_COMMUNITY_Community 63|Community 63]]
- [[_COMMUNITY_Community 64|Community 64]]

## God Nodes (most connected - your core abstractions)
1. `createClient() [server]` - 25 edges
2. `base()` - 16 edges
3. `createClient (Supabase server client)` - 13 edges
4. `DashboardPage` - 11 edges
5. `createClient() [browser]` - 11 edges
6. `KpiStripCard` - 10 edges
7. `BrainDumpConfirm` - 9 edges
8. `ParsedDump (brain dump parsed shape)` - 8 edges
9. `formatDate()` - 8 edges
10. `POST /api/transcribe` - 7 edges

## Surprising Connections (you probably didn't know these)
- `getGlobalStreak` --semantically_similar_to--> `useStreak`  [INFERRED] [semantically similar]
  lib/supabase/dashboard.ts → hooks/useStreak.ts
- `POST /api/brain-dump (Claude parse)` --shares_data_with--> `ParsedDump (brain dump parsed shape)`  [INFERRED]
  app/api/brain-dump/route.ts → types/brainDump.ts
- `DoodleBackground` --conceptually_related_to--> `DashboardLayout`  [INFERRED]
  components/ui/DoodleBackground.tsx → app/(dashboard)/layout.tsx
- `updateSession` --conceptually_related_to--> `BrainDumpModal`  [INFERRED]
  lib/supabase/middleware.ts → components/brain-dump/BrainDumpModal.tsx
- `middleware (route guard)` --conceptually_related_to--> `HowToUseLayout (auth-gated layout)`  [INFERRED]
  middleware.ts → app/how-to-use/layout.tsx

## Communities

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (33): DayEntry interface, getDayEntries() [calendar], getWeeklyCalendarData(), WeeklyDay interface, DayEntries type, EodReview type, getDayEntries() [eod], getEodReview() (+25 more)

### Community 1 - "Community 1"
Cohesion: 0.1
Nodes (31): Anthropic SDK client (claude-sonnet-4-20250514), POST /api/brain-dump/clean (Claude clean), POST /api/brain-dump (Claude parse), GET /api/dashboard/calendar/day, GET /api/dashboard/calendar, GET /api/dashboard/calendar/week, GET /api/dashboard/kpi (11-query KPI aggregation), GET /api/dashboard/quick-glance (+23 more)

### Community 2 - "Community 2"
Cohesion: 0.11
Nodes (20): ActivityCalendar, Badge component, BrainDumpBanner, BrainDumpModal, GoalsWidget, PageEntranceWrapper, QuickGlance component, SwipeableDeck (+12 more)

### Community 3 - "Community 3"
Cohesion: 0.13
Nodes (2): formatDate(), formatRelative()

### Community 4 - "Community 4"
Cohesion: 0.14
Nodes (18): BrainDump, StepBlock, ComponentPreview, Dashboard, WidgetDoc, EmptyState, EodPanel, SkeletonRow (+10 more)

### Community 5 - "Community 5"
Cohesion: 0.23
Nodes (16): base(), IconBell(), IconBrain(), IconChart(), IconChevronDown(), IconChevronRight(), IconDashboard(), IconFlame() (+8 more)

### Community 6 - "Community 6"
Cohesion: 0.12
Nodes (0): 

### Community 7 - "Community 7"
Cohesion: 0.12
Nodes (17): getCurrentBook, getLastWorkout, getMonthlySpend, getWeeklyStats, KpiCard, BarSparkline, CompareBar, CountUp (+9 more)

### Community 8 - "Community 8"
Cohesion: 0.16
Nodes (11): Anthropic SDK client, POST /api/brain-dump/corrections, DB table: nutrition_logs, DB table: people, DB table: project_logs, POST /api/brain-dump/estimate, lib/supabase/server createClient, getMusicStats() (+3 more)

### Community 9 - "Community 9"
Cohesion: 0.18
Nodes (14): BrainDumpBanner, BodyStatsCard, BrainDumpConfirm, ExerciseCard, FLOW_HEX, generateQuestions, NutritionCard, SingleQuestionCard (+6 more)

### Community 10 - "Community 10"
Cohesion: 0.18
Nodes (11): ConfirmItem (confirmation screen item), flattenParsed (ParsedDump → ConfirmItem[]), FLOW_CONFIG (flow label/color/icon map), FlowKey (union of 14 flow identifiers), ParsedDump (brain dump parsed shape), ParsedExercise, ParsedExpense, ParsedMeal (+3 more)

### Community 11 - "Community 11"
Cohesion: 0.22
Nodes (5): saveBrainDump(), updateStreak(), createClient() [browser], getGoals(), getTodos()

### Community 12 - "Community 12"
Cohesion: 0.38
Nodes (3): getMoneyStats(), startOfMonth(), startOfWeek()

### Community 13 - "Community 13"
Cohesion: 0.33
Nodes (6): DEMO_GOALS, GoalRow, GoalsWidget, DEMO_TODOS, TodoRow, TodoWidget

### Community 14 - "Community 14"
Cohesion: 0.6
Nodes (5): DeckCard, SwipeableDeck, formatWeekOf, pillFill, WeeklyStrip

### Community 15 - "Community 15"
Cohesion: 0.5
Nodes (0): 

### Community 16 - "Community 16"
Cohesion: 0.5
Nodes (4): ActivityCalendar, getGlobalStreak, DayModal, useStreak

### Community 17 - "Community 17"
Cohesion: 0.67
Nodes (0): 

### Community 18 - "Community 18"
Cohesion: 0.67
Nodes (3): Badge, Button, Toast

### Community 19 - "Community 19"
Cohesion: 1.0
Nodes (0): 

### Community 20 - "Community 20"
Cohesion: 1.0
Nodes (0): 

### Community 21 - "Community 21"
Cohesion: 1.0
Nodes (0): 

### Community 22 - "Community 22"
Cohesion: 1.0
Nodes (0): 

### Community 23 - "Community 23"
Cohesion: 1.0
Nodes (2): EodMissingPrompts, PROMPT_CONFIG

### Community 24 - "Community 24"
Cohesion: 1.0
Nodes (2): DayGroup (type), getNutritionByDate

### Community 25 - "Community 25"
Cohesion: 1.0
Nodes (2): getNutritionStats, NutritionStats (type)

### Community 26 - "Community 26"
Cohesion: 1.0
Nodes (0): 

### Community 27 - "Community 27"
Cohesion: 1.0
Nodes (1): nextConfig (Next.js config)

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
Nodes (1): RootLayout (global HTML shell)

### Community 32 - "Community 32"
Cohesion: 1.0
Nodes (1): FlowLoading (skeleton)

### Community 33 - "Community 33"
Cohesion: 1.0
Nodes (0): 

### Community 34 - "Community 34"
Cohesion: 1.0
Nodes (1): ProjectsPage

### Community 35 - "Community 35"
Cohesion: 1.0
Nodes (1): AcademicPage

### Community 36 - "Community 36"
Cohesion: 1.0
Nodes (1): PeoplePage

### Community 37 - "Community 37"
Cohesion: 1.0
Nodes (1): Card component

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
Nodes (1): HowItWorksCard

### Community 42 - "Community 42"
Cohesion: 1.0
Nodes (0): 

### Community 43 - "Community 43"
Cohesion: 1.0
Nodes (1): EodDayRow

### Community 44 - "Community 44"
Cohesion: 1.0
Nodes (1): KpiCard component

### Community 45 - "Community 45"
Cohesion: 1.0
Nodes (1): PageEntranceWrapper

### Community 46 - "Community 46"
Cohesion: 1.0
Nodes (0): 

### Community 47 - "Community 47"
Cohesion: 1.0
Nodes (0): 

### Community 48 - "Community 48"
Cohesion: 1.0
Nodes (1): lib/supabase/nutrition (getNutritionStats, getNutritionByDate)

### Community 49 - "Community 49"
Cohesion: 1.0
Nodes (1): getTodayEntryCount

### Community 50 - "Community 50"
Cohesion: 1.0
Nodes (1): getActiveFlows

### Community 51 - "Community 51"
Cohesion: 1.0
Nodes (1): getPinnedNote

### Community 52 - "Community 52"
Cohesion: 1.0
Nodes (1): getFlowStreaks

### Community 53 - "Community 53"
Cohesion: 1.0
Nodes (1): lib/supabase/work (getWorkStats, getWorkLogs)

### Community 54 - "Community 54"
Cohesion: 1.0
Nodes (1): CalendarDay interface

### Community 55 - "Community 55"
Cohesion: 1.0
Nodes (1): lib/supabase/reading (getReadingStats, getBooks, getCurrentBook)

### Community 56 - "Community 56"
Cohesion: 1.0
Nodes (1): ReadingStats interface

### Community 57 - "Community 57"
Cohesion: 1.0
Nodes (1): Goal interface

### Community 58 - "Community 58"
Cohesion: 1.0
Nodes (1): lib/supabase/health (getHealthStats, getWorkoutEntries)

### Community 59 - "Community 59"
Cohesion: 1.0
Nodes (1): Todo interface

### Community 60 - "Community 60"
Cohesion: 1.0
Nodes (1): lib/supabase/sports (getSportsStats, getSportsSessions, getSportBreakdown)

### Community 61 - "Community 61"
Cohesion: 1.0
Nodes (1): SportsStats interface

### Community 62 - "Community 62"
Cohesion: 1.0
Nodes (1): SportBreakdown interface

### Community 63 - "Community 63"
Cohesion: 1.0
Nodes (1): BRAIN_DUMP_SYSTEM_PROMPT

### Community 64 - "Community 64"
Cohesion: 1.0
Nodes (1): BRAIN_DUMP_MODEL constant

## Knowledge Gaps
- **114 isolated node(s):** `nextConfig (Next.js config)`, `FLOW_CONFIG (flow label/color/icon map)`, `ParsedExercise`, `ParsedMeal`, `ParsedExpense` (+109 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 19`** (2 nodes): `page.tsx`, `getSection()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 20`** (2 nodes): `TabNav.tsx`, `TabIcon()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 21`** (2 nodes): `HtuBackButton.tsx`, `HtuBackButton()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 22`** (2 nodes): `EodPanelController.tsx`, `EodPanelController()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 23`** (2 nodes): `EodMissingPrompts`, `PROMPT_CONFIG`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (2 nodes): `DayGroup (type)`, `getNutritionByDate`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (2 nodes): `getNutritionStats`, `NutritionStats (type)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (2 nodes): `isFlowLive()`, `config.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 27`** (1 nodes): `nextConfig (Next.js config)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 28`** (1 nodes): `next-env.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 29`** (1 nodes): `postcss.config.js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 30`** (1 nodes): `css.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 31`** (1 nodes): `RootLayout (global HTML shell)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 32`** (1 nodes): `FlowLoading (skeleton)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 33`** (1 nodes): `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 34`** (1 nodes): `ProjectsPage`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 35`** (1 nodes): `AcademicPage`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 36`** (1 nodes): `PeoplePage`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 37`** (1 nodes): `Card component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 38`** (1 nodes): `FlowSwitcherStrip.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 39`** (1 nodes): `FlowPage.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 40`** (1 nodes): `tabs.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 41`** (1 nodes): `HowItWorksCard`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 42`** (1 nodes): `Tips.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 43`** (1 nodes): `EodDayRow`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 44`** (1 nodes): `KpiCard component`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 45`** (1 nodes): `PageEntranceWrapper`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 46`** (1 nodes): `FlowsGrid.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 47`** (1 nodes): `motion.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 48`** (1 nodes): `lib/supabase/nutrition (getNutritionStats, getNutritionByDate)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 49`** (1 nodes): `getTodayEntryCount`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 50`** (1 nodes): `getActiveFlows`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 51`** (1 nodes): `getPinnedNote`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 52`** (1 nodes): `getFlowStreaks`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 53`** (1 nodes): `lib/supabase/work (getWorkStats, getWorkLogs)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 54`** (1 nodes): `CalendarDay interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 55`** (1 nodes): `lib/supabase/reading (getReadingStats, getBooks, getCurrentBook)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 56`** (1 nodes): `ReadingStats interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 57`** (1 nodes): `Goal interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 58`** (1 nodes): `lib/supabase/health (getHealthStats, getWorkoutEntries)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 59`** (1 nodes): `Todo interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 60`** (1 nodes): `lib/supabase/sports (getSportsStats, getSportsSessions, getSportBreakdown)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 61`** (1 nodes): `SportsStats interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 62`** (1 nodes): `SportBreakdown interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 63`** (1 nodes): `BRAIN_DUMP_SYSTEM_PROMPT`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 64`** (1 nodes): `BRAIN_DUMP_MODEL constant`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `lib/supabase/server createClient` connect `Community 8` to `Community 2`, `Community 12`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Why does `createClient() [server]` connect `Community 0` to `Community 11`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `nextConfig (Next.js config)`, `FLOW_CONFIG (flow label/color/icon map)`, `ParsedExercise` to the rest of the system?**
  _114 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.13 - nodes in this community are weakly interconnected._