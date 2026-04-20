---
type: community
cohesion: 0.33
members: 6
---

# Flow Config & Architecture Decisions

**Cohesion:** 0.33 - loosely connected
**Members:** 6 nodes

## Members
- [[Decision P4 Flows Are Modular Toggle]] - document - decisions-log.md
- [[Decision T6 One Table Per Flow]] - document - decisions-log.md
- [[FLOW_CONFIG constant]] - code - lib/flows/config.ts
- [[FlowKey type]] - code - lib/flows/config.ts
- [[HIDDEN_FLOWS constant]] - code - lib/flows/config.ts
- [[isFlowLive()_1]] - code - lib/flows/config.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Flow_Config_&_Architecture_Decisions
SORT file.name ASC
```

## Connections to other communities
- 1 edge to [[_COMMUNITY_Auth, Calendar & How-To-Use Routing]]

## Top bridge nodes
- [[FLOW_CONFIG constant]] - degree 6, connects to 1 community