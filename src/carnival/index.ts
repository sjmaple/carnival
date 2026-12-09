export { createRegistry, type CarnivalGame } from './registry';
export {
  recordScore,
  bestScore,
  topScores,
  scoreHistory,
  createScoreBoard,
  type ScoreEntry,
} from './scores';
export {
  CHALLENGES,
  challengeProgress,
  distinctBoothsRule,
  positiveScoreRule,
  type Challenge,
  type ChallengeProgress,
} from './challenges';
export { prizeFor, type PrizeTier } from './prizes';
export { theme, canvasFont, applyTheme } from './theme';
