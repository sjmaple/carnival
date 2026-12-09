import type { CarnivalGame } from '../carnival';
import type { PassportStamp } from './passport';

/** How far the player is through the midway, and where to go next. */
export interface PassportProgress {
  played: number;
  remaining: number;
  total: number;
  /** The first booth, in midway order, the player has not finished a round in. */
  next: CarnivalGame | undefined;
  /** True once every booth has been played. */
  complete: boolean;
}

/** Works out progress from the passport's stamps. */
export function progressFor(stamps: readonly PassportStamp[]): PassportProgress {
  const unplayed = stamps.filter((stamp) => !stamp.best);
  const total = stamps.length;
  return {
    played: total - unplayed.length,
    remaining: unplayed.length,
    total,
    next: unplayed[0]?.game,
    complete: total > 0 && unplayed.length === 0,
  };
}

/** The existing play route for a game. */
export function playHref(game: CarnivalGame): string {
  return `#/play/${game.id}`;
}
