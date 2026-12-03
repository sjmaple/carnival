---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- **A score of 0 is valid.** Applies to any change that records, counts, compares or displays a score or best score. The shared scores module accepts `0` and uses `undefined` only for absence, so test absence with an explicit check such as `best !== undefined` and never with truthiness, `Boolean()`, `||`, or a ternary on the score or best value. Test expectation: add a focused test that a score of `0` is still recorded, counted as played and displayed as a score (for example `Best: 0`), alongside the absent case.
