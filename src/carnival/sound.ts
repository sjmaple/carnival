import { getSettings } from './settings';

export type SoundEffect = 'hit' | 'round-over';

export interface Note {
  /** Hertz. */
  frequency: number;
  /** Seconds after the effect starts. */
  at: number;
  /** Seconds. */
  length: number;
}

/** Short chiptune blips, synthesised so the carnival ships no audio files. */
export const SOUND_EFFECTS: Record<SoundEffect, readonly Note[]> = {
  hit: [
    { frequency: 660, at: 0, length: 0.06 },
    { frequency: 990, at: 0.05, length: 0.08 },
  ],
  'round-over': [
    { frequency: 523, at: 0, length: 0.12 },
    { frequency: 659, at: 0.12, length: 0.12 },
    { frequency: 784, at: 0.24, length: 0.12 },
    { frequency: 1047, at: 0.36, length: 0.3 },
  ],
};

/**
 * Returns a player that checks `enabled` on every effect, so turning sound on
 * or off applies straight away, without restarting a round.
 */
export function createSoundPlayer(enabled: () => boolean, synth: (notes: readonly Note[]) => void) {
  return (effect: SoundEffect) => {
    if (enabled()) synth(SOUND_EFFECTS[effect]);
  };
}

let audio: AudioContext | undefined;

function webAudio(notes: readonly Note[]) {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const start = audio.currentTime;
    for (const note of notes) {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'square';
      oscillator.frequency.value = note.frequency;
      gain.gain.setValueAtTime(0.08, start + note.at);
      gain.gain.exponentialRampToValueAtTime(0.001, start + note.at + note.length);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start + note.at);
      oscillator.stop(start + note.at + note.length);
    }
  } catch {
    // No Web Audio here: stay silent rather than break the game.
  }
}

/** Games call this for their sound effects. It does nothing while sound is off. */
export const playSound = createSoundPlayer(() => getSettings().soundEffects, webAudio);
