---
type: community
cohesion: 0.15
members: 20
---

# Supabase Data Modules (Nutrition/Sports/Work)

**Cohesion:** 0.15 - loosely connected
**Members:** 20 nodes

## Members
- [[DayGroup (type)]] - code - lib/supabase/nutrition.ts
- [[NutritionStats (type)]] - code - lib/supabase/nutrition.ts
- [[SPORT_KEYWORDS constant]] - code - lib/supabase/sports.ts
- [[WorkStats interface]] - code - lib/supabase/work.ts
- [[computeStreak()]] - code - lib/supabase/sports.ts
- [[computeWinsStreak()]] - code - lib/supabase/work.ts
- [[getNutritionByDate()]] - code - lib/supabase/nutrition.ts
- [[getNutritionStats()]] - code - lib/supabase/nutrition.ts
- [[getSportBreakdown()]] - code - lib/supabase/sports.ts
- [[getSportsSessions()]] - code - lib/supabase/sports.ts
- [[getSportsStats()]] - code - lib/supabase/sports.ts
- [[getWorkStats()]] - code - lib/supabase/work.ts
- [[hasContent()]] - code - lib/supabase/work.ts
- [[isSportType()]] - code - lib/supabase/sports.ts
- [[nutrition.ts]] - code - lib/supabase/nutrition.ts
- [[set()_1]] - code - components/eod/EodDayReview.tsx
- [[sports.ts]] - code - lib/supabase/sports.ts
- [[startOfWeek()_2]] - code - lib/supabase/sports.ts
- [[startOfWeek()]] - code - lib/supabase/work.ts
- [[work.ts]] - code - lib/supabase/work.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Supabase_Data_Modules_(Nutrition/Sports/Work)
SORT file.name ASC
```

## Connections to other communities
- 12 edges to [[_COMMUNITY_Auth, Calendar & How-To-Use Routing]]
- 4 edges to [[_COMMUNITY_Brain Dump & Dashboard API Routes (AST)]]
- 3 edges to [[_COMMUNITY_External SDKs & UI Component Registry]]
- 2 edges to [[_COMMUNITY_Server Actions, Streak & GoalsTodo Widgets]]
- 1 edge to [[_COMMUNITY_EOD Day Review Detail (SaveReopenNotes)]]
- 1 edge to [[_COMMUNITY_Brain Dump Confirm & Review Pipeline]]

## Top bridge nodes
- [[getSportsStats()]] - degree 9, connects to 2 communities
- [[set()_1]] - degree 6, connects to 2 communities
- [[work.ts]] - degree 6, connects to 2 communities
- [[getSportBreakdown()]] - degree 6, connects to 2 communities
- [[getNutritionByDate()]] - degree 5, connects to 2 communities