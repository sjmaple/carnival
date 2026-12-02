import { describe, expect, it } from 'vitest';
import { createScoreBoard, type CarnivalGame } from '../carnival';
import { passportFor } from './passport';
import { passportProgress } from './progress';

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
    const progress = passportProgress(passportFor(games, board.best));
    expect(progress).toMatchObject({ played: 0, total: 3, remaining: 3 });
    expect(progress.next?.id).toBe('water-cannon');
  });

  it('suggests the first unplayed booth once some are played', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 120);
    board.record('ring-toss', 15);
    const progress = passportProgress(passportFor(games, board.best));
    expect(progress).toMatchObject({ played: 2, total: 3, remaining: 1 });
    expect(progress.next?.id).toBe('coconut-shy');
  });

  it('has no next booth once every booth is played', () => {
    const board = createScoreBoard(memoryStorage());
    for (const { id } of games) board.record(id, 10);
    const progress = passportProgress(passportFor(games, board.best));
    expect(progress).toMatchObject({ played: 3, total: 3, remaining: 0 });
    expect(progress.next).toBeUndefined();
  });
});
