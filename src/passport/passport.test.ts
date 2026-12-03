import { describe, expect, it } from 'vitest';
import { createScoreBoard, type CarnivalGame } from '../carnival';
import { explorerTarget, passportFor, progressFor } from './passport';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function game(id: string): CarnivalGame {
  return { id, name: id, description: `${id} booth`, start: () => () => {} };
}

const games = ['water-cannon', 'coconut-shy', 'ring-toss', 'candy-floss'].map(game);

function earned(passport: ReturnType<typeof passportFor>) {
  return passport.milestones.filter((m) => m.earned).map((m) => m.id);
}

describe('carnival passport', () => {
  it('is empty in a fresh browser', () => {
    const board = createScoreBoard(memoryStorage());
    const passport = passportFor(games, board.best);
    expect(passport.playedCount).toBe(0);
    expect(passport.stamps.map((s) => [s.game.id, s.played, s.best])).toEqual([
      ['water-cannon', false, undefined],
      ['coconut-shy', false, undefined],
      ['ring-toss', false, undefined],
      ['candy-floss', false, undefined],
    ]);
    expect(earned(passport)).toEqual([]);
  });

  it('counts scores stored before the passport existed, without rewriting them', () => {
    const stored = JSON.stringify([
      { gameId: 'water-cannon', score: 120, at: 1 },
      { gameId: 'water-cannon', score: 340, at: 2 },
      { gameId: 'coconut-shy', score: 0, at: 3 },
    ]);
    const storage = memoryStorage({ 'tessl-carnival:scores': stored });
    const passport = passportFor(games, createScoreBoard(storage).best);

    expect(passport.stamps.map((s) => [s.game.id, s.played, s.best])).toEqual([
      ['water-cannon', true, 340],
      ['coconut-shy', true, 0],
      ['ring-toss', false, undefined],
      ['candy-floss', false, undefined],
    ]);
    expect(passport.playedCount).toBe(2);
    expect(earned(passport)).toEqual(['first-round']);
    expect(storage.data.get('tessl-carnival:scores')).toBe(stored);
  });

  it('awards First Round after the first completed round', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('ring-toss', 15);
    expect(earned(passportFor(games, board.best))).toEqual(['first-round']);
  });

  it('does not count replays of one booth towards Midway Explorer', () => {
    const board = createScoreBoard(memoryStorage());
    for (const score of [10, 20, 30, 40, 50]) board.record('water-cannon', score);
    board.record('coconut-shy', 5);
    const passport = passportFor(games, board.best);
    expect(passport.playedCount).toBe(2);
    expect(passport.stamps[0].best).toBe(50);
    expect(earned(passport)).toEqual(['first-round']);
  });

  it('awards Midway Explorer at the third distinct booth, not before', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 10);
    board.record('coconut-shy', 10);
    expect(earned(passportFor(games, board.best))).not.toContain('midway-explorer');
    board.record('ring-toss', 10);
    expect(earned(passportFor(games, board.best))).toContain('midway-explorer');
  });

  it('needs every booth for Midway Explorer when there are fewer than three', () => {
    const twoGames = games.slice(0, 2);
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 10);
    expect(earned(passportFor(twoGames, board.best))).toEqual(['first-round']);
    board.record('coconut-shy', 10);
    expect(earned(passportFor(twoGames, board.best))).toEqual(['first-round', 'midway-explorer']);
  });

  it('ignores scores from games that are no longer registered', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('retired-booth', 99);
    expect(earned(passportFor(games, board.best))).toEqual([]);
  });

  it('keeps progress across a reload of the same storage', () => {
    const storage = memoryStorage();
    createScoreBoard(storage).record('water-cannon', 10);
    createScoreBoard(storage).record('coconut-shy', 10);
    createScoreBoard(storage).record('ring-toss', 10);
    const passport = passportFor(games, createScoreBoard(storage).best);
    expect(earned(passport)).toEqual(['first-round', 'midway-explorer']);
  });

  it('sizes Midway Explorer to the booths available', () => {
    expect(explorerTarget(0)).toBe(0);
    expect(explorerTarget(1)).toBe(1);
    expect(explorerTarget(2)).toBe(2);
    expect(explorerTarget(3)).toBe(3);
    expect(explorerTarget(7)).toBe(3);
  });
});

describe('passport progress', () => {
  it('points a fresh player at the first booth', () => {
    const board = createScoreBoard(memoryStorage());
    const progress = progressFor(passportFor(games, board.best));
    expect(progress).toMatchObject({ played: 0, remaining: 4, total: 4, complete: false });
    expect(progress.next?.id).toBe('water-cannon');
  });

  it('counts played booths and points at the first one left', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 120);
    board.record('ring-toss', 15);
    const passport = passportFor(games, board.best);
    const progress = progressFor(passport);
    expect(progress).toMatchObject({ played: 2, remaining: 2, total: 4, complete: false });
    expect(progress.played).toBe(passport.playedCount);
    expect(progress.next?.id).toBe('coconut-shy');
  });

  it('is complete once every booth is played', () => {
    const board = createScoreBoard(memoryStorage());
    for (const { id } of games) board.record(id, 10);
    const progress = progressFor(passportFor(games, board.best));
    expect(progress).toMatchObject({ played: 4, remaining: 0, total: 4, complete: true });
    expect(progress.next).toBeUndefined();
  });
});
