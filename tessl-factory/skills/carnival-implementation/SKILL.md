---
name: carnival-implementation
description: Apply Carnival's repository-specific implementation guidance when building a Linear ticket, including shared conventions and focused tests.
---

# Carnival implementation

Read the Linear acceptance criteria and AGENTS.md before editing. Follow the shared implementation skill for issue, branch and PR handling. Scores go through the shared Carnival helpers; follow the existing contract and add focused tests for the behaviour being changed. Run the project's checks before opening the PR.

## Learned implementation guidance

Add narrowly scoped rules here only when real review evidence shows a repeated mistake. Keep each rule actionable and testable.

- **Booth route URLs:** when you add or change a booth link or navigation that builds a `#/play/<id>` URL (an `href` or `location.hash`), build it through one shared route helper, introducing the helper once if it does not exist, instead of writing the route inline at the call site. Do not rewrite unrelated existing call sites. Test expectation: a focused test for the helper checks that it returns `#/play/<id>` for a game id, and the new or changed link uses it.
