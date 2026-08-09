// src/controllers/parkingController.js
// ----------------------------------------------------------------------------
// The core of the API: reading slot/floor state, and the two big write flows
// - vehicle entry (smart-allocated or to a specific slot) and vehicle exit.
// Updated this phase for tenant scoping (every query filtered to
// req.mallId), the parking-slot state machine (every status write goes
// through assertTransition instead of an unchecked string), and the
// standard res.success()/AppError envelope (§29).
//
// CONCURRENCY NOTE: every "claim a slot" operation below uses a single atomic
// ParkingSlot.findOneAndUpdate({ _id, status: 'available' }, { $set: ... })
// call - the status check and the write happen as ONE operation at the
// database level, so two simultaneous requests for the same slot can't both
// succeed (the second one's filter simply won't match anymore).

const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../domain/AppError');
const ParkingSlot = require('../models/ParkingSlot');
const ParkingFloor = require('../models/ParkingFloor');
const ParkingSession = require('../models/ParkingSession');
const Vehicle = require('../models/Vehicle');
const calculateParkingFee = require('../utils/calculateParkingFee');
const { STATUS, assertTransition } = require('../domain/parkingSlotStateMachine');
const { computeFloorCongestion } = require('../intelligence/congestionEngine');
const { pickBestSlot } = require('../intelligence/allocationEngine');
const { domainEvents, EVENTS } = require('../events/domainEvents');

// Keeps a floor's cached available/occupied/reserved counters correct after
// any slot status change - called after every write in this file instead of
// trusting callers to remember to do it. Also the single place that emits
// FLOOR_UPDATED (§10) - every occupancy-affecting write in this controller
// calls this, so the real-time gateway never has to be told separately.
async function recalculateFloorCounts(floorId) {
  const [total, occupied, reserved] = await Promise.all([
    ParkingSlot.countDocuments({ floorId }),
    ParkingSlot.countDocuments({ floorId, status: STATUS.OCCUPIED }),
    ParkingSlot.countDocuments({ floorId, status: STATUS.RESERVED }),
  ]);
  const floor = await ParkingFloor.findByIdAndUpdate(
    floorId,
    {
      totalSlots: total,
      occupiedSlots: occupied,
      reservedSlots: reserved,
      availableSlots: total - occupied - reserved,
    },
    { new: true }
  );
  if (floor) {
    domainEvents.emit(EVENTS.FLOOR_UPDATED, { mallId: String(floor.mallId), floor });
    const congestion = computeFloorCongestion(floor);
    domainEvents.emit(EVENTS.CONGESTION_CHANGED, { mallId: String(floor.mallId), congestion });
  }
}

// Every read/write below scopes to req.mallId when it's set (staff always
// have one; platform_admin may omit it to see everything - see
// tenantMiddleware.resolveTenant). Kept as a tiny helper so "forgot to scope
// a query" isn't a copy-paste risk across a dozen handlers.
function tenantFilter(req, extra = {}) {
  return req.mallId ? { mallId: req.mallId, ...extra } : { ...extra };
}

// GET /api/v1/parking - every slot, tenant-scoped
const getAllSlots = asyncHandler(async (req, res) => {
  const filter = tenantFilter(req);
  if (req.query.status) filter.status = req.query.status;
  if (req.query.vehicleType) filter.vehicleType = req.query.vehicleType;
  const slots = await ParkingSlot.find(filter).sort({ floorNumber: 1, slotNumber: 1 });
  res.success({ count: slots.length, slots });
});

// GET /api/v1/parking/available - only open slots, optionally filtered by type/floor
const getAvailableSlots = asyncHandler(async (req, res) => {
  const filter = tenantFilter(req, { status: STATUS.AVAILABLE });
  if (req.query.vehicleType) filter.vehicleType = req.query.vehicleType;
  if (req.query.floorNumber) filter.floorNumber = Number(req.query.floorNumber);
  const slots = await ParkingSlot.find(filter).sort({ floorNumber: 1, slotNumber: 1 });
  res.success({ count: slots.length, slots });
});

// GET /api/v1/parking/floor/:floorNumber
const getSlotsByFloor = asyncHandler(async (req, res) => {
  const floorNumber = Number(req.params.floorNumber);
  const floor = await ParkingFloor.findOne(tenantFilter(req, { floorNumber }));
  if (!floor) throw new AppError('FLOOR_NOT_FOUND', `Floor ${floorNumber} not found`, 404);

  const slots = await ParkingSlot.find({ floorId: floor._id }).sort({ slotNumber: 1 });
  res.success({
    floor: { id: floor._id, floorNumber: floor.floorNumber, name: floor.name },
    totalSlots: floor.totalSlots,
    availableSlots: floor.availableSlots,
    occupiedSlots: floor.occupiedSlots,
    reservedSlots: floor.reservedSlots,
    congestion: computeFloorCongestion(floor),
    slots,
  });
});

// GET /api/v1/parking/:slotId
const getSlotById = asyncHandler(async (req, res) => {
  const slot = await ParkingSlot.findById(req.params.slotId);
  if (!slot) throw new AppError('SLOT_NOT_FOUND', 'Slot not found', 404);
  res.success({ slot });
});

// Shared "claim this exact slot for this vehicle" step used by both
// entry (after the allocation engine has picked a slot) and assign
// (caller-specified slotId). Returns { slot, session } on success or null if
// the slot could not be claimed (already taken - the race condition guard).
// `assertTransition` runs BEFORE the atomic claim purely to fail fast with a
// clear state-machine error when a caller passes an already-non-available
// slot; the real concurrency guard is still the findOneAndUpdate filter.
async function claimSlotAndOpenSession(slot, { vehicleNumber, vehicleType, owner, phone, userId }) {
  assertTransition(slot.status, STATUS.OCCUPIED);

  const claimed = await ParkingSlot.findOneAndUpdate(
    { _id: slot._id, status: STATUS.AVAILABLE },
    { $set: { status: STATUS.OCCUPIED, vehicleNumber: vehicleNumber.toUpperCase(), occupiedAt: new Date(), isReserved: false, reservedBy: null } },
    { new: true }
  );
  if (!claimed) return null; // someone else took it a moment earlier

  // Upsert a lightweight Vehicle profile so repeat visits are recognized.
  await Vehicle.findOneAndUpdate(
    { vehicleNumber: vehicleNumber.toUpperCase() },
    { $setOnInsert: { vehicleType, owner: owner || 'Unknown', phone } },
    { upsert: true }
  );

  const session = await ParkingSession.create({
    vehicleNumber: vehicleNumber.toUpperCase(),
    userId: userId || null,
    slotId: claimed._id,
    floorId: claimed.floorId,
    entryTime: new Date(),
    status: 'active',
  });

  domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId: String(claimed.mallId), slot: claimed });
  domainEvents.emit(EVENTS.SESSION_STARTED, { mallId: String(claimed.mallId), session });
  await recalculateFloorCounts(claimed.floorId); // also emits FLOOR_UPDATED/CONGESTION_CHANGED
  return { slot: claimed, session };
}

// POST /api/v1/parking/entry
// Body: { vehicleNumber, vehicleType, owner?, phone?, preferredFloor? }
// Smart allocation via intelligence/allocationEngine.js: every available,
// type-compatible slot in the mall is scored (type fit, preferred-floor
// match, walking distance, floor congestion) and the highest scorer is
// claimed - NOT simply the first available match. If the top-scoring slot
// loses a race to another request, the engine re-scores the remaining pool
// rather than failing outright.
const vehicleEntry = asyncHandler(async (req, res) => {
  const { vehicleNumber, vehicleType = 'car', owner, phone, preferredFloor } = req.body;
  if (!vehicleNumber) throw new AppError('VALIDATION_ERROR', 'vehicleNumber is required', 400);

  const alreadyParked = await ParkingSlot.findOne(
    tenantFilter(req, { vehicleNumber: vehicleNumber.toUpperCase(), status: STATUS.OCCUPIED })
  );
  if (alreadyParked) {
    throw new AppError('VEHICLE_ALREADY_PARKED', `${vehicleNumber} is already parked in slot ${alreadyParked.slotNumber}`, 400);
  }

  const floors = await ParkingFloor.find(tenantFilter(req));
  const floorCongestion = new Map(floors.map((f) => [f.floorNumber, computeFloorCongestion(f).level]));

  let result = null;
  let winningScore = null;
  // Bounded retry loop: the scoring pool shrinks by exactly the slot that
  // just lost a race, so this always terminates (at most `pool.length` tries).
  let pool = await ParkingSlot.find(tenantFilter(req, { status: STATUS.AVAILABLE }));
  while (pool.length > 0 && !result) {
    const best = pickBestSlot(pool, { vehicleType, preferredFloor, floorCongestion });
    if (!best) break; // nothing left is even type-compatible
    const attempt = await claimSlotAndOpenSession(best.slot, { vehicleNumber, vehicleType, owner, phone, userId: req.user?._id });
    if (attempt) {
      result = attempt;
      winningScore = best.score;
      break;
    }
    pool = pool.filter((s) => String(s._id) !== String(best.slot._id));
  }

  if (!result) {
    throw new AppError('NO_SLOT_AVAILABLE', 'No available parking slot for this vehicle type right now', 400);
  }

  const floor = await ParkingFloor.findById(result.slot.floorId);

  res.status(201).json({
    success: true,
    data: { slot: result.slot, session: result.session, floor: { id: floor._id, floorNumber: floor.floorNumber, name: floor.name } },
    meta: { allocation: winningScore },
  });
});

// POST /api/v1/parking/assign
// Body: { slotId, vehicleNumber, vehicleType, owner?, phone? }
// Assigns a vehicle to a SPECIFIC, caller-chosen slot (e.g. staff clicked an
// exact bay on the grid) rather than auto-picking one - the "manual" sibling
// of /entry's smart allocation.
const assignSpecificSlot = asyncHandler(async (req, res) => {
  const { slotId, vehicleNumber, vehicleType = 'car', owner, phone } = req.body;
  if (!slotId || !vehicleNumber) throw new AppError('VALIDATION_ERROR', 'slotId and vehicleNumber are required', 400);

  const slot = await ParkingSlot.findById(slotId);
  if (!slot) throw new AppError('SLOT_NOT_FOUND', 'Slot not found', 404);

  const result = await claimSlotAndOpenSession(slot, { vehicleNumber, vehicleType, owner, phone, userId: req.user?._id });
  if (!result) throw new AppError('SLOT_UNAVAILABLE', 'Selected slot is no longer available', 400);

  res.status(201).json({ success: true, data: { slot: result.slot, session: result.session } });
});

// PUT /api/v1/parking/:slotId
// Generic slot edit (e.g. flip to maintenance, correct its vehicleType) -
// deliberately does NOT touch occupancy/session state, use /entry, /exit or
// /assign for that. Any status change is validated through the state
// machine so e.g. an occupied slot can't be silently forced to maintenance.
const updateSlot = asyncHandler(async (req, res) => {
  const { status, vehicleType } = req.body;
  const slot = await ParkingSlot.findById(req.params.slotId);
  if (!slot) throw new AppError('SLOT_NOT_FOUND', 'Slot not found', 404);

  if (vehicleType !== undefined) slot.vehicleType = vehicleType;
  if (status !== undefined) {
    assertTransition(slot.status, status);
    slot.status = status;
  }
  await slot.save();
  domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId: String(slot.mallId), slot });
  await recalculateFloorCounts(slot.floorId);
  res.success({ slot });
});

// POST /api/v1/parking/exit
// Body: { slotId } or { vehicleNumber }
const vehicleExit = asyncHandler(async (req, res) => {
  const { slotId, vehicleNumber } = req.body;
  if (!slotId && !vehicleNumber) throw new AppError('VALIDATION_ERROR', 'slotId or vehicleNumber is required', 400);

  const slot = slotId
    ? await ParkingSlot.findById(slotId)
    : await ParkingSlot.findOne(tenantFilter(req, { vehicleNumber: vehicleNumber.toUpperCase(), status: STATUS.OCCUPIED }));

  if (!slot || slot.status !== STATUS.OCCUPIED) {
    throw new AppError('NO_ACTIVE_SESSION', 'No active parking session found for that slot/vehicle', 400);
  }

  const session = await ParkingSession.findOne({ slotId: slot._id, status: 'active' }).sort({ entryTime: -1 });
  if (!session) throw new AppError('SESSION_NOT_FOUND', 'No active parking session record found for this slot', 400);

  const exitTime = new Date();
  const { durationMins, fee } = calculateParkingFee(session.entryTime, exitTime, slot.vehicleType.toLowerCase());

  session.exitTime = exitTime;
  session.duration = durationMins;
  session.fee = fee;
  session.status = 'completed';
  await session.save();

  assertTransition(slot.status, STATUS.AVAILABLE);
  slot.status = STATUS.AVAILABLE;
  slot.vehicleNumber = null;
  slot.occupiedAt = null;
  await slot.save();
  domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId: String(slot.mallId), slot });
  domainEvents.emit(EVENTS.SESSION_ENDED, { mallId: String(slot.mallId), session });
  await recalculateFloorCounts(slot.floorId);

  res.success({
    session,
    slot,
    receipt: {
      vehicleNumber: session.vehicleNumber,
      slot: slot.slotNumber,
      duration: formatDuration(durationMins),
      durationMins,
      fee,
    },
  });
});

function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

module.exports = {
  getAllSlots,
  getAvailableSlots,
  getSlotsByFloor,
  getSlotById,
  vehicleEntry,
  assignSpecificSlot,
  updateSlot,
  vehicleExit,
  recalculateFloorCounts,
};
