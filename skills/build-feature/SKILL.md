---
name: build-feature
description: Implement exactly one step of a confirmed plan. Never builds more than one step per response. Always commits and reports what changed before stopping.
---

When invoked, do this in order:

1. State: "Building Step X: [description]"
2. Read the current state of any file before editing it. Use str_replace edits — never rewrite whole files unless they are new or completely broken.
3. Implement only this single step.
4. Rules during build:
   - Mobile first, test at 375px
   - No emoji — SVG icons only
   - No Inter font — Cormorant Garamond + DM Sans + DM Mono only
   - Use CSS variables from globals.css, never hardcode hex values
   - One component per file
5. Run: npx tsc --noEmit — fix any TypeScript errors before reporting done.
6. Commit: git add -A && git commit -m "Step X: [description]"
7. Output this summary:
   COMPLETED: Step X — [what was built]
   FILES CHANGED: [list]
   NEXT STEP: Step X+1 — [description]
   Say "build next" to continue.
8. Stop. Do not proceed to the next step automatically.
