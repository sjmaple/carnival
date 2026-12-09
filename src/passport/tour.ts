import type { CarnivalGame } from '../carnival';

/**
 * The Carnival Tour: a fixed route through three booths. Like the passport, a
 * stop counts as visited once the shared score history has a finished round
 * there, so the tour keeps no state of its own and survives a reload.
 */

/** The booths on the tour, in the order the player is sent to them. */
export const TOUR_STOPS: readonly string[] = ['water-cannon', 'coconut-shy', 'ring-toss'];

export interface TourStop {
  game: CarnivalGame;
  visited: boolean;
}

export interface Tour {
  stops: TourStop[];
  /** The first stop, in tour order, without a finished round, or undefined once the tour is done. */
  next: TourStop | undefined;
  visitedCount: number;
  complete: boolean;
}

/** Builds the tour from the registered games and each game's best score. */
export function tourFor(
  games: readonly CarnivalGame[],
  bestScore: (gameId: string) => number | undefined,
  stopIds: readonly string[] = TOUR_STOPS,
): Tour {
  const stops = stopIds.flatMap((id) => {
    const game = games.find((g) => g.id === id);
    return game ? [{ game, visited: bestScore(id) !== undefined }] : [];
  });
  const next = stops.find((stop) => !stop.visited);
  return {
    stops,
    next,
    visitedCount: stops.filter((stop) => stop.visited).length,
    complete: stops.length > 0 && next === undefined,
  };
}
