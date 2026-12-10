---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- **Booth-specific empty-state copy names the booth.** When you add or change a player-visible prompt tied to one booth (for example "Play a round to set your best score"), build it from the game's name, such as ``Play a round of ${game.name} to set your best score``, so it makes sense read on its own. Leave unrelated existing copy alone. Test expectation: a focused test of the prompt helper asserts the returned text contains the game's name.
