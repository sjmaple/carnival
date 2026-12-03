import { describe, expect, it } from 'vitest';
import {
  MAX_BALLOONS,
  POINTS_PER_POP,
  ROUND_SECONDS,
  SPAWN_INTERVAL,
  createState,
  pop,
  saveRoundScore,
  spawn,
  step,
  type Balloon,
} from './game';

const balloon: Balloon = { x: 400, y: 250, radius: 30, speed: 90, colour: 'accent' };
const noRandom = () => 0.5;

describe('balloon pop', () => {
  it('starts with a full timer and no score', () => {
    const state = createState();
    expect(state.timeLeft).toBe(ROUND_SECONDS);
    expect(state.score).toBe(0);
    expect(state.phase).toBe('playing');
  });

  it('scores once per popped balloon', () => {
    const state = createState();
    state.balloons = [{ ...balloon }];
    expect(pop(state, 400, 250)).toBe(true);
    expect(state.score).toBe(POINTS_PER_POP);
    expect(state.balloons).toHaveLength(0);
    expect(pop(state, 400, 250)).toBe(false);
    expect(state.score).toBe(POINTS_PER_POP);
  });

  it('pops only the topmost balloon when two overlap', () => {
    const state = createState();
    state.balloons = [{ ...balloon }, { ...balloon }];
    pop(state, 400, 250);
    expect(state.balloons).toHaveLength(1);
    expect(state.score).toBe(POINTS_PER_POP);
  });

  it('scores nothing for an empty click', () => {
    const state = createState();
    state.balloons = [{ ...balloon }];
    expect(pop(state, 10, 10)).toBe(false);
    expect(state.score).toBe(0);
    expect(state.balloons).toHaveLength(1);
  });

  it('counts the timer down by dt without waiting in real time', () => {
    const state = createState();
    step(state, 10, noRandom);
    expect(state.timeLeft).toBe(ROUND_SECONDS - 10);
    expect(state.phase).toBe('playing');
  });

  it('ends the round when time runs out and stops accepting input', () => {
    const state = createState();
    state.balloons = [{ ...balloon }];
    step(state, ROUND_SECONDS + 5, noRandom);
    expect(state.timeLeft).toBe(0);
    expect(state.phase).toBe('over');
    const frozen = state.balloons.map((b) => ({ ...b }));
    expect(pop(state, frozen[0]?.x ?? 400, frozen[0]?.y ?? 250)).toBe(false);
    expect(state.score).toBe(0);
    step(state, 1, noRandom);
    expect(state.balloons).toEqual(frozen);
  });

  it('spawns balloons on a timer, up to a limit', () => {
    const state = createState();
    step(state, SPAWN_INTERVAL, noRandom);
    expect(state.balloons).toHaveLength(1);
    state.balloons = Array.from({ length: MAX_BALLOONS }, () => ({ ...balloon }));
    step(state, SPAWN_INTERVAL, noRandom);
    expect(state.balloons.length).toBeLessThanOrEqual(MAX_BALLOONS);
  });

  it('spawns below the floor and lets balloons rise away', () => {
    const state = createState();
    spawn(state, noRandom);
    const start = state.balloons[0].y;
    step(state, 0.1, () => 0.5);
    expect(state.balloons[0].y).toBeLessThan(start);
    step(state, 20, () => 0.5);
    expect(state.balloons.every((b) => b.y > -b.radius)).toBe(true);
  });

  it('saves a positive score once when the round is over', () => {
    const state = createState();
    state.score = POINTS_PER_POP * 3;
    state.phase = 'over';
    const saved: number[] = [];
    let recorded = saveRoundScore(state, false, (score) => saved.push(score));
    recorded = saveRoundScore(state, recorded, (score) => saved.push(score));
    expect(recorded).toBe(true);
    expect(saved).toEqual([POINTS_PER_POP * 3]);
  });

  it('does not save while the round is in progress', () => {
    const state = createState();
    state.score = POINTS_PER_POP;
    const saved: number[] = [];
    const recorded = saveRoundScore(state, false, (score) => saved.push(score));
    expect(recorded).toBe(false);
    expect(saved).toEqual([]);
  });
});
