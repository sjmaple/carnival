import type { CarnivalGame } from '../carnival';
import type { Passport, PassportStamp } from './passport';

/**
 * A short in-progress summary for the passport page: how far through the
 * midway the player is and which unplayed booth to try next. Built from the
 * passport's stamps, so it keeps no state of its own either.
 */

export interface PassportProgress {
  played: number;
  total: number;
  remaining: number;
  /** The first booth, in midway order, without a recorded score. */
  next: CarnivalGame | undefined;
}

function hasRecordedScore(stamp: PassportStamp): boolean {
  return Boolean(stamp.best);
}

export function passportProgress(passport: Passport): PassportProgress {
  const unplayed = passport.stamps.filter((stamp) => !hasRecordedScore(stamp));
  const total = passport.stamps.length;
  return {
    played: total - unplayed.length,
    total,
    remaining: unplayed.length,
    next: unplayed[0]?.game,
  };
}
