import { describe, expect, it } from 'vitest';
import { createSettingsStore, defaultSettings } from './settings';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('settings', () => {
  it('starts with sound effects off, as the carnival was before', () => {
    expect(defaultSettings.soundEffects).toBe(false);
    expect(createSettingsStore(memoryStorage()).get()).toEqual({ soundEffects: false });
  });

  it('keeps a saved preference across a refresh', () => {
    const storage = memoryStorage();
    createSettingsStore(storage).update({ soundEffects: true });
    expect(createSettingsStore(storage).get().soundEffects).toBe(true);

    createSettingsStore(storage).update({ soundEffects: false });
    expect(createSettingsStore(storage).get().soundEffects).toBe(false);
  });

  it('falls back to the defaults when storage is corrupt or wrong', () => {
    const storage = memoryStorage();
    storage.setItem('tessl-carnival:settings', '{not json');
    expect(createSettingsStore(storage).get()).toEqual(defaultSettings);

    storage.setItem('tessl-carnival:settings', '{"soundEffects":"yes"}');
    expect(createSettingsStore(storage).get()).toEqual(defaultSettings);

    storage.setItem('tessl-carnival:settings', 'null');
    expect(createSettingsStore(storage).get()).toEqual(defaultSettings);
  });

  it('does not touch the score table', () => {
    const storage = memoryStorage();
    storage.setItem('tessl-carnival:scores', '[]');
    createSettingsStore(storage).update({ soundEffects: true });
    expect(storage.getItem('tessl-carnival:scores')).toBe('[]');
  });
});
