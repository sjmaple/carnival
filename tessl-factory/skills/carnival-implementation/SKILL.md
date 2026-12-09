---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

### Share one booth-link helper

When a change links to a booth (`#/play/<id>`), such as a midway link, a Passport row or a Next up link, build the route through one shared helper rather than a new template string. If no helper exists yet, add it once, use it in the code you touch, and don't add another construction site. The route parser may still match the pattern. Regression test: assert the helper returns `#/play/<id>` for a game, and that the new link's `href` equals the helper's output.
