# Balloon Pop

Pop the balloons as they rise before the 30 seconds run out.

## How to play

- Balloons float up from the bottom of the booth. Click one to pop it.
- A round lasts 30 seconds. When time is up, clicks stop counting.
- Click again on the game over screen to play another round.

## Scoring

- Each popped balloon scores 10 points, once. Overlapping balloons pop one at a time.
- A click on empty space scores nothing, and balloons that float away are lost.

## Motion

Popping a balloon plays a short ring burst and a brief screen shake. When the
browser asks for reduced motion (`prefers-reduced-motion: reduce`), the shake is
dropped and the burst is a still ring that fades in a fraction of a second.
Balloon movement, scoring and clicks are the same either way.

Your final score is saved to the carnival's score board once, when the round ends.

## Files

- `game.ts`: the game logic (`createState`, `spawn`, `pop`, `step`), the pop
  effects (`addPopEffects`, `stepEffects`, `shakeOffset`) and the `balloonPop`
  entry the midway registers.
- `game.test.ts`: tests for scoring, the round timer and the reduced-motion
  effects, which run on a fake clock by passing `dt` to `step`.
