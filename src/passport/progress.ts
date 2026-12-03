import type { CarnivalGame } from '../carnival';
import type { PassportStamp } from './passport';

/**
 * How far the player is through the Passport, and where to go next. Built from
 * the passport's stamps, so it keeps no state of its own.
 */
export interface PassportProgress {
  playedCount: number;
  remainingCount: number;
  /** The first booth, in registry order, the player has not played yet. */
  nextBooth: CarnivalGame | undefined;
  /** True once every booth has been played. */
  complete: boolean;
}

export function passportProgress(stamps: readonly PassportStamp[]): PassportProgress {
  const unplayed = stamps.filter((stamp) => !stamp.best);
  const playedCount = stamps.length - unplayed.length;
  return {
    playedCount,
    remainingCount: unplayed.length,
    nextBooth: unplayed[0]?.game,
    complete: stamps.length > 0 && unplayed.length === 0,
  };
}

/** The play route for a booth, the same one the midway and stamps link to. */
export function playHref(game: CarnivalGame): string {
  return `#/play/${game.id}`;
}
