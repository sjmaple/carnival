import { describe, expect, it } from 'vitest';
import { createScoreBoard } from '../carnival';
import { formatPersonalBest } from './best';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('formatPersonalBest', () => {
  it('asks the player to finish a round when no best is recorded', () => {
    expect(formatPersonalBest(undefined)).toBe('Finish a round to set your personal best');
  });

  it('shows a recorded best', () => {
    expect(formatPersonalBest(340)).toBe('Best: 340');
  });

  it('shows a recorded best of 0 as 0, not as missing', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 0);
    expect(board.best('water-cannon')).toBe(0);
    expect(formatPersonalBest(board.best('water-cannon'))).toBe('Best: 0');
  });
});
