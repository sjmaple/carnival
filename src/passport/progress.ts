import type { PassportStamp } from './passport';

/**
 * A short in-progress summary for the Passport page: how many booths have a
 * recorded score, how many are left, and which unplayed booth to try next.
 */

export interface PassportProgress {
  played: number;
  remaining: number;
  total: number;
  /** The first booth, in midway order, with no recorded score yet. */
  next: PassportStamp | undefined;
}

export function hasRecordedScore(stamp: PassportStamp): boolean {
  return Boolean(stamp.best);
}

export function progressFor(stamps: readonly PassportStamp[]): PassportProgress {
  const played = stamps.filter(hasRecordedScore).length;
  return {
    played,
    remaining: stamps.length - played,
    total: stamps.length,
    next: stamps.find((stamp) => !hasRecordedScore(stamp)),
  };
}

/** The link that starts a round at a booth, on the existing play route. */
export function playHref(stamp: PassportStamp): string {
  return `#/play/${stamp.game.id}`;
}
