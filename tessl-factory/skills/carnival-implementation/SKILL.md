---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

### A zero score is a finished score, not a missing one

Applies when code reads, records, displays or counts a score or best score (round-end handoff, scoreboards, the midway booth list and card, the passport).

- Treat `undefined` as "no score" and `0` as a valid recorded score. Compare with `!== undefined` (or `typeof score === "number"`), never with truthiness such as `Boolean(score)`, `score ||` or `if (!best)`.
- A round that ends with zero points still calls `recordScore` once, and a booth with a recorded zero counts as played and shows `Best: 0`.
- Check: add a test with a score of `0` for each path you touch, and assert it is recorded, shown and counted as played, distinct from no score.

