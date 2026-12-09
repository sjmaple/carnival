---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- **A score of 0 is a valid score.** When a change saves, counts or displays scores (for example gating `recordScore`, or choosing between `Best: n` and a "play a round" prompt), never use truthiness (`!score`, `!best`, `best ? … : …`, `||`) to decide whether a score exists. Absence is `undefined`; compare with `undefined` explicitly. Test expectation: add a focused zero-score test showing a finished zero-point round is saved exactly once and a recorded best of 0 displays as a score, not as the no-score prompt.
