---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- **A score of 0 is a real score.** Applies when a change saves, displays or counts scores (round-end `recordScore`, Passport progress, midway best-score text). Decide whether a score exists by comparing with `undefined`, or by using the shared `bestScore` result explicitly. Never use truthiness (`!score`, `!best`, `best ? … : …`) for this, because `0` is accepted and persisted by the shared scores module. Test expectation: add a focused test with a score of `0` showing it is saved, counted as played and displayed as a best score, while an absent score stays unplayed.
