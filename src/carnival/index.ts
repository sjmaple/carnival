export { createRegistry, type CarnivalGame } from './registry';
export { recordScore, bestScore, topScores, createScoreBoard, type ScoreEntry } from './scores';
export { prizeFor, type PrizeTier } from './prizes';
export { theme, canvasFont, applyTheme } from './theme';
export {
  getSettings,
  updateSettings,
  createSettingsStore,
  defaultSettings,
  type CarnivalSettings,
} from './settings';
export { playSound, createSoundPlayer, type SoundEffect } from './sound';
