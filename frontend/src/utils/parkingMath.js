// ============================================================================
// utils/parkingMath.js
// ----------------------------------------------------------------------------
// Standalone helpers for turning a slot's row/number into a rough "how far
// is this from the entrance" estimate. This is a general-purpose utility
// version of the distance logic — note that context/ParkingContext.jsx
// actually defines its own local `distanceScore` function (identical
// formula) rather than importing this one, since the recommendation engine
// needed it colocated with slot-ranking code. This file's `estimateWalk` is
// imported directly by components/parking/FindMyCarResult.jsx to show a
// "X min walk" estimate when a customer looks up their parked car.
// ============================================================================

// Row order defines how "far" each row is conceptually — row A is closest
// to the entrance, row D is farthest.
const ROW_ORDER = ['A', 'B', 'C', 'D'];

/**
 * Produces a single comparable number representing how far a slot is from
 * the entrance: each row step is worth 25 "distance units" (matching
 * SLOTS_PER_ROW, so rows never overlap in score), plus the slot's own
 * number within the row. Lower score = closer. Used to sort/rank slots by
 * proximity rather than to represent a real physical distance.
 */
export function distanceScoreFor(slot) {
  return ROW_ORDER.indexOf(slot.row) * 25 + slot.number;
}

/**
 * Rough walking distance/time estimate from the mall entrance/lift lobby to
 * a slot. Converts the abstract distanceScoreFor() unit into fake-but-
 * plausible meters (20m base + 2m per distance unit) and then into minutes
 * assuming a ~70 meters/minute walking pace, rounded and floored at 1
 * minute so the UI never shows "0 min".
 */
export function estimateWalk(slot) {
  const meters = 20 + distanceScoreFor(slot) * 2;
  const minutes = Math.max(1, Math.round(meters / 70));
  return { meters, minutes };
}
