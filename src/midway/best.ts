/** A best of 0 is a real score, so only a missing best gets the prompt. */
export function formatPersonalBest(best: number | undefined): string {
  return best === undefined ? 'Finish a round to set your personal best' : `Best: ${best}`;
}
