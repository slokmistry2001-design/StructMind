---
type: community
cohesion: 0.05
members: 48
---

# External SDKs & UI Component Registry

**Cohesion:** 0.05 - loosely connected
**Members:** 48 nodes

## Members
- [[ActivityCalendar]] - code - components/dashboard/ActivityCalendar.tsx
- [[Anthropic SDK client]] - code - app/api/brain-dump/estimate/route.ts
- [[Badge component]] - code - components/ui/Badge.tsx
- [[BrainDumpBanner]] - code - components/dashboard/BrainDumpBanner.tsx
- [[BrainDumpModal]] - code - components/brain-dump/BrainDumpModal.tsx
- [[Card component]] - code - components/ui/Card.tsx
- [[DB table nutrition_logs]] - code - app/api/transcribe/route.ts
- [[DB table people]] - code - app/api/transcribe/route.ts
- [[DB table project_logs]] - code - app/api/transcribe/route.ts
- [[DashboardLayout]] - code - app/(dashboard)/layout.tsx
- [[DashboardPage]] - code - app/(dashboard)/page.tsx
- [[DashboardShell]] - code - components/ui/DashboardShell.tsx
- [[DoodleBackground]] - code - components/ui/DoodleBackground.tsx
- [[EodPanelController]] - code - components/eod/EodPanelController.tsx
- [[FlowLoading (skeleton)]] - code - app/(dashboard)/flow/loading.tsx
- [[FlowsGrid]] - code - components/dashboard/FlowsGrid.tsx
- [[GoalsWidget]] - code - components/dashboard/GoalsWidget.tsx
- [[HealthPage]] - code - app/(dashboard)/flow/health/page.tsx
- [[Icons (IconPencil, IconSearch, IconBell, etc.)]] - code - components/ui/Icons.tsx
- [[KpiCard component]] - code - components/dashboard/KpiCard.tsx
- [[LoginPage]] - code - app/(auth)/login/page.tsx
- [[NutritionPage]] - code - app/(dashboard)/flow/nutrition/page.tsx
- [[OpenAI SDK (Whisper)]] - code - app/api/transcribe/route.ts
- [[POST apibrain-dumpcorrections]] - code - app/api/brain-dump/corrections/route.ts
- [[POST apibrain-dumpestimate]] - code - app/api/brain-dump/estimate/route.ts
- [[POST apitranscribe]] - code - app/api/transcribe/route.ts
- [[PageEntranceWrapper]] - code - components/dashboard/PageEntranceWrapper.tsx
- [[QuickGlance component]] - code - components/dashboard/QuickGlance.tsx
- [[ReadingPage]] - code - app/(dashboard)/flow/reading/page.tsx
- [[Sidebar component]] - code - components/ui/Sidebar.tsx
- [[SignupPage]] - code - app/(auth)/signup/page.tsx
- [[SportsPage]] - code - app/(dashboard)/flow/sports/page.tsx
- [[SwipeableDeck]] - code - components/ui/SwipeableDeck.tsx
- [[Toast component]] - code - components/ui/Toast.tsx
- [[TodoWidget]] - code - components/dashboard/TodoWidget.tsx
- [[TopBar]] - code - components/ui/TopBar.tsx
- [[WeeklyStrip component]] - code - components/ui/WeeklyStrip.tsx
- [[WorkPage]] - code - app/(dashboard)/flow/work/page.tsx
- [[libsupabaseclient createClient]] - code - lib/supabase/client.ts
- [[libsupabasedashboard (getTodayEntryCount, getGlobalStreak, getFlowStreaks, getPinnedNote)]] - code - lib/supabase/dashboard.ts
- [[libsupabasehealth (getHealthStats, getWorkoutEntries)]] - code - lib/supabase/health.ts
- [[libsupabasenutrition (getNutritionStats, getNutritionByDate)]] - code - lib/supabase/nutrition.ts
- [[libsupabasequickGlance getQuickGlanceData]] - code - lib/supabase/quickGlance.ts
- [[libsupabasereading (getReadingStats, getBooks, getCurrentBook)]] - code - lib/supabase/reading.ts
- [[libsupabaseserver createClient]] - code - lib/supabase/server.ts
- [[libsupabasesports (getSportsStats, getSportsSessions, getSportBreakdown)]] - code - lib/supabase/sports.ts
- [[libsupabasework (getWorkStats, getWorkLogs)]] - code - lib/supabase/work.ts
- [[voice_corrections (Supabase table)]] - document - app/api/brain-dump/clean/route.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/External_SDKs_&_UI_Component_Registry
SORT file.name ASC
```

## Connections to other communities
- 4 edges to [[_COMMUNITY_Auth, Calendar & How-To-Use Routing]]
- 3 edges to [[_COMMUNITY_Supabase Data Modules (NutritionSportsWork)]]
- 2 edges to [[_COMMUNITY_AI API Routes & Dashboard REST Endpoints]]
- 1 edge to [[_COMMUNITY_Dashboard Data Layer & KPI Aggregation]]

## Top bridge nodes
- [[libsupabaseserver createClient]] - degree 18, connects to 3 communities
- [[POST apitranscribe]] - degree 7, connects to 1 community
- [[voice_corrections (Supabase table)]] - degree 2, connects to 1 community