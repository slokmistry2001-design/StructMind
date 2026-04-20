---
type: community
cohesion: 0.11
members: 19
---

# App Shell: Sidebar, TopBar & FlowPage

**Cohesion:** 0.11 - loosely connected
**Members:** 19 nodes

## Members
- [[ConfirmItem (confirmation screen item)]] - code - types/brainDump.ts
- [[FLOW_CONFIG (flow labelcoloricon map)]] - code - types/brainDump.ts
- [[FlowKey (union of 14 flow identifiers)]] - code - types/brainDump.ts
- [[FlowPage.tsx]] - code - components/ui/FlowPage.tsx
- [[Icon components (IconHealth, IconNutrition, …)]] - code - components/ui/Icons.tsx
- [[ParsedDump (brain dump parsed shape)]] - code - types/brainDump.ts
- [[ParsedExercise]] - code - types/brainDump.ts
- [[ParsedExpense]] - code - types/brainDump.ts
- [[ParsedMeal]] - code - types/brainDump.ts
- [[ParsedPerson]] - code - types/brainDump.ts
- [[ParsedSong]] - code - types/brainDump.ts
- [[ParsedTodoItem]] - code - types/brainDump.ts
- [[Sidebar.tsx]] - code - components/ui/Sidebar.tsx
- [[TopBar.tsx]] - code - components/ui/TopBar.tsx
- [[flattenParsed (ParsedDump → ConfirmItem)]] - code - types/brainDump.ts
- [[handleClick()]] - code - components/ui/TopBar.tsx
- [[handleLogout()]] - code - components/ui/Sidebar.tsx
- [[handleSignOut()]] - code - components/ui/TopBar.tsx
- [[toggleFlow()]] - code - components/ui/Sidebar.tsx

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/App_Shell:_Sidebar,_TopBar_&_FlowPage
SORT file.name ASC
```

## Connections to other communities
- 2 edges to [[_COMMUNITY_Auth, Calendar & How-To-Use Routing]]
- 1 edge to [[_COMMUNITY_AI API Routes & Dashboard REST Endpoints]]

## Top bridge nodes
- [[ParsedDump (brain dump parsed shape)]] - degree 8, connects to 1 community
- [[handleLogout()]] - degree 2, connects to 1 community
- [[handleSignOut()]] - degree 2, connects to 1 community