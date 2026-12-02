import { describe, expect, it } from 'vitest';
import { bestScoreText } from './text';

describe('best score text', () => {
  it('invites a first round when the player has no best score', () => {
    expect(bestScoreText(undefined)).toBe('Play a round to set your personal best');
  });

  it('shows a recorded best score', () => {
    expect(bestScoreText(340)).toBe('Best: 340');
  });

  it('shows a recorded zero as a best score, not as no score', () => {
    expect(bestScoreText(0)).toBe('Best: 0');
  });
});
