// src/intelligence/congestionEngine.js
// ----------------------------------------------------------------------------
// Turns a floor's raw occupancy ratio into one of four congestion bands. Used
// by analyticsController (mall/floor summaries) and by the allocation
// engine's scoring (an otherwise-good slot on a CRITICAL floor is penalized,
// nudging drivers toward floors with breathing room - a real dispatching
// concern, not just a display label).

const LEVELS = { LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH', CRITICAL: 'CRITICAL' };

// Thresholds are on the OCCUPIED+RESERVED ratio (i.e. "not available"), since
// a reserved-but-empty slot is just as unavailable to a walk-in driver as an
// occupied one.
function levelForRatio(ratio) {
  if (ratio >= 0.9) return LEVELS.CRITICAL;
  if (ratio >= 0.75) return LEVELS.HIGH;
  if (ratio >= 0.5) return LEVELS.MEDIUM;
  return LEVELS.LOW;
}

function computeFloorCongestion(floor) {
  const total = floor.totalSlots || 0;
  const unavailable = (floor.occupiedSlots || 0) + (floor.reservedSlots || 0);
  const ratio = total > 0 ? unavailable / total : 0;
  return { floorId: floor._id, floorNumber: floor.floorNumber, ratio: Math.round(ratio * 1000) / 1000, level: levelForRatio(ratio) };
}

function computeMallCongestion(floors) {
  const perFloor = floors.map(computeFloorCongestion);
  const totals = floors.reduce(
    (acc, f) => {
      acc.total += f.totalSlots || 0;
      acc.unavailable += (f.occupiedSlots || 0) + (f.reservedSlots || 0);
      return acc;
    },
    { total: 0, unavailable: 0 }
  );
  const ratio = totals.total > 0 ? totals.unavailable / totals.total : 0;
  return { overall: { ratio: Math.round(ratio * 1000) / 1000, level: levelForRatio(ratio) }, floors: perFloor };
}

module.exports = { LEVELS, levelForRatio, computeFloorCongestion, computeMallCongestion };
