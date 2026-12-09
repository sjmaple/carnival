import { describe, expect, it, vi } from 'vitest';
import { createScoreBoard, type CarnivalGame } from '../carnival';
import { copyRecap, recapFor, recapText } from './recap';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function game(id: string, name = id): CarnivalGame {
  return { id, name, description: `${id} booth`, start: () => () => {} };
}

const games = [
  game('water-cannon', 'Water Cannon'),
  game('coconut-shy', 'Coconut Shy'),
  game('ring-toss', 'Ring Toss'),
];

function historyOf(board: ReturnType<typeof createScoreBoard>) {
  return (gameId: string) => board.top(gameId, Infinity);
}

function rows(recap: ReturnType<typeof recapFor>) {
  return recap.booths.map((b) => [b.game.id, b.rounds, b.best]);
}

describe('visit recap', () => {
  it('shows every booth unplayed for a new player', () => {
    const recap = recapFor(games, historyOf(createScoreBoard(memoryStorage())));
    expect(rows(recap)).toEqual([
      ['water-cannon', 0, undefined],
      ['coconut-shy', 0, undefined],
      ['ring-toss', 0, undefined],
    ]);
    expect(recap.playedCount).toBe(0);
    expect(recap.roundCount).toBe(0);
    expect(recapText(recap)).toBe(
      [
        'My Tessl Carnival recap',
        'Booths played: 0 of 3',
        'Rounds completed: 0',
        '',
        'Water Cannon: not played',
        'Coconut Shy: not played',
        'Ring Toss: not played',
      ].join('\n'),
    );
  });

  it('summarises a returning player from scores already stored, without rewriting them', () => {
    const stored = JSON.stringify([
      { gameId: 'ring-toss', score: 15, at: 1 },
      { gameId: 'water-cannon', score: 120, at: 2 },
      { gameId: 'water-cannon', score: 340, at: 3 },
      { gameId: 'water-cannon', score: 90, at: 4 },
      { gameId: 'retired-booth', score: 999, at: 5 },
    ]);
    const storage = memoryStorage({ 'tessl-carnival:scores': stored });
    const recap = recapFor(games, historyOf(createScoreBoard(storage)));

    expect(rows(recap)).toEqual([
      ['water-cannon', 3, 340],
      ['coconut-shy', 0, undefined],
      ['ring-toss', 1, 15],
    ]);
    expect(recap.playedCount).toBe(2);
    expect(recap.roundCount).toBe(4);
    expect(recapText(recap)).toBe(
      [
        'My Tessl Carnival recap',
        'Booths played: 2 of 3',
        'Rounds completed: 4',
        '',
        'Water Cannon: best 340 (3 rounds)',
        'Coconut Shy: not played',
        'Ring Toss: best 15 (1 round)',
      ].join('\n'),
    );
    expect(storage.data.get('tessl-carnival:scores')).toBe(stored);
  });

  it('counts a zero score as a completed round', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('coconut-shy', 0);
    const recap = recapFor(games, historyOf(board));
    expect(rows(recap)[1]).toEqual(['coconut-shy', 1, 0]);
    expect(recapText(recap)).toContain('Coconut Shy: best 0 (1 round)');
  });

  it('keeps booth order from the registry, not from play order or score', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('ring-toss', 500);
    board.record('coconut-shy', 50);
    board.record('water-cannon', 5);
    expect(recapFor(games, historyOf(board)).booths.map((b) => b.game.id)).toEqual([
      'water-cannon',
      'coconut-shy',
      'ring-toss',
    ]);
  });

  it('keeps the recap across a reload of the same storage', () => {
    const storage = memoryStorage();
    createScoreBoard(storage).record('water-cannon', 10);
    createScoreBoard(storage).record('water-cannon', 30);
    createScoreBoard(storage).record('ring-toss', 7);
    const recap = recapFor(games, historyOf(createScoreBoard(storage)));
    expect(rows(recap)).toEqual([
      ['water-cannon', 2, 30],
      ['coconut-shy', 0, undefined],
      ['ring-toss', 1, 7],
    ]);
  });
});

describe('copying the recap', () => {
  it('writes the text to the clipboard', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    await expect(copyRecap('my recap', { writeText })).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('my recap');
  });

  it('reports failure when the browser refuses the write', async () => {
    const writeText = () => Promise.reject(new Error('NotAllowedError'));
    await expect(copyRecap('my recap', { writeText })).resolves.toBe(false);
  });

  it('reports failure when there is no clipboard', async () => {
    await expect(copyRecap('my recap', undefined)).resolves.toBe(false);
  });
});
