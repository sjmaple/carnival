# Balloon Pop

Pop the balloons as they rise before the 30 seconds run out.

## How to play

- Balloons float up from the bottom of the booth. Click one to pop it.
- A round lasts 30 seconds. When time is up, clicks stop counting.
- Click again on the game over screen to play another round.

## Scoring

- Each popped balloon scores 10 points, once. Overlapping balloons pop one at a time.
- A click on empty space scores nothing, and balloons that float away are lost.

Your final score is saved to the carnival's score board once, when the round ends.

With sound effects turned on in the carnival's Settings, each pop chimes and the
end of the round plays a fanfare.

## Files

- `game.ts`: the game logic (`createState`, `spawn`, `pop`, `step`) and the
  `balloonPop` entry the midway registers.
- `game.test.ts`: tests for scoring and the round timer, which run on a fake clock
  by passing `dt` to `step`.
