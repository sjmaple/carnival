const NO_BEST_SCORE = 'Play a round to set your personal best';

export function bestScoreText(best: number | undefined): string {
  return best === undefined ? NO_BEST_SCORE : `Best: ${best}`;
}
