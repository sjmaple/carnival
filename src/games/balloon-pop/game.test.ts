import { describe, expect, it } from 'vitest';
import {
  MAX_BALLOONS,
  POINTS_PER_POP,
  ROUND_SECONDS,
  REDUCED_BURST_SECONDS,
  BURST_SECONDS,
  SHAKE_PIXELS,
  SPAWN_INTERVAL,
  addPopEffects,
  createEffects,
  createState,
  pop,
  popBalloon,
  shakeOffset,
  stepEffects,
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
});

describe('balloon pop reduced motion', () => {
  it('shakes and plays a full burst by default', () => {
    const effects = createEffects();
    addPopEffects(effects, balloon, false);
    expect(effects.bursts[0].duration).toBe(BURST_SECONDS);
    expect(effects.shakeLeft).toBeGreaterThan(0);
    const { x, y } = shakeOffset(effects, false);
    expect(Math.abs(x) + Math.abs(y)).toBeGreaterThan(0);
    expect(Math.abs(x)).toBeLessThanOrEqual(SHAKE_PIXELS);
  });

  it('skips the shake and shortens the burst when reduced motion is on', () => {
    const effects = createEffects();
    addPopEffects(effects, balloon, true);
    expect(effects.shakeLeft).toBe(0);
    expect(shakeOffset(effects, true)).toEqual({ x: 0, y: 0 });
    expect(effects.bursts[0].duration).toBe(REDUCED_BURST_SECONDS);
    expect(REDUCED_BURST_SECONDS).toBeLessThan(BURST_SECONDS);
  });

  it('clears effects as time passes', () => {
    const effects = createEffects();
    addPopEffects(effects, balloon, false);
    stepEffects(effects, BURST_SECONDS + 0.01);
    expect(effects.bursts).toHaveLength(0);
    expect(shakeOffset(effects, false)).toEqual({ x: 0, y: 0 });
  });

  it('scores and moves balloons the same with or without the preference', () => {
    const run = (reduced: boolean) => {
      const state = createState();
      const effects = createEffects();
      state.balloons = [{ ...balloon }];
      const popped = popBalloon(state, 400, 250);
      if (popped) addPopEffects(effects, popped, reduced);
      step(state, 1, noRandom);
      stepEffects(effects, 1);
      return state;
    };
    expect(run(true)).toEqual(run(false));
  });
});
