---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- **A score of 0 is a valid score.** Applies to any change that records, counts or displays a score or a best score. Tell absence from zero with an explicit `=== undefined` / `!== undefined` check, as the shared scores module does (it returns `undefined` only when nothing is recorded). Never use truthiness, `Boolean()`, `||` or a ternary on a score or best value. Test expectation: add a focused test where the score is `0` and assert it is still recorded, counted as played and shown as `0`, not as missing.
