# Pattern Match

Watch the lights, then repeat the pattern. Every pattern you match comes back
one step longer.

## How to play

- The booth has four pads. Each has its own shape and number as well as its own
  colour: 1 triangle, 2 circle, 3 square and 4 diamond.
- Each round starts with the booth lighting one pad. Wait for the lights to
  finish ("Watch…"), then repeat the pattern when the booth says "Your turn".
- Press a pad by clicking it, tapping it, or pressing its number key (`1` to `4`).
  Presses while the pattern is playing are ignored.
- When you repeat the whole pattern, the booth plays it again with one more pad
  on the end.
- One wrong pad ends the round.
- On the game over screen, click **Play again** (or press `Enter` or `Space`)
  for another round, or **Back to midway** to leave. `Escape` returns to the
  midway at any time.

## Scoring

You score one point for every pattern you repeat in full. A round that ends on
the first pattern scores 0.

Your final score is saved to the carnival's score board once, when a wrong pad
ends the round. Leaving the booth in the middle of a round saves nothing.

## Files

- `game.ts`: the game logic (`createState`, `step`, `press`, `litPad`,
  `recordFinalScore`, `padAt`, `padForKey`, `buttonAt`) and the `patternMatch`
  entry the midway registers.
- `game.test.ts`: tests for the game logic and for `start` cleaning up.
