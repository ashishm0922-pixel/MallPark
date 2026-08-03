const ROW_ORDER = ['A', 'B', 'C', 'D'];

export function distanceScoreFor(slot) {
  return ROW_ORDER.indexOf(slot.row) * 25 + slot.number;
}

/** Rough walking distance/time estimate from the mall entrance/lift lobby to a slot. */
export function estimateWalk(slot) {
  const meters = 20 + distanceScoreFor(slot) * 2;
  const minutes = Math.max(1, Math.round(meters / 70));
  return { meters, minutes };
}
