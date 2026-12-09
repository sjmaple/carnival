---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- **A score of 0 is a valid score.** Applies to any change that records, counts, ranks or displays scores (round-end saving, Passport progress, midway text). Never use a truthiness test (`!score`, `!best`, `best ? … : …`, `score || …`) to decide whether a score exists or should be saved, counted or shown; compare with `undefined` explicitly, and save a finished round exactly once whatever its score. Test expectation: add a focused test that a finished round scoring 0 is recorded, counted as played and displayed as a score, while an unfinished round is not saved.
