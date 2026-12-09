import { describe, expect, it } from 'vitest';
import { createScoreBoard, type CarnivalGame } from '../carnival';
import { boothBreakdown, breakdownEmptyText, explorerTarget, passportFor } from './passport';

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

describe('passport booth breakdown', () => {
  const savedCount = (board: ReturnType<typeof createScoreBoard>) => (gameId: string) =>
    board.top(gameId, Infinity).length;

  function rows(board: ReturnType<typeof createScoreBoard>, filter: 'played' | 'all') {
    return boothBreakdown(games, board.best, savedCount(board), filter).map((row) => [
      row.game.id,
      row.best,
      row.saved,
    ]);
  }

  it('lists every registered booth in registry order with its best and saved scores', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('ring-toss', 15);
    board.record('water-cannon', 120);
    board.record('water-cannon', 340);
    board.record('water-cannon', 80);
    expect(rows(board, 'all')).toEqual([
      ['water-cannon', 340, 3],
      ['coconut-shy', undefined, 0],
      ['ring-toss', 15, 1],
      ['candy-floss', undefined, 0],
    ]);
  });

  it('keeps only played booths, still in registry order, when filtered', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('candy-floss', 7);
    board.record('coconut-shy', 0);
    expect(rows(board, 'played')).toEqual([
      ['coconut-shy', 0, 1],
      ['candy-floss', 7, 1],
    ]);
  });

  it('has no played booths in a fresh browser, and a friendly message for that', () => {
    const board = createScoreBoard(memoryStorage());
    expect(rows(board, 'played')).toEqual([]);
    expect(rows(board, 'all')).toHaveLength(games.length);
    expect(breakdownEmptyText('played')).toMatch(/finished a round/);
    expect(breakdownEmptyText('all')).toMatch(/No booths/);
  });

  it('lists nothing when no booths are registered', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 10);
    expect(boothBreakdown([], board.best, savedCount(board), 'all')).toEqual([]);
  });

  it('ignores scores from games that are no longer registered', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('retired-booth', 99);
    expect(rows(board, 'played')).toEqual([]);
  });

  it('loads the same breakdown after a refresh, without rewriting storage', () => {
    const storage = memoryStorage();
    createScoreBoard(storage).record('water-cannon', 10);
    createScoreBoard(storage).record('water-cannon', 30);
    createScoreBoard(storage).record('ring-toss', 5);
    const stored = storage.data.get('tessl-carnival:scores');

    expect(rows(createScoreBoard(storage), 'played')).toEqual([
      ['water-cannon', 30, 2],
      ['ring-toss', 5, 1],
    ]);
    expect(storage.data.get('tessl-carnival:scores')).toBe(stored);
  });

  it('counts only the scores the score board keeps', () => {
    const board = createScoreBoard(memoryStorage());
    for (let score = 1; score <= 60; score++) board.record('water-cannon', score);
    expect(rows(board, 'played')).toEqual([['water-cannon', 60, 50]]);
  });
});
