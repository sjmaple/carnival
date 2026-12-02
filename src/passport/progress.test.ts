import { describe, expect, it } from 'vitest';
import { createScoreBoard, type CarnivalGame } from '../carnival';
import { passportFor } from './passport';
import { playHref, progressFor } from './progress';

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

describe('passport progress', () => {
  it('suggests the first booth in a fresh browser', () => {
    const board = createScoreBoard(memoryStorage());
    const progress = progressFor(passportFor(games, board.best).stamps);
    expect(progress).toMatchObject({ played: 0, remaining: 3, total: 3 });
    expect(progress.next?.game.id).toBe('water-cannon');
    expect(playHref(progress.next!)).toBe('#/play/water-cannon');
  });

  it('suggests the next unplayed booth once some are played', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 120);
    board.record('ring-toss', 15);
    const progress = progressFor(passportFor(games, board.best).stamps);
    expect(progress).toMatchObject({ played: 2, remaining: 1, total: 3 });
    expect(progress.next?.game.id).toBe('coconut-shy');
    expect(playHref(progress.next!)).toBe('#/play/coconut-shy');
  });

  it('has no suggestion once every booth is played', () => {
    const board = createScoreBoard(memoryStorage());
    for (const { id } of games) board.record(id, 10);
    const progress = progressFor(passportFor(games, board.best).stamps);
    expect(progress).toMatchObject({ played: 3, remaining: 0, total: 3 });
    expect(progress.next).toBeUndefined();
  });

  it('has nothing to suggest with no booths', () => {
    expect(progressFor([])).toEqual({ played: 0, remaining: 0, total: 0, next: undefined });
  });
});
