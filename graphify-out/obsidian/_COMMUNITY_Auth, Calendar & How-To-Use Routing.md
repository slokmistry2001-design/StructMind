---
type: community
cohesion: 0.07
members: 54
---

# Auth, Calendar & How-To-Use Routing

**Cohesion:** 0.07 - loosely connected
**Members:** 54 nodes

## Members
- [[Book interface]] - code - lib/supabase/reading.ts
- [[CurrentBook interface]] - code - lib/supabase/reading.ts
- [[DayEntries type]] - code - lib/supabase/eod.ts
- [[DayEntry interface]] - code - lib/supabase/calendar.ts
- [[EodReview type]] - code - lib/supabase/eod.ts
- [[ExerciseSet interface]] - code - lib/supabase/health.ts
- [[HealthStats interface]] - code - lib/supabase/health.ts
- [[HowToUseLayout()]] - code - app/how-to-use/layout.tsx
- [[LIVE_FLOWS constant]] - code - lib/flows/config.ts
- [[UnsignedDay type]] - code - lib/supabase/eod.ts
- [[WeeklyDay interface]] - code - lib/supabase/calendar.ts
- [[WorkLog interface]] - code - lib/supabase/work.ts
- [[WorkoutEntry interface]] - code - lib/supabase/health.ts
- [[addMemoryNote()]] - code - lib/supabase/eod.ts
- [[addRecurringTask()]] - code - lib/supabase/eod.ts
- [[calendar.ts]] - code - lib/supabase/calendar.ts
- [[createClient()_1]] - code - lib/supabase/server.ts
- [[createClient() server]] - code - lib/supabase/server.ts
- [[daysAgo()_2]] - code - lib/supabase/eod.ts
- [[eod.ts]] - code - lib/supabase/eod.ts
- [[fmtTime()]] - code - lib/supabase/calendar.ts
- [[getBooks()]] - code - lib/supabase/reading.ts
- [[getCalendarData()]] - code - lib/supabase/calendar.ts
- [[getCurrentBook()_1]] - code - lib/supabase/reading.ts
- [[getDayEntries()]] - code - lib/supabase/calendar.ts
- [[getDayEntries()_1]] - code - lib/supabase/eod.ts
- [[getEodReview()]] - code - lib/supabase/eod.ts
- [[getFlowsLoggedBefore()]] - code - lib/supabase/eod.ts
- [[getHealthStats()]] - code - lib/supabase/health.ts
- [[getMemoryNotes()]] - code - lib/supabase/eod.ts
- [[getReadingStats()]] - code - lib/supabase/reading.ts
- [[getRecurringTasks()]] - code - lib/supabase/eod.ts
- [[getUnsignedDays()]] - code - lib/supabase/eod.ts
- [[getWeeklyCalendarData()]] - code - lib/supabase/calendar.ts
- [[getWorkLogs()]] - code - lib/supabase/work.ts
- [[getWorkoutEntries()]] - code - lib/supabase/health.ts
- [[handleLogin()]] - code - app/(auth)/login/page.tsx
- [[handleSignup()]] - code - app/(auth)/signup/page.tsx
- [[health.ts]] - code - lib/supabase/health.ts
- [[isoDate()_1]] - code - lib/supabase/eod.ts
- [[layout.tsx_1]] - code - app/how-to-use/layout.tsx
- [[page.tsx_2]] - code - app/(auth)/login/page.tsx
- [[page.tsx_1]] - code - app/(auth)/signup/page.tsx
- [[reading.ts]] - code - lib/supabase/reading.ts
- [[saveBrainDump()]] - code - lib/actions/saveBrainDump.ts
- [[saveBrainDump.ts]] - code - lib/actions/saveBrainDump.ts
- [[saveEodReview()]] - code - lib/supabase/eod.ts
- [[server.ts]] - code - lib/supabase/server.ts
- [[startOfMonth()_2]] - code - lib/supabase/health.ts
- [[startOfWeek()_1]] - code - lib/supabase/reading.ts
- [[toDateStr()]] - code - lib/supabase/calendar.ts
- [[toggleRecurringTask()]] - code - lib/supabase/eod.ts
- [[updateStreak()]] - code - lib/actions/updateStreak.ts
- [[updateStreak.ts]] - code - lib/actions/updateStreak.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Auth,_Calendar_&_How-To-Use_Routing
SORT file.name ASC
```

## Connections to other communities
- 15 edges to [[_COMMUNITY_Brain Dump & Dashboard API Routes (AST)]]
- 13 edges to [[_COMMUNITY_Server Actions, Streak & GoalsTodo Widgets]]
- 12 edges to [[_COMMUNITY_Supabase Data Modules (NutritionSportsWork)]]
- 9 edges to [[_COMMUNITY_Dashboard Data Layer & KPI Aggregation]]
- 4 edges to [[_COMMUNITY_External SDKs & UI Component Registry]]
- 2 edges to [[_COMMUNITY_App Shell Sidebar, TopBar & FlowPage]]
- 2 edges to [[_COMMUNITY_Brain Dump Confirm & Review Pipeline]]
- 2 edges to [[_COMMUNITY_Quick Glance Server Query]]
- 1 edge to [[_COMMUNITY_Flow Config & Architecture Decisions]]

## Top bridge nodes
- [[createClient()_1]] - degree 60, connects to 7 communities
- [[createClient() server]] - degree 25, connects to 3 communities
- [[eod.ts]] - degree 13, connects to 1 community
- [[getUnsignedDays()]] - degree 8, connects to 1 community
- [[getDayEntries()_1]] - degree 7, connects to 1 community