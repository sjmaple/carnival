import type { ScoreEntry } from './scores';

/**
 * Carnival challenges: goals that span booths. Progress comes straight from the
 * stored score history, so challenges keep no state of their own, count rounds
 * played before they existed, and need no change inside any game. Every stored
 * score is a finished round, including a score of zero.
 */

export interface Challenge {
  id: string;
  name: string;
  description: string;
  /** The progress needed to complete the challenge. */
  target: number;
  /** Progress so far from the score history. May exceed the target. */
  measure: (history: readonly ScoreEntry[]) => number;
}

export interface ChallengeProgress {
  challenge: Challenge;
  /** Progress so far, never more than the target. */
  progress: number;
  complete: boolean;
}

/** Finish a round at `target` different booths. Replays of one booth count once. */
export function distinctBoothsRule(id: string, name: string, target: number): Challenge {
  return {
    id,
    name,
    description: `Finish a round at ${target} different ${target === 1 ? 'booth' : 'booths'}.`,
    target,
    measure: (history) => new Set(history.map((entry) => entry.gameId)).size,
  };
}

/** Record a score above zero at any booth. */
export function positiveScoreRule(id: string, name: string): Challenge {
  return {
    id,
    name,
    description: 'Score more than 0 points at any booth.',
    target: 1,
    measure: (history) => (history.some((entry) => entry.score > 0) ? 1 : 0),
  };
}

/** The challenges on the midway today. Add new ones here. */
export const CHALLENGES: readonly Challenge[] = [
  distinctBoothsRule('two-booths', 'Booth Hopper', 2),
  positiveScoreRule('on-the-board', 'On the Board'),
];

/**
 * Progress on each challenge. Pass `gameIds` to count only scores from those
 * games, such as the booths registered on the midway.
 */
export function challengeProgress(
  history: readonly ScoreEntry[],
  gameIds?: readonly string[],
  challenges: readonly Challenge[] = CHALLENGES,
): ChallengeProgress[] {
  const counted = gameIds ? history.filter((entry) => gameIds.includes(entry.gameId)) : history;
  return challenges.map((challenge) => {
    const progress = Math.min(challenge.measure(counted), challenge.target);
    return { challenge, progress, complete: progress >= challenge.target };
  });
}
