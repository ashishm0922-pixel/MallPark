// ============================================================================
// utils/id.js
// ----------------------------------------------------------------------------
// Small dependency-free helpers for two unrelated-but-common needs in a
// mock/demo app with no backend: (1) generating unique-enough ids for
// vehicles/notifications/toasts, and (2) picking random values from arrays
// (used heavily by the mock data generators and the live simulation engine
// to make the app feel "alive").
//
// WHERE IT'S USED: context/ParkingContext.jsx (generateId, pick, randomInt
// for creating vehicles), context/SimulationContext.jsx (pick, randomInt for
// choosing random simulated actions/vehicle types), data/parkingSeed.js and
// data/notificationsSeed.js (generateId, randomInt, pick for seeding mock
// state), components/parking/FindMyCarResult.jsx.
// ============================================================================

// Module-level counter that increments on every generateId() call. Combined
// with the timestamp and a random suffix, this guarantees uniqueness even if
// two ids are requested within the same millisecond.
let counter = 0;

/**
 * Generates a reasonably unique id without needing crypto.randomUUID
 * (kept dependency-free, safe for SSR-less Vite client bundle).
 * Format: "<prefix>_<timestamp-base36>_<random-base36>_<counter>", e.g.
 * "veh_l8x2k1_a1b2c3_4". Not cryptographically secure — fine for a
 * client-only demo app where ids just need to not collide.
 */
export function generateId(prefix = 'id') {
  counter += 1;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}_${counter}`;
}

/** Returns one random element from the given array (e.g. pick a random employee to assign a vehicle to). */
export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Returns a random integer between min and max, inclusive on both ends. Used for things like "expected duration in hours". */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Returns `count` random, non-repeating elements from `arr` (order not
 * guaranteed to match input). Works by cloning the array and repeatedly
 * splicing out a random index so the same element can never be picked twice.
 * Currently unused directly by the contexts covered in this pass, but kept
 * as a general-purpose helper alongside pick/randomInt.
 */
export function randomOf(arr, count) {
  const copy = [...arr];
  const out = [];
  for (let i = 0; i < count && copy.length; i += 1) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]); // splice returns an array of removed items; take the first
  }
  return out;
}
