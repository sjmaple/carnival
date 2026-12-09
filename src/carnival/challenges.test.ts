import { describe, expect, it } from 'vitest';
import { CHALLENGES, challengeProgress, distinctBoothsRule, positiveScoreRule } from './challenges';
import { createScoreBoard } from './scores';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function status(board: ReturnType<typeof createScoreBoard>, gameIds?: string[]) {
  return challengeProgress(board.history(), gameIds).map((p) => [
    p.challenge.id,
    p.progress,
    p.complete,
  ]);
}

describe('carnival challenges', () => {
  it('starts with two booths and a positive score', () => {
    expect(CHALLENGES.map((c) => [c.id, c.target])).toEqual([
      ['two-booths', 2],
      ['on-the-board', 1],
    ]);
  });

  it('shows no progress in a fresh browser', () => {
    expect(status(createScoreBoard(memoryStorage()))).toEqual([
      ['two-booths', 0, false],
      ['on-the-board', 0, false],
    ]);
  });

  it('counts a zero score as a finished round but not as a positive score', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 0);
    board.record('ring-toss', 0);
    expect(status(board)).toEqual([
      ['two-booths', 2, true],
      ['on-the-board', 0, false],
    ]);
  });

  it('completes the positive score challenge with any score above zero', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('ring-toss', 1);
    expect(status(board)).toEqual([
      ['two-booths', 1, false],
      ['on-the-board', 1, true],
    ]);
  });

  it('counts replays of one booth once', () => {
    const board = createScoreBoard(memoryStorage());
    for (const score of [0, 10, 20, 30]) board.record('water-cannon', score);
    expect(status(board)[0]).toEqual(['two-booths', 1, false]);
    board.record('coconut-shy', 5);
    board.record('ring-toss', 5);
    expect(status(board)[0]).toEqual(['two-booths', 2, true]);
  });

  it('keeps progress across a reload and leaves stored scores untouched', () => {
    const storage = memoryStorage();
    createScoreBoard(storage).record('water-cannon', 0);
    createScoreBoard(storage).record('coconut-shy', 12);
    const stored = storage.data.get('tessl-carnival:scores');

    const reloaded = createScoreBoard(storage);
    expect(status(reloaded)).toEqual([
      ['two-booths', 2, true],
      ['on-the-board', 1, true],
    ]);
    expect(storage.data.get('tessl-carnival:scores')).toBe(stored);
  });

  it('counts scores stored before challenges existed', () => {
    const stored = JSON.stringify([
      { gameId: 'water-cannon', score: 0, at: 1 },
      { gameId: 'water-cannon', score: 0, at: 2 },
    ]);
    const board = createScoreBoard(memoryStorage({ 'tessl-carnival:scores': stored }));
    expect(status(board)).toEqual([
      ['two-booths', 1, false],
      ['on-the-board', 0, false],
    ]);
  });

  it('only counts the given games when asked to', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 0);
    board.record('retired-booth', 50);
    expect(status(board, ['water-cannon', 'ring-toss'])).toEqual([
      ['two-booths', 1, false],
      ['on-the-board', 0, false],
    ]);
  });

  it('builds new challenges from the same rules', () => {
    const board = createScoreBoard(memoryStorage());
    for (const id of ['a', 'b', 'c']) board.record(id, 0);
    const custom = [distinctBoothsRule('three', 'Three', 3), positiveScoreRule('pos', 'Pos')];
    const progress = challengeProgress(board.history(), undefined, custom);
    expect(progress.map((p) => [p.challenge.id, p.progress, p.complete])).toEqual([
      ['three', 3, true],
      ['pos', 0, false],
    ]);
    expect(progress[0].challenge.description).toBe('Finish a round at 3 different booths.');
  });

  it('never reports more progress than the target', () => {
    const board = createScoreBoard(memoryStorage());
    for (const id of ['a', 'b', 'c', 'd']) board.record(id, 1);
    expect(status(board)[0]).toEqual(['two-booths', 2, true]);
  });
});
