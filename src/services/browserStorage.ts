/** Browser storage may throw even when just reading the window.localStorage getter. */
export function getLocalStorage(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readPreference(key: string): string | null {
  try {
    return getLocalStorage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writePreference(key: string, value: string): void {
  try {
    getLocalStorage()?.setItem(key, value);
  } catch { /* settings still work for this session */ }
}
