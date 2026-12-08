---
name: carnival-booth-registration
description: Review additions, renames and removals of Carnival games for broken booth registration or unreachable game routes.
---

# Carnival booth registration

## Scope

Review changes to game identities, exports, registration and route lookup. Ignore ordinary gameplay edits that do not change these contracts.

## Method

For a new or renamed shipped game, trace the game folder, exported CarnivalGame ID, registration in src/games/index.ts and lookup by route. Flag a mismatch only if it makes a booth undiscoverable, produces a conflicting ID, or makes a booth route resolve to the wrong game. For removals, check for newly dangling registrations. Inspect unchanged neighbours when necessary to establish the reachable outcome; do not report inherited issues.

Do not require a manually placed midway booth: the registry drives that automatically. Do not treat tests, fixtures or unregistered private scaffolding as shipped games without evidence.

## Reporting

Anchor the finding to the changed line. Name the affected booth or route and which link in the chain breaks. One finding per root cause.
