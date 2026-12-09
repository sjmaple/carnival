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

/** The passport's booths split by progress, each group in registry order. */
export interface PassportOverview {
  notPlayed: PassportStamp[];
  played: PassportStamp[];
}

export interface Passport {
  stamps: PassportStamp[];
  overview: PassportOverview;
  milestones: Milestone[];
  /** How many distinct booths the player has completed a round in. */
  playedCount: number;
}

/** Midway Explorer needs this many distinct booths, or every booth if there are fewer. */
export const EXPLORER_BOOTHS = 3;

export function explorerTarget(boothCount: number): number {
  return Math.min(EXPLORER_BOOTHS, boothCount);
}

/** Groups stamps into Not played and Played, keeping their order within each group. */
export function overviewFor(stamps: readonly PassportStamp[]): PassportOverview {
  return {
    notPlayed: stamps.filter((stamp) => !stamp.played),
    played: stamps.filter((stamp) => stamp.played),
  };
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
    overview: overviewFor(stamps),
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
