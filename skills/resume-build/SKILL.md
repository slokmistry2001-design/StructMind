---
name: resume-build
description: Resume work after a token limit, context reset, or interrupted session. Audits what exists, finds the exact gap, and continues from the next missing step only.
---

When invoked, do this in order:

1. Read CLAUDE.md and context.md.
2. Check the file system to see what actually exists vs what should exist for the current phase. Use bash to check — do not assume.
3. Check git log for the last commit to understand what was last completed.
4. Run: grep -r "emoji\|👋\|❤️\|🏀\|🎵\|📚\|💰" --include="*.tsx" --include="*.ts" -l to find any emoji violations.
5. Produce this audit:
   COMPLETED: [list what exists and is correct]
   MISSING: [list what is absent or broken]
   RESUMING FROM: [exact next step]
6. Propose only the next single step. Do not catch up multiple steps at once.
7. Wait for confirmation before building anything.
8. Once confirmed, follow the build-feature skill for implementation.
