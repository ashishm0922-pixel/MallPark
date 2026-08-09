// src/intelligence/allocationEngine.js
// ----------------------------------------------------------------------------
// Smart slot allocation SCORING engine. Deliberately NOT "return the first
// available slot" - every available slot that could plausibly work is
// scored on four independent signals and the highest-scoring one wins. Each
// score is returned in the API response's `meta.allocation` block too, so
// the demo can show *why* a slot was picked, not just which one.
//
// Signals (weights are simple, tunable constants - not a trained model; a
// real product would learn these from outcome data, but the scoring
// STRUCTURE - multiple weighted factors, not a single sort - is what the
// spec asked for):
//   1. Vehicle-type fit      (+100 exact match, +20 compatible, 0 otherwise)
//   2. Preferred-floor match (+40 if the slot is on the driver's requested floor)
//   3. Walking distance      (closer to the entrance/row 'A' scores higher -
//      proxy: row letter + in-row position, see parkingMath.js on the
//      frontend for the matching idea used in the digital twin's tooltip)
//   4. Floor congestion      (penalizes slots on floors that are already
//      busy, so allocation naturally spreads load instead of packing one
//      floor solid while others sit empty)

const { levelForRatio } = require('./congestionEngine');

const CONGESTION_PENALTY = { LOW: 0, MEDIUM: 5, HIGH: 15, CRITICAL: 30 };

// A car can't use a bike/cycle bay and vice versa, but "accessible" and "EV"
// slots can still take a regular car in a pinch (not the reverse) - this
// compatibility table is what backs the "+20 compatible" signal.
const COMPATIBLE = {
  car: ['car', 'accessible', 'EV'],
  EV: ['EV'],
  bike: ['bike'],
  cycle: ['cycle'],
  accessible: ['accessible', 'car'],
};

function rowDistance(row) {
  if (!row) return 5; // unknown row - assume mid-pack, neither best nor worst
  return Math.max(0, row.toUpperCase().charCodeAt(0) - 65); // 'A' -> 0, 'B' -> 1, ...
}

function typeFitScore(requestedType, slotType) {
  if (slotType === requestedType) return 100;
  if ((COMPATIBLE[requestedType] || []).includes(slotType)) return 20;
  return 0;
}

/**
 * Scores one candidate slot. `floorCongestionLevel` is a precomputed
 * LOW/MEDIUM/HIGH/CRITICAL string for the slot's floor (see
 * congestionEngine.computeFloorCongestion) - passed in rather than recomputed
 * per-slot so scoring a whole floor's worth of candidates stays O(n), not
 * O(n) floor lookups.
 */
function scoreSlot(slot, { vehicleType, preferredFloor, floorCongestionLevel = 'LOW' }) {
  const typeFit = typeFitScore(vehicleType, slot.vehicleType);
  const floorMatch = preferredFloor !== undefined && Number(preferredFloor) === slot.floorNumber ? 40 : 0;
  const distancePenalty = rowDistance(slot.row) * 3 + (slot.number || 0) * 0.2;
  const congestionPenalty = CONGESTION_PENALTY[floorCongestionLevel] ?? 0;

  const total = typeFit + floorMatch - distancePenalty - congestionPenalty;
  return {
    total: Math.round(total * 100) / 100,
    breakdown: { typeFit, floorMatch, distancePenalty: -Math.round(distancePenalty * 100) / 100, congestionPenalty: -congestionPenalty },
  };
}

/**
 * Picks the best slot from a list of AVAILABLE candidates for the given
 * request. `floorCongestion` is a Map<floorNumber, 'LOW'|'MEDIUM'|'HIGH'|'CRITICAL'>.
 * Returns { slot, score } for the winner, or null if no candidate is even
 * type-compatible.
 */
function pickBestSlot(candidates, { vehicleType, preferredFloor, floorCongestion = new Map() }) {
  let best = null;
  for (const slot of candidates) {
    const floorCongestionLevel = floorCongestion.get(slot.floorNumber) || 'LOW';
    const score = scoreSlot(slot, { vehicleType, preferredFloor, floorCongestionLevel });
    if (score.total <= 0 && typeFitScore(vehicleType, slot.vehicleType) === 0) continue; // not even compatible
    if (!best || score.total > best.score.total) {
      best = { slot, score };
    }
  }
  return best;
}

module.exports = { scoreSlot, pickBestSlot, typeFitScore, rowDistance, levelForRatio };
