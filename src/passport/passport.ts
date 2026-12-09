import type { CarnivalGame } from '../carnival';

/**
 * The Carnival Passport: which booths a player has played and the milestones
 * they've earned. Every completed round already records a score, so progress
 * comes straight from the stored scores and the passport keeps no state of its
 * own.
 */

export interface PassportStamp {
  game: CarnivalGame;
  played: boolean;
  /** The player's best score at this booth, or undefined before their first round. */
  best: number | undefined;
}

export interface Milestone {
  id: 'first-round' | 'midway-explorer';
  name: string;
  description: string;
  earned: boolean;
}

export interface Passport {
  stamps: PassportStamp[];
  milestones: Milestone[];
  /** How many distinct booths the player has completed a round in. */
  playedCount: number;
}

/** Midway Explorer needs this many distinct booths, or every booth if there are fewer. */
export const EXPLORER_BOOTHS = 3;

export function explorerTarget(boothCount: number): number {
  return Math.min(EXPLORER_BOOTHS, boothCount);
}

/** Builds the passport for every registered game from each game's best score. */
export function passportFor(
  games: readonly CarnivalGame[],
  bestScore: (gameId: string) => number | undefined,
): Passport {
  const stamps = games.map((game) => {
    const best = bestScore(game.id);
    return { game, played: best !== undefined, best };
  });
  const playedCount = stamps.filter((stamp) => stamp.played).length;
  const target = explorerTarget(games.length);

  return {
    stamps,
    playedCount,
    milestones: [
      {
        id: 'first-round',
        name: 'First Round',
        description: 'Finish a round at any booth.',
        earned: playedCount >= 1,
      },
      {
        id: 'midway-explorer',
        name: 'Midway Explorer',
        description: `Finish a round at ${target} different ${target === 1 ? 'booth' : 'booths'}.`,
        earned: target > 0 && playedCount >= target,
      },
    ],
  };
}

/** Which booths the Passport's booth breakdown lists. */
export type BoothFilter = 'played' | 'all';

export interface BoothBreakdownRow {
  game: CarnivalGame;
  /** The player's best score at this booth, or undefined before their first round. */
  best: number | undefined;
  /** How many of the player's scores are saved for this booth right now. */
  saved: number;
}

/**
 * One row per registered booth, in registry order, with the player's best score
 * and how many scores are saved for it. The `played` filter keeps only booths
 * with at least one saved score.
 */
export function boothBreakdown(
  games: readonly CarnivalGame[],
  bestScore: (gameId: string) => number | undefined,
  savedCount: (gameId: string) => number,
  filter: BoothFilter,
): BoothBreakdownRow[] {
  const rows = games.map((game) => ({
    game,
    best: bestScore(game.id),
    saved: savedCount(game.id),
  }));
  return filter === 'played' ? rows.filter((row) => row.best !== undefined) : rows;
}

/** What the booth breakdown says when the filter leaves no booths to list. */
export function breakdownEmptyText(filter: BoothFilter): string {
  return filter === 'played'
    ? "You haven't finished a round yet. Walk the midway, pick a booth and your scores will show up here."
    : 'No booths are open yet. Check back soon!';
}
