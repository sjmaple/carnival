---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- **A score of 0 is a real score.** When a change records, counts, compares or displays scores or best scores (for example `recordScore`, `bestScore`, passport progress or midway best-score text), tell "no score yet" apart from zero with an explicit `=== undefined` / `!== undefined` check. Never use truthiness, `Boolean()`, `||` or a ternary on a score or best value, because that treats a recorded 0 as missing. Add a focused test with a recorded score of 0 that asserts the same outcome as a positive score (saved, counted as played, shown as `Best: 0`).
