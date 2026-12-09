import type { CarnivalGame, ScoreEntry } from '../carnival';

/**
 * The end-of-visit recap: every booth in midway order with how many rounds the
 * player finished there and their best score. Like the passport, it reads the
 * stored scores and keeps no state of its own, and the text stays on the
 * player's device until they copy it.
 */

export interface RecapBooth {
  game: CarnivalGame;
  /** Completed rounds still in the score history for this booth. */
  rounds: number;
  /** The player's best score at this booth, or undefined before their first round. */
  best: number | undefined;
}

export interface Recap {
  booths: RecapBooth[];
  /** How many distinct booths the player has completed a round in. */
  playedCount: number;
  /** Completed rounds across every booth. */
  roundCount: number;
}

/** Builds the recap for every registered game, in registry order, from each game's score history. */
export function recapFor(
  games: readonly CarnivalGame[],
  history: (gameId: string) => readonly ScoreEntry[],
): Recap {
  const booths = games.map((game) => {
    const entries = history(game.id);
    const best = entries.length === 0 ? undefined : Math.max(...entries.map((e) => e.score));
    return { game, rounds: entries.length, best };
  });
  return {
    booths,
    playedCount: booths.filter((booth) => booth.rounds > 0).length,
    roundCount: booths.reduce((sum, booth) => sum + booth.rounds, 0),
  };
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/** The recap as plain text, ready to paste anywhere. */
export function recapText(recap: Recap): string {
  const total = recap.booths.length;
  const lines = [
    'My Tessl Carnival recap',
    `Booths played: ${recap.playedCount} of ${total}`,
    `Rounds completed: ${recap.roundCount}`,
    '',
  ];
  for (const booth of recap.booths) {
    lines.push(
      booth.best === undefined
        ? `${booth.game.name}: not played`
        : `${booth.game.name}: best ${booth.best} (${plural(booth.rounds, 'round', 'rounds')})`,
    );
  }
  return lines.join('\n');
}

/**
 * Copies the recap to the clipboard. Resolves to false instead of throwing when
 * the browser has no clipboard or refuses the write, so the page can say so.
 */
export async function copyRecap(
  text: string,
  clipboard: Pick<Clipboard, 'writeText'> | undefined,
): Promise<boolean> {
  if (!clipboard) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
