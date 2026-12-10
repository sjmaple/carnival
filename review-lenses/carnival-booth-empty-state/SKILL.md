---
name: carnival-booth-empty-state
description: Review new or changed Carnival booth-specific empty-state prompts that do not name the booth they belong to.
---

# Carnival booth empty-state copy

## Scope

Review newly added or changed lines in `src/main.ts`, `src/midway/` and `src/games/**/game.ts` that produce player-visible empty-state or call-to-action text for a single booth, such as a prompt to play a first round or set a best score. The maintainer convention is that this copy names the booth itself, for example "Play a round of Balloon Pop to set your best score", so it makes sense when read on its own in the booth guide, a booth card or a list.

## Method

Follow the changed string to where it is shown. Flag it only when it is a booth-specific prompt, is new or changed in this diff, and neither contains the game's name (for example `game.name`) nor is built from a value that does. Do not flag unchanged existing copy, copy that is not tied to one booth (such as a midway-wide heading), score or best-score values, tests or fixtures. Do not report score-handling mistakes here; another lens covers them.

## Reporting

Report one finding per prompt, with title **Booth prompt does not name the booth**. Anchor on the changed line. Say that the text reads ambiguously outside its booth, and recommend interpolating the game's name into the prompt. Do not emit a finding just because a test is missing.
