---
name: carnival-game-lifecycle
description: Review Carnival route and game changes for animation, timer, or input work that survives leaving a booth.
---

# Carnival game lifecycle

## Scope

Read changed game and midway start/stop logic and the route that mounts it. Follow setup and teardown together. Only report a regression introduced by the diff.

## Method

- Match session-owned listeners by target, event, callback identity and capture mode. An AbortSignal or a helper is fine if it actually releases the listener at teardown.
- Check that teardown cancels the currently queued frame or timer, or that a stop guard prevents a queued callback from doing work or scheduling another callback.
- Check that leaving or switching routes reaches the outgoing teardown before remounting. Ignore intentional application-lifetime listeners, and do not require cleanup for pure state helpers.
- Report only with a concrete path such as entering a booth, leaving, entering again, and one key press reaching both sessions. Do not flag a theoretical leak when cleanup is reachable through a shared helper.

## Reporting

Report one finding per root cause, anchored to the changed line. Identify the resource, the route transition that leaves it active and the smallest correction.
