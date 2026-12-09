import { describe, expect, it } from 'vitest';
import { createSettingsStore } from './settings';
import { createSoundPlayer, SOUND_EFFECTS, type Note } from './sound';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function playerWith(storage = memoryStorage()) {
  const settings = createSettingsStore(storage);
  const played: (readonly Note[])[] = [];
  const play = createSoundPlayer(
    () => settings.get().soundEffects,
    (notes) => played.push(notes),
  );
  return { settings, played, play };
}

describe('sound effects', () => {
  it('stay silent by default', () => {
    const { played, play } = playerWith();
    play('hit');
    play('round-over');
    expect(played).toEqual([]);
  });

  it('play once sound is turned on and saved', () => {
    const storage = memoryStorage();
    createSettingsStore(storage).update({ soundEffects: true });
    const { played, play } = playerWith(storage);
    play('hit');
    expect(played).toEqual([SOUND_EFFECTS.hit]);
  });

  it('follow a change made mid-round, without a new player', () => {
    const { settings, played, play } = playerWith();
    play('hit');
    settings.update({ soundEffects: true });
    play('hit');
    settings.update({ soundEffects: false });
    play('round-over');
    expect(played).toEqual([SOUND_EFFECTS.hit]);
  });
});
