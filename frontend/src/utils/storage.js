// ============================================================================
// utils/storage.js
// ----------------------------------------------------------------------------
// Small safe localStorage wrapper. All persistence in Smartpark goes through
// this module so we have one place to reason about SSR-safety and JSON errors.
// Since this app has no backend, localStorage IS the database — every
// context (auth session, parking state, notifications, theme/settings)
// reads its initial state from here on load and writes back on every change,
// so a page refresh doesn't lose the demo's state.
//
// WHERE IT'S USED: context/AuthContext.jsx, context/ParkingContext.jsx,
// context/ThemeContext.jsx, context/NotificationContext.jsx all call
// loadState/saveState (and AuthContext also calls clearState on logout),
// each with its own key from constants/index.js's STORAGE_KEYS.
// ============================================================================

/**
 * Reads and JSON-parses a value from localStorage. If the key doesn't
 * exist, or reading/parsing throws (e.g. corrupted JSON, localStorage
 * disabled/unavailable), returns `fallback` instead of crashing — this is
 * what lets every context safely do `useState(() => loadState(KEY, default))`
 * without worrying about a bad stored value breaking the whole app.
 */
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

/**
 * JSON-stringifies and writes `value` to localStorage under `key`. Wrapped
 * in try/catch because localStorage can throw (e.g. quota exceeded, private
 * browsing mode) — in that case we just log a warning and keep the app
 * running with in-memory state only.
 */
export function saveState(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[storage] failed to save "${key}"`, err);
  }
}

/** Removes a key from localStorage entirely (e.g. clearing the auth session on logout). Silently does nothing if it fails. */
export function clearState(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}
