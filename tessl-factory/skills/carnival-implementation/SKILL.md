---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- When adding or changing an exported helper in `src/` that takes a state or other object, type the parameter as only the fields the body reads (for example `Pick<BalloonPopState, 'phase' | 'score'>`), not the whole type. Leave unchanged existing helpers alone. Test expectation: the helper's unit test passes a minimal object containing just those fields, with no unrelated state.
