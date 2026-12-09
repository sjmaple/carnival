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
  it('points a fresh browser at the first booth', () => {
    const board = createScoreBoard(memoryStorage());
    const progress = progressFor(passportFor(games, board.best).stamps);
    expect(progress).toMatchObject({ played: 0, remaining: 3, total: 3, complete: false });
    expect(progress.next?.id).toBe('water-cannon');
  });

  it('counts played booths and skips them when picking the next one', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 120);
    board.record('ring-toss', 15);
    const passport = passportFor(games, board.best);
    const progress = progressFor(passport.stamps);
    expect(progress).toMatchObject({ played: 2, remaining: 1, total: 3, complete: false });
    expect(progress.played).toBe(passport.playedCount);
    expect(progress.next?.id).toBe('coconut-shy');
  });

  it('is complete with no next booth once every booth is played', () => {
    const board = createScoreBoard(memoryStorage());
    for (const { id } of games) board.record(id, 10);
    const progress = progressFor(passportFor(games, board.best).stamps);
    expect(progress).toMatchObject({ played: 3, remaining: 0, total: 3, complete: true });
    expect(progress.next).toBeUndefined();
  });

  it('links to the existing play route', () => {
    expect(playHref(game('ring-toss'))).toBe('#/play/ring-toss');
  });
});
