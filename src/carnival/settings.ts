import { browserStorage, type CarnivalStorage } from './storage';

export interface CarnivalSettings {
  /** Play sound effects in the booths. Off by default: the carnival was silent before. */
  soundEffects: boolean;
}

export const defaultSettings: Readonly<CarnivalSettings> = { soundEffects: false };

const STORAGE_KEY = 'tessl-carnival:settings';

export function createSettingsStore(storage: CarnivalStorage) {
  function get(): CarnivalSettings {
    try {
      const parsed: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '{}');
      const saved = (parsed ?? {}) as Partial<Record<keyof CarnivalSettings, unknown>>;
      return {
        soundEffects:
          typeof saved.soundEffects === 'boolean'
            ? saved.soundEffects
            : defaultSettings.soundEffects,
      };
    } catch {
      return { ...defaultSettings };
    }
  }

  function update(changes: Partial<CarnivalSettings>): CarnivalSettings {
    const next = { ...get(), ...changes };
    storage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  }

  return { get, update };
}

const store = createSettingsStore(browserStorage());

/** Read at the moment they matter, so a change takes effect mid-round. */
export const getSettings = store.get;
export const updateSettings = store.update;
