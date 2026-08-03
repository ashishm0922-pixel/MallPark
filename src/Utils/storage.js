// Small safe localStorage wrapper. All persistence in SmartPark AI goes through
// this module so we have one place to reason about SSR-safety and JSON errors.

export function loadState(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] failed to load "${key}"`, err);
    return fallback;
  }
}

export function saveState(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[storage] failed to save "${key}"`, err);
  }
}

export function clearState(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}
