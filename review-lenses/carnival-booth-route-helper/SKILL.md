---
name: carnival-booth-route-helper
description: Review new or changed Carnival booth links and navigation for inline `#/play/<id>` route construction instead of one shared route helper.
---

# Carnival booth route helper

## Scope

Review added or changed lines in `src/main.ts` and `src/midway/midway.ts` that build a booth route. Ignore unchanged lines, including existing inline `#/play/` routes: they do not exempt a new one, and rewriting them is not required.

## Method

Flag an added or changed template literal or string concatenation that builds a `#/play/` booth route inline, such as `#/play/${game.id}`, for a link `href`, `location.hash` or other navigation. Pass a call to a shared route helper, a line that only reads or parses the route, and the helper's own single definition. If no helper exists yet, flag the new inline route and suggest introducing one helper rather than repeating the format.

## Reporting

Anchor the finding to the changed line. Name the route being built and say that new or changed booth links should use one shared `#/play/<id>` helper. One finding per changed call site; do not ask for unrelated existing call sites to be rewritten.
