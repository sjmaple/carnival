import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BUTTONS,
  LEAD_IN,
  LIGHT_GAP,
  LIGHT_ON,
  PADS,
  buttonAt,
  createState,
  litPad,
  padAt,
  padForKey,
  patternMatch,
  playbackLength,
  press,
  recordFinalScore,
  step,
  type PatternMatchState,
} from './game';

/** Always picks the same pad, so sequences are predictable. */
const pick = (pad: number) => () => pad / PADS.length;

function finishPlayback(state: PatternMatchState) {
  step(state, playbackLength(state));
}

function repeatSequence(state: PatternMatchState, random = pick(0)) {
  for (const pad of [...state.sequence]) press(state, pad, random);
}

describe('pattern match', () => {
  it('starts a round with one pad, playing back, and no score', () => {
    const state = createState(pick(2));
    expect(state.sequence).toEqual([2]);
    expect(state.phase).toBe('playback');
    expect(state.score).toBe(0);
  });

  it('lights each pad of the sequence in turn during playback', () => {
    const state = createState(pick(1));
    state.sequence = [1, 3];
    expect(litPad(state)).toBeNull();
    step(state, LEAD_IN + LIGHT_ON / 2);
    expect(litPad(state)).toBe(1);
    step(state, LIGHT_ON / 2 + LIGHT_GAP / 2);
    expect(litPad(state)).toBeNull();
    step(state, LIGHT_GAP / 2 + LIGHT_ON / 2);
    expect(litPad(state)).toBe(3);
    expect(state.phase).toBe('playback');
  });

  it('hands over to the player once playback has finished', () => {
    const state = createState(pick(0));
    step(state, playbackLength(state) - 0.01);
    expect(state.phase).toBe('playback');
    step(state, 0.01);
    expect(state.phase).toBe('input');
  });

  it('ignores input during playback', () => {
    const state = createState(pick(0));
    expect(press(state, 0)).toBe('ignored');
    expect(state.phase).toBe('playback');
    expect(state.inputIndex).toBe(0);
    expect(state.score).toBe(0);
  });

  it('adds one step to the same sequence after each completed sequence', () => {
    const state = createState(pick(0));
    finishPlayback(state);
    expect(press(state, 0, pick(3))).toBe('complete');
    expect(state.sequence).toEqual([0, 3]);
    expect(state.score).toBe(1);
    expect(state.phase).toBe('playback');

    finishPlayback(state);
    expect(press(state, 0, pick(1))).toBe('correct');
    expect(press(state, 3, pick(1))).toBe('complete');
    expect(state.sequence).toEqual([0, 3, 1]);
    expect(state.score).toBe(2);
  });

  it('ends the round on a wrong pad, scoring only completed sequences', () => {
    const state = createState(pick(0));
    finishPlayback(state);
    repeatSequence(state, pick(2));
    finishPlayback(state);
    expect(press(state, 0)).toBe('correct');
    expect(press(state, 1)).toBe('wrong');
    expect(state.phase).toBe('over');
    expect(state.score).toBe(1);
    expect(press(state, 2)).toBe('ignored');
  });

  it('saves the final score exactly once, including a score of zero', () => {
    const record = vi.fn();
    const state = createState(pick(0));
    recordFinalScore(state, record);
    expect(record).not.toHaveBeenCalled();

    finishPlayback(state);
    press(state, 1);
    recordFinalScore(state, record);
    recordFinalScore(state, record);
    step(state, 1);
    recordFinalScore(state, record);
    expect(record).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith(0);
  });

  it('starts a fresh round on restart that records its own score', () => {
    const record = vi.fn();
    let state = createState(pick(0));
    finishPlayback(state);
    repeatSequence(state);
    finishPlayback(state);
    press(state, 3);
    recordFinalScore(state, record);

    state = createState(pick(1));
    expect(state).toMatchObject({ sequence: [1], phase: 'playback', score: 0, recorded: false });
    finishPlayback(state);
    press(state, 2);
    recordFinalScore(state, record);
    expect(record.mock.calls).toEqual([[1], [0]]);
  });

  it('finds pads by point and by key', () => {
    PADS.forEach((pad, i) => {
      expect(padAt(pad.x + pad.size / 2, pad.y + pad.size / 2)).toBe(i);
      expect(padForKey(pad.key)).toBe(i);
    });
    expect(padAt(5, 5)).toBeNull();
    expect(padForKey('x')).toBeNull();
  });

  it('gives every pad its own shape and label', () => {
    expect(new Set(PADS.map((p) => p.shape)).size).toBe(PADS.length);
    expect(new Set(PADS.map((p) => p.key)).size).toBe(PADS.length);
  });

  it('finds the replay and midway buttons on the game over screen', () => {
    for (const button of BUTTONS) {
      expect(buttonAt(button.x + 1, button.y + 1)).toBe(button.action);
    }
    expect(buttonAt(0, 0)).toBeNull();
  });
});

describe('pattern match start', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('cancels the pending frame and removes every listener it added', () => {
    const listeners = new Set<string>();
    const target = () => ({
      addEventListener: (type: string) => listeners.add(type),
      removeEventListener: (type: string) => listeners.delete(type),
    });
    let nextFrame = 0;
    let pending: FrameRequestCallback | undefined;
    const cancelAnimationFrame = vi.fn();
    vi.stubGlobal('window', { ...target(), location: { hash: '' } });
    vi.stubGlobal('performance', { now: () => 0 });
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      pending = callback;
      return ++nextFrame;
    });
    vi.stubGlobal('cancelAnimationFrame', cancelAnimationFrame);

    const ctx = new Proxy({}, { get: () => () => undefined, set: () => true });
    const canvas = {
      ...target(),
      style: { touchAction: 'auto' },
      getContext: () => ctx,
    } as unknown as HTMLCanvasElement;

    const stop = patternMatch.start(canvas);
    pending?.(16);
    expect(listeners.size).toBeGreaterThan(0);
    expect(canvas.style.touchAction).toBe('none');

    stop();
    expect(cancelAnimationFrame).toHaveBeenCalledWith(nextFrame);
    expect(listeners.size).toBe(0);
    expect(canvas.style.touchAction).toBe('auto');
  });
});
