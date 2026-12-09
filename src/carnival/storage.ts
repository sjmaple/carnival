/** The part of local storage the carnival uses. Tests pass an in-memory one. */
export type CarnivalStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function browserStorage(): CarnivalStorage {
  try {
    return window.localStorage;
  } catch {
    // Private windows and test runs: keep data for this page load only.
    const memory = new Map<string, string>();
    return {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => void memory.set(key, value),
    };
  }
}
