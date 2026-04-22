# Graph Report - .  (2026-04-21)

## Corpus Check
- Large corpus: 751 files · ~105,566 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder, or use --no-semantic to run AST-only.

## Summary
- 9 nodes · 4 edges · 5 communities detected
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Sidebar Nav Component|Sidebar Nav Component]]
- [[_COMMUNITY_Flow Config Source of Truth|Flow Config Source of Truth]]
- [[_COMMUNITY_Flow Index Page|Flow Index Page]]
- [[_COMMUNITY_Flow Switcher Strip|Flow Switcher Strip]]
- [[_COMMUNITY_Dashboard Flows Grid|Dashboard Flows Grid]]

## God Nodes (most connected - your core abstractions)

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Communities

### Community 0 - "Sidebar Nav Component"
Cohesion: 0.5
Nodes (0): 

### Community 1 - "Flow Config Source of Truth"
Cohesion: 1.0
Nodes (0): 

### Community 2 - "Flow Index Page"
Cohesion: 1.0
Nodes (0): 

### Community 3 - "Flow Switcher Strip"
Cohesion: 1.0
Nodes (0): 

### Community 4 - "Dashboard Flows Grid"
Cohesion: 1.0
Nodes (0): 

## Knowledge Gaps
- **Thin community `Flow Config Source of Truth`** (2 nodes): `isFlowLive()`, `config.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Flow Index Page`** (1 nodes): `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Flow Switcher Strip`** (1 nodes): `FlowSwitcherStrip.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Dashboard Flows Grid`** (1 nodes): `FlowsGrid.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Not enough signal to generate questions. This usually means the corpus has no AMBIGUOUS edges, no bridge nodes, no INFERRED relationships, and all communities are tightly cohesive. Add more files or run with --mode deep to extract richer edges._