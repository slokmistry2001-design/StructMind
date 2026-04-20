---
type: community
cohesion: 0.10
members: 31
---

# AI API Routes & Dashboard REST Endpoints

**Cohesion:** 0.10 - loosely connected
**Members:** 31 nodes

## Members
- [[Anthropic SDK client (claude-sonnet-4-20250514)]] - code - app/api/brain-dump/route.ts
- [[BRAIN_DUMP_SYSTEM_PROMPT  BRAIN_DUMP_MODEL]] - code - lib/prompts/brainDumpParser.ts
- [[Calendar Supabase helpers (getCalendarData, getWeeklyCalendarData, getDayEntries)]] - code - lib/supabase/calendar.ts
- [[EOD Supabase helpers (getEodReview, saveEodReview, etc.)]] - code - lib/supabase/eod.ts
- [[GET apidashboardcalendar]] - code - app/api/dashboard/calendar/route.ts
- [[GET apidashboardcalendarday]] - code - app/api/dashboard/calendar/day/route.ts
- [[GET apidashboardcalendarweek]] - code - app/api/dashboard/calendar/week/route.ts
- [[GET apidashboardkpi (11-query KPI aggregation)]] - code - app/api/dashboard/kpi/route.ts
- [[GET apidashboardquick-glance]] - code - app/api/dashboard/quick-glance/route.ts
- [[GET apieodentries (day entries + flows)]] - code - app/api/eod/entries/route.ts
- [[GET apieodunsigned]] - code - app/api/eod/unsigned/route.ts
- [[GETPOST apieod (EOD review CRUD)]] - code - app/api/eod/route.ts
- [[GETPOST apieodmemory-notes]] - code - app/api/eod/memory-notes/route.ts
- [[GETPOSTPATCH apieodrecurring-tasks]] - code - app/api/eod/recurring-tasks/route.ts
- [[HowToUseLayout (auth-gated layout)]] - code - app/how-to-use/layout.tsx
- [[HowToUsePage (8-tab guide page)]] - code - app/how-to-use/page.tsx
- [[PATCH apieodentry (multi-table update)]] - code - app/api/eod/entry/route.ts
- [[POST apibrain-dump (Claude parse)]] - code - app/api/brain-dump/route.ts
- [[POST apibrain-dumpclean (Claude clean)]] - code - app/api/brain-dump/clean/route.ts
- [[TABS  TabKey (how-to-use tab definitions)]] - code - components/how-to-use/tabs.ts
- [[TabNav (how-to-use tab navigation)]] - code - components/how-to-use/TabNav.tsx
- [[books (Supabase table)]] - document - app/api/dashboard/quick-glance/route.ts
- [[brain_dumps (Supabase table)]] - document - app/api/brain-dump/route.ts
- [[createClient (Supabase server client)]] - code - lib/supabase/server.ts
- [[eod_reviews (Supabase table)]] - document - app/api/eod/route.ts
- [[exercise_sets (Supabase table)]] - document - app/api/dashboard/quick-glance/route.ts
- [[expenses (Supabase table)]] - document - app/api/dashboard/kpi/route.ts
- [[todos (Supabase table)]] - document - app/api/dashboard/kpi/route.ts
- [[user_preferences (Supabase table)]] - document - app/api/brain-dump/clean/route.ts
- [[user_streaks (Supabase table)]] - document - app/api/dashboard/kpi/route.ts
- [[workout_logs (Supabase table)]] - document - app/api/dashboard/quick-glance/route.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/AI_API_Routes_&_Dashboard_REST_Endpoints
SORT file.name ASC
```

## Connections to other communities
- 2 edges to [[_COMMUNITY_External SDKs & UI Component Registry]]
- 1 edge to [[_COMMUNITY_EOD Day Review Components]]
- 1 edge to [[_COMMUNITY_App Shell Sidebar, TopBar & FlowPage]]

## Top bridge nodes
- [[POST apibrain-dumpclean (Claude clean)]] - degree 6, connects to 1 community
- [[POST apibrain-dump (Claude parse)]] - degree 5, connects to 1 community
- [[HowToUseLayout (auth-gated layout)]] - degree 3, connects to 1 community
- [[exercise_sets (Supabase table)]] - degree 2, connects to 1 community