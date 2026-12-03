import { describe, expect, it } from 'vitest';
import { createScoreBoard, type CarnivalGame } from '../carnival';
import { passportFor } from './passport';
import { passportProgress, playHref } from './progress';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function game(id: string): CarnivalGame {
  return { id, name: id, description: `${id} booth`, start: () => () => {} };
}

const games = ['water-cannon', 'coconut-shy', 'ring-toss'].map(game);

function progressAfter(scores: [string, number][]) {
  const board = createScoreBoard(memoryStorage());
  for (const [gameId, score] of scores) board.record(gameId, score);
  return passportProgress(passportFor(games, board.best).stamps);
}

describe('passport progress', () => {
  it('points a fresh browser at the first booth', () => {
    const progress = progressAfter([]);
    expect(progress.playedCount).toBe(0);
    expect(progress.remainingCount).toBe(3);
    expect(progress.nextBooth?.id).toBe('water-cannon');
    expect(progress.complete).toBe(false);
  });

  it('points at the first unplayed booth once some are played', () => {
    const progress = progressAfter([
      ['water-cannon', 120],
      ['ring-toss', 15],
    ]);
    expect(progress.playedCount).toBe(2);
    expect(progress.remainingCount).toBe(1);
    expect(progress.nextBooth?.id).toBe('coconut-shy');
    expect(progress.complete).toBe(false);
  });

  it('is complete with no next booth once every booth is played', () => {
    const progress = progressAfter([
      ['water-cannon', 120],
      ['coconut-shy', 40],
      ['ring-toss', 15],
    ]);
    expect(progress.playedCount).toBe(3);
    expect(progress.remainingCount).toBe(0);
    expect(progress.nextBooth).toBeUndefined();
    expect(progress.complete).toBe(true);
  });

  it('is not complete when there are no booths', () => {
    const progress = passportProgress([]);
    expect(progress).toEqual({
      playedCount: 0,
      remainingCount: 0,
      nextBooth: undefined,
      complete: false,
    });
  });

  it('links to the existing play route', () => {
    expect(playHref(game('ring-toss'))).toBe('#/play/ring-toss');
  });
});
