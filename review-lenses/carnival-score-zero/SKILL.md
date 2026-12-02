---
name: carnival-score-zero
description: Review changed Carnival logic for mistakes that treat a valid numeric score of zero as missing or skip recording it.
---

# Carnival score integrity

## Scope

Review newly added or changed TypeScript around loading, displaying, recording, or counting completed scores. The shared score API uses undefined for an absent best score; 0 is a valid score. A completed round can score zero.

## Method

Follow the changed value to its source. Flag truthiness guards, boolean coercion, or logical-OR fallbacks only when the score can actually be zero and the new behaviour hides it, fails to persist it, or counts completed play as unplayed. Do not flag a deliberate positive-score rule, an explicit undefined check, nullish coalescing that matches the contract, a test fixture, or unchanged pre-existing code.

## Reporting

Report one finding per root cause, with title **Zero score treated as missing**. Anchor on the changed line. Explain the concrete outcome when the score is 0, and recommend preserving 0 and distinguishing it from missing data. Do not emit a finding just because a test is missing.
