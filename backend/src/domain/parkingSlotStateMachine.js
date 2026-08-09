// src/domain/parkingSlotStateMachine.js
// ----------------------------------------------------------------------------
// Every parking slot status is now one of six values (§7):
//   AVAILABLE, RESERVED, OCCUPIED, MAINTENANCE, BLOCKED, OUT_OF_SERVICE
// (lowercase in the existing ParkingSlot schema for backward compatibility
// with the already-seeded data/frontend - this module works with either
// case via normalize()). This module is the single place that decides
// whether a transition from one status to another is legal - controllers
// call `assertTransition(current, next)` before writing a new status, so an
// invalid transition throws an AppError before the database is touched,
// instead of silently accepting any string a caller sends.

const AppError = require('./AppError');

const STATUS = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  OCCUPIED: 'occupied',
  MAINTENANCE: 'maintenance',
  BLOCKED: 'blocked',
  OUT_OF_SERVICE: 'out_of_service',
};

// Adjacency list: which statuses a slot in status X is allowed to move to.
const ALLOWED_TRANSITIONS = {
  [STATUS.AVAILABLE]: [STATUS.RESERVED, STATUS.OCCUPIED, STATUS.MAINTENANCE, STATUS.BLOCKED, STATUS.OUT_OF_SERVICE],
  [STATUS.RESERVED]: [STATUS.OCCUPIED, STATUS.AVAILABLE], // check-in, or cancel/expire back to open
  [STATUS.OCCUPIED]: [STATUS.AVAILABLE], // exit
  [STATUS.MAINTENANCE]: [STATUS.AVAILABLE],
  [STATUS.BLOCKED]: [STATUS.AVAILABLE],
  [STATUS.OUT_OF_SERVICE]: [STATUS.AVAILABLE],
};

function normalize(status) {
  return String(status || '').toLowerCase();
}

function canTransition(current, next) {
  const from = normalize(current);
  const to = normalize(next);
  if (from === to) return true; // no-op is always legal
  return (ALLOWED_TRANSITIONS[from] || []).includes(to);
}

/**
 * Throws AppError('INVALID_STATE_TRANSITION', ..., 400) if `current -> next`
 * isn't a legal move. Call this immediately before writing the new status.
 */
function assertTransition(current, next) {
  if (!canTransition(current, next)) {
    throw new AppError(
      'INVALID_STATE_TRANSITION',
      `Cannot transition parking slot from '${normalize(current)}' to '${normalize(next)}'`,
      400
    );
  }
}

module.exports = { STATUS, canTransition, assertTransition };
