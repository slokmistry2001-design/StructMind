# Graph Report - .  (2026-04-21)

## Corpus Check
- 109 files · ~105,464 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 334 nodes · 342 edges · 63 communities detected
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 58 edges (avg confidence: 0.77)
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
1. `createClient() [server]` - 25 edges
2. `base()` - 16 edges
3. `createClient (Supabase server client)` - 13 edges
4. `DashboardPage` - 12 edges
5. `createClient() [browser]` - 11 edges
6. `KpiStripCard` - 10 edges
7. `BrainDumpConfirm` - 9 edges
8. `ParsedDump (brain dump parsed shape)` - 8 edges
9. `formatDate()` - 8 edges
10. `POST /api/transcribe` - 7 edges

## Surprising Connections (you probably didn't know these)
- `computeWinsStreak()` --conceptually_related_to--> `Open Decision O2: Streak Calculation`  [INFERRED]
  lib/supabase/work.ts → decisions-log.md
- `computeStreak() [sports]` --conceptually_related_to--> `Open Decision O2: Streak Calculation`  [INFERRED]
  lib/supabase/sports.ts → decisions-log.md
- `useStreak` --semantically_similar_to--> `getGlobalStreak`  [INFERRED] [semantically similar]
  hooks/useStreak.ts → lib/supabase/dashboard.ts
- `getQuickGlanceData()` --references--> `Quick Glance Server-Side Fetch Fix`  [INFERRED]
  lib/supabase/quickGlance.ts → context.md
- `updateStreak()` --conceptually_related_to--> `Open Decision O2: Streak Calculation`  [INFERRED]
  lib/actions/updateStreak.ts → decisions-log.md

## Hyperedges (group relationships)
- **Brain dump AI pipeline: clean → parse → confirm** — app_api_braindump_clean_route, app_api_braindump_route, types_braindump_parseddump, types_braindump_flattenparsed, types_braindump_confirmitem [INFERRED 0.90]
- **EOD review subsystem (route + helpers + DB table)** — app_api_eod_route, app_api_eod_entries_route, app_api_eod_unsigned_route, app_api_eod_recurring_tasks_route, app_api_eod_memory_notes_route, lib_supabase_eod_functions, db_eod_reviews [EXTRACTED 0.95]
- **Dashboard data layer (KPI + quick-glance + calendar routes share Supabase client pattern)** — app_api_dashboard_kpi_route, app_api_dashboard_quickglance_route, app_api_dashboard_calendar_route, app_api_dashboard_calendar_week_route, app_api_dashboard_calendar_day_route, lib_supabase_server_createclient [EXTRACTED 0.90]
- **Fully-implemented flow pages share the pattern: server auth → supabase data lib → KpiCard row → entry list cards** — reading_page, health_page, sports_page, work_page, nutrition_page, components_kpicard, lib_supabase_server [INFERRED 0.92]
- **Brain dump API trio (estimate, corrections, transcribe) together support the BrainDump voice pipeline** — estimate_route, corrections_route, transcribe_route, components_braindumpmodal [INFERRED 0.88]
- **Stub flow pages (Music, Money, People, Academic, Projects) all delegate to FlowPage placeholder — unimplemented flows** — music_page, money_page, people_page, academic_page, projects_page, components_flowpage [EXTRACTED 1.00]
- **How-To-Use documentation sections share ComponentPreview + FeatureCard composition pattern** — settingssection_settingssection, dashboard_dashboard, eodsignoff_eodsignoff, braindump_braindump, componentpreview_componentpreview, featurecard_featurecard [EXTRACTED 0.95]
- **EOD panel system: EodPanelController orchestrates EodPanel and EodDayReview via state machine** — eodpanelcontroller_eodpanelcontroller, eodpanel_eodpanel, eodreflection_eodreflection [EXTRACTED 0.92]
- **FLOW_ICONS registry routes flow keys to icon components, consumed by Sidebar and FlowPage** — icons_flow_icons, sidebar_sidebar, flowpage_flowpage [EXTRACTED 0.95]
- **Dashboard KPI data flow: server queries → KpiStrip → KpiStripCard with CountUp animation** — kpistrip_kpistrip, kpistrip_kpistripcard, kpistrip_countup, dashboard_getweeklystats, dashboard_getglobalstreak, dashboard_getmonthlyspend [INFERRED 0.85]
- **Brain Dump pipeline: Modal → Skeleton (loading) → Confirm → generateQuestions → saveBrainDump** — braindumpmodal_braindumpmodal, braindumpskeleton_braindumpskeleton, braindumpconfirm_braindumpconfirm, braindumpconfirm_generatequestions [EXTRACTED 0.95]
- **EOD Review flow: EodDayRow → EodDayReview orchestrates EodMissingPrompts + EodRecurringTasks + SignOffBtn** — eoddayrow_eoddayrow, eoddayreview_eoddayreview, eodmissingprompts_eodmissingprompts, eodrecurringtasks_eodrecurringtasks, eoddayreview_signoffbtn [EXTRACTED 0.92]
- **Supabase Data Layer Pattern: server createClient + typed interfaces + flow-specific query fns** — server_createclient_server, health_gethealthstats, reading_getreadingstats, sports_getsportsstats, work_getworkstats, eod_geteodreview, calendar_getcalendardata [INFERRED 0.90]
- **Brain Dump Save Pipeline: prompt → parser → saveBrainDump → updateStreak** — prompts_brain_dump_system_prompt, actions_savebraindump, actions_updatestreak, client_createclient_browser [EXTRACTED 1.00]
- **Streak Computation Cluster: multiple per-flow streak calculators + global updateStreak** — actions_updatestreak, sports_computestreak, work_computewinsstreak, decisions_open_o2_streak_calc [INFERRED 0.80]

## Communities

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (39): DayEntry interface, getDayEntries() [calendar], getWeeklyCalendarData(), WeeklyDay interface, Quick Glance Server-Side Fetch Fix, DayEntries type, EodReview type, getDayEntries() [eod] (+31 more)

### Community 1 - "Community 1"
Cohesion: 0.12
Nodes (27): Anthropic SDK client (claude-sonnet-4-20250514), POST /api/brain-dump/clean (Claude clean), POST /api/brain-dump (Claude parse), GET /api/dashboard/calendar/day, GET /api/dashboard/calendar, GET /api/dashboard/calendar/week, GET /api/dashboard/kpi (11-query KPI aggregation), GET /api/dashboard/quick-glance (+19 more)

### Community 2 - "Community 2"
Cohesion: 0.1
Nodes (16): Anthropic SDK client, POST /api/brain-dump/corrections, exercise_sets (Supabase table), DB table: nutrition_logs, DB table: people, DB table: project_logs, voice_corrections (Supabase table), POST /api/brain-dump/estimate (+8 more)

### Community 3 - "Community 3"
Cohesion: 0.1
Nodes (21): ActivityCalendar, Badge component, BrainDumpBanner, BrainDumpModal, FlowsGrid, GoalsWidget, PageEntranceWrapper, QuickGlance component (+13 more)

### Community 4 - "Community 4"
Cohesion: 0.13
Nodes (2): formatDate(), formatRelative()

### Community 5 - "Community 5"
Cohesion: 0.14
Nodes (18): BrainDump, StepBlock, ComponentPreview, Dashboard, WidgetDoc, EmptyState, EodPanel, SkeletonRow (+10 more)

### Community 6 - "Community 6"
Cohesion: 0.23
Nodes (16): base(), IconBell(), IconBrain(), IconChart(), IconChevronDown(), IconChevronRight(), IconDashboard(), IconFlame() (+8 more)

### Community 7 - "Community 7"
Cohesion: 0.12
Nodes (17): getCurrentBook, getLastWorkout, getMonthlySpend, getWeeklyStats, KpiCard, BarSparkline, CompareBar, CountUp (+9 more)

### Community 8 - "Community 8"
Cohesion: 0.13
Nodes (11): saveBrainDump(), updateStreak(), createClient() [browser], Open Decision O2: Streak Calculation, Open Decision O3: People Flow Manual Add, Decision P5: Brain Dump is Core Feature, Decision T4: Claude Model claude-sonnet-4-20250514, getGoals() (+3 more)

### Community 9 - "Community 9"
Cohesion: 0.12
Nodes (0): 

### Community 10 - "Community 10"
Cohesion: 0.18
Nodes (11): ConfirmItem (confirmation screen item), flattenParsed (ParsedDump → ConfirmItem[]), FLOW_CONFIG (flow label/color/icon map), FlowKey (union of 14 flow identifiers), ParsedDump (brain dump parsed shape), ParsedExercise, ParsedExpense, ParsedMeal (+3 more)

### Community 11 - "Community 11"
Cohesion: 0.24
Nodes (11): BrainDumpBanner, BodyStatsCard, BrainDumpConfirm, ExerciseCard, FLOW_HEX, generateQuestions, NutritionCard, SingleQuestionCard (+3 more)

### Community 12 - "Community 12"
Cohesion: 0.33
Nodes (6): DEMO_GOALS, GoalRow, GoalsWidget, DEMO_TODOS, TodoRow, TodoWidget

### Community 13 - "Community 13"
Cohesion: 0.6
Nodes (5): DeckCard, SwipeableDeck, formatWeekOf, pillFill, WeeklyStrip

### Community 14 - "Community 14"
Cohesion: 0.4
Nodes (5): EodRecurringTask (type), EodRecurringTasks, updateSession (Supabase session refresh), middleware (route guard), updateSession

### Community 15 - "Community 15"
Cohesion: 0.4
Nodes (5): Framer Motion Pattern (pageVariants, itemVariants, lib/motion.ts), Next Task Options (Music/Money/Journal/Vercel), build-feature skill, plan-feature skill, resume-build skill

### Community 16 - "Community 16"
Cohesion: 0.5
Nodes (0): 

### Community 17 - "Community 17"
Cohesion: 0.5
Nodes (4): ActivityCalendar, getGlobalStreak, DayModal, useStreak

### Community 18 - "Community 18"
Cohesion: 0.67
Nodes (0): 

### Community 19 - "Community 19"
Cohesion: 0.67
Nodes (3): Badge, Button, Toast

### Community 20 - "Community 20"
Cohesion: 0.67
Nodes (3): getFlowStreaks, FLOWS_GRID (config), FlowsGrid

### Community 21 - "Community 21"
Cohesion: 1.0
Nodes (0): 

### Community 22 - "Community 22"
Cohesion: 1.0
Nodes (0): 

### Community 23 - "Community 23"
Cohesion: 1.0
Nodes (0): 

### Community 24 - "Community 24"
Cohesion: 1.0
Nodes (0): 

### Community 25 - "Community 25"
Cohesion: 1.0
Nodes (2): EodMissingPrompts, PROMPT_CONFIG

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
Nodes (1): lib/supabase/nutrition (getNutritionStats, getNutritionByDate)

### Community 48 - "Community 48"
Cohesion: 1.0
Nodes (1): getTodayEntryCount

### Community 49 - "Community 49"
Cohesion: 1.0
Nodes (1): getActiveFlows

### Community 50 - "Community 50"
Cohesion: 1.0
Nodes (1): getPinnedNote

### Community 51 - "Community 51"
Cohesion: 1.0
Nodes (1): lib/supabase/work (getWorkStats, getWorkLogs)

### Community 52 - "Community 52"
Cohesion: 1.0
Nodes (1): CalendarDay interface

### Community 53 - "Community 53"
Cohesion: 1.0
Nodes (1): lib/supabase/reading (getReadingStats, getBooks, getCurrentBook)

### Community 54 - "Community 54"
Cohesion: 1.0
Nodes (1): ReadingStats interface

### Community 55 - "Community 55"
Cohesion: 1.0
Nodes (1): Goal interface

### Community 56 - "Community 56"
Cohesion: 1.0
Nodes (1): lib/supabase/health (getHealthStats, getWorkoutEntries)

### Community 57 - "Community 57"
Cohesion: 1.0
Nodes (1): Todo interface

### Community 58 - "Community 58"
Cohesion: 1.0
Nodes (1): lib/supabase/sports (getSportsStats, getSportsSessions, getSportBreakdown)

### Community 59 - "Community 59"
Cohesion: 1.0
Nodes (1): SportsStats interface

### Community 60 - "Community 60"
Cohesion: 1.0
Nodes (1): SportBreakdown interface

### Community 61 - "Community 61"
Cohesion: 1.0
Nodes (1): Decision P4: Flows Are Modular Toggle

### Community 62 - "Community 62"
Cohesion: 1.0
Nodes (1): Decision T6: One Table Per Flow

## Knowledge Gaps
- **120 isolated node(s):** `nextConfig (Next.js config)`, `FLOW_CONFIG (flow label/color/icon map)`, `ParsedExercise`, `ParsedMeal`, `ParsedExpense` (+115 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 21`** (2 nodes): `page.tsx`, `getSection()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 22`** (2 nodes): `TabNav.tsx`, `TabIcon()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 23`** (2 nodes): `HtuBackButton.tsx`, `HtuBackButton()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (2 nodes): `EodPanelController.tsx`, `EodPanelController()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (2 nodes): `EodMissingPrompts`, `PROMPT_CONFIG`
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
- **Thin community `Community 46`** (1 nodes): `motion.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 47`** (1 nodes): `lib/supabase/nutrition (getNutritionStats, getNutritionByDate)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 48`** (1 nodes): `getTodayEntryCount`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 49`** (1 nodes): `getActiveFlows`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 50`** (1 nodes): `getPinnedNote`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 51`** (1 nodes): `lib/supabase/work (getWorkStats, getWorkLogs)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 52`** (1 nodes): `CalendarDay interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 53`** (1 nodes): `lib/supabase/reading (getReadingStats, getBooks, getCurrentBook)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 54`** (1 nodes): `ReadingStats interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 55`** (1 nodes): `Goal interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 56`** (1 nodes): `lib/supabase/health (getHealthStats, getWorkoutEntries)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 57`** (1 nodes): `Todo interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 58`** (1 nodes): `lib/supabase/sports (getSportsStats, getSportsSessions, getSportBreakdown)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 59`** (1 nodes): `SportsStats interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 60`** (1 nodes): `SportBreakdown interface`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 61`** (1 nodes): `Decision P4: Flows Are Modular Toggle`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 62`** (1 nodes): `Decision T6: One Table Per Flow`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createClient() [server]` connect `Community 0` to `Community 8`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Why does `lib/supabase/server createClient` connect `Community 2` to `Community 3`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **What connects `nextConfig (Next.js config)`, `FLOW_CONFIG (flow label/color/icon map)`, `ParsedExercise` to the rest of the system?**
  _120 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._