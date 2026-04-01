---
name: plan-feature
description: Break any feature request into a precise implementation plan before writing a single line of code. Use at the start of every new feature, phase, or significant change. DO NOT start coding until the plan is confirmed.
---

When invoked, do this in order:

1. Read CLAUDE.md and context.md before anything else.
2. Restate what is being built in 2-3 sentences.
3. List every file that will be created or modified with full paths.
4. Break the work into numbered steps — max 8 steps, each touching 1-3 files, each with a clear done condition.
5. Flag any risks: schema changes, shared component changes, env variable additions.
6. Stop. Output: "Plan complete. Confirm to begin Step 1, or request changes." Do not write any code.

Rules:
- Never skip planning and go straight to coding
- Never plan more than 8 steps — split into two plans if needed
- Always respect LOCKED decisions from decisions-log.md
