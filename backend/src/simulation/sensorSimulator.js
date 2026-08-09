// src/simulation/sensorSimulator.js
// ----------------------------------------------------------------------------
// IoT sensor simulation engine (§ simulation/demo mode). A real deployment
// would receive slot-occupancy events from physical ultrasonic/camera
// sensors over MQTT/HTTP webhooks; this engine stands in for that hardware
// for the demo by periodically flipping a handful of real slots between
// AVAILABLE and OCCUPIED - through the SAME state machine and the SAME
// domainEvents bus every real API-driven change uses, so the digital twin,
// analytics, and Socket.IO gateway can't tell the difference between "a
// sensor fired" and "a person checked in at the gate."
//
// One simulator instance runs per mall (Map keyed by mallId), each with its
// own setInterval, so starting/stopping mall A's demo never touches mall B.
//
// Exposed control surface (see simulationController.js):
//   start(mallId, opts) / stop(mallId) / reset(mallId) / getStatus(mallId)

const ParkingSlot = require('../models/ParkingSlot');
const ParkingSession = require('../models/ParkingSession');
const ParkingFloor = require('../models/ParkingFloor');
const Vehicle = require('../models/Vehicle');
const calculateParkingFee = require('../utils/calculateParkingFee');
const { STATUS, assertTransition } = require('../domain/parkingSlotStateMachine');
const { domainEvents, EVENTS } = require('../events/domainEvents');
const { computeFloorCongestion } = require('../intelligence/congestionEngine');

const DEFAULT_INTERVAL_MS = 4000;
const EVENTS_PER_TICK = 3; // how many slots change state each tick - kept small so the twin reads as "live," not chaotic

// One entry per mallId: { intervalId, tickCount, intervalMs, startedAt }
const running = new Map();

const SAMPLE_OWNERS = ['Aarav Sharma', 'Ishita Patel', 'Rohan Mehta', 'Ananya Iyer', 'Kabir Nair', 'Diya Reddy'];
function randomVehicleNumber() {
  const states = ['MH', 'DL', 'KA', 'TN'];
  const state = states[Math.floor(Math.random() * states.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  const letters =
    String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26));
  return `${state}${Math.floor(10 + Math.random() * 89)}${letters}${num}`;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function recalcAndBroadcastFloor(floorId) {
  const [total, occupied, reserved] = await Promise.all([
    ParkingSlot.countDocuments({ floorId }),
    ParkingSlot.countDocuments({ floorId, status: STATUS.OCCUPIED }),
    ParkingSlot.countDocuments({ floorId, status: STATUS.RESERVED }),
  ]);
  const floor = await ParkingFloor.findByIdAndUpdate(
    floorId,
    { totalSlots: total, occupiedSlots: occupied, reservedSlots: reserved, availableSlots: total - occupied - reserved },
    { new: true }
  );
  if (!floor) return;
  domainEvents.emit(EVENTS.FLOOR_UPDATED, { mallId: String(floor.mallId), floor });
  domainEvents.emit(EVENTS.CONGESTION_CHANGED, { mallId: String(floor.mallId), congestion: computeFloorCongestion(floor) });
}

// One simulated "sensor detects arrival" - claims a random available slot,
// same atomic findOneAndUpdate pattern parkingController uses so a real
// simultaneous API request and the simulator can never double-claim a slot.
async function simulateArrival(mallId) {
  const candidates = await ParkingSlot.find({ mallId, status: STATUS.AVAILABLE }).limit(25);
  if (candidates.length === 0) return null;
  const target = pick(candidates);

  assertTransition(target.status, STATUS.OCCUPIED);
  const vehicleNumber = randomVehicleNumber();
  const claimed = await ParkingSlot.findOneAndUpdate(
    { _id: target._id, status: STATUS.AVAILABLE },
    { $set: { status: STATUS.OCCUPIED, vehicleNumber, occupiedAt: new Date(), isReserved: false, reservedBy: null } },
    { new: true }
  );
  if (!claimed) return null; // lost the race to a real request - fine, try again next tick

  await Vehicle.findOneAndUpdate(
    { vehicleNumber },
    { $setOnInsert: { vehicleType: claimed.vehicleType, owner: pick(SAMPLE_OWNERS) } },
    { upsert: true }
  );
  const session = await ParkingSession.create({
    vehicleNumber,
    slotId: claimed._id,
    floorId: claimed.floorId,
    entryTime: new Date(),
    status: 'active',
  });

  domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId, slot: claimed, source: 'simulation' });
  domainEvents.emit(EVENTS.SESSION_STARTED, { mallId, session, source: 'simulation' });
  await recalcAndBroadcastFloor(claimed.floorId);
  return claimed;
}

// One simulated "sensor detects departure" - closes out a random currently
// OCCUPIED slot's active session, computing a real fee via the same
// utils/calculateParkingFee.js the manual /exit endpoint uses.
async function simulateDeparture(mallId) {
  const candidates = await ParkingSlot.find({ mallId, status: STATUS.OCCUPIED }).limit(25);
  if (candidates.length === 0) return null;
  const slot = pick(candidates);

  const session = await ParkingSession.findOne({ slotId: slot._id, status: 'active' }).sort({ entryTime: -1 });
  if (!session) return null;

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

  domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId, slot, source: 'simulation' });
  domainEvents.emit(EVENTS.SESSION_ENDED, { mallId, session, source: 'simulation' });
  await recalcAndBroadcastFloor(slot.floorId);
  return slot;
}

async function tick(mallId) {
  const state = running.get(mallId);
  if (!state) return;
  state.tickCount += 1;

  // Roughly balance arrivals/departures, biased slightly toward arrivals
  // early in a "day" and departures later - kept simple (a coin flip per
  // event) rather than a full time-of-day model, which is out of scope for
  // the demo simulator (see docs/architecture/overview.md roadmap for the
  // full predictive-parking phase this could grow into).
  for (let i = 0; i < EVENTS_PER_TICK; i += 1) {
    try {
      if (Math.random() < 0.55) {
        await simulateArrival(mallId);
      } else {
        await simulateDeparture(mallId);
      }
    } catch (err) {
      // A single failed tick (e.g. lost a race, or a transient DB hiccup)
      // should never crash the interval - log and keep the simulator alive.
      // eslint-disable-next-line no-console
      console.error(JSON.stringify({ level: 'error', source: 'sensorSimulator', mallId, message: err.message }));
    }
  }
}

function start(mallId, { intervalMs = DEFAULT_INTERVAL_MS } = {}) {
  if (!mallId) throw new Error('sensorSimulator.start requires a mallId');
  if (running.has(mallId)) return getStatus(mallId); // already running - idempotent, not an error

  const intervalId = setInterval(() => tick(mallId), intervalMs);
  running.set(mallId, { intervalId, tickCount: 0, intervalMs, startedAt: new Date() });
  return getStatus(mallId);
}

function stop(mallId) {
  const state = running.get(mallId);
  if (!state) return getStatus(mallId);
  clearInterval(state.intervalId);
  running.delete(mallId);
  return getStatus(mallId);
}

// Resets every slot in the mall back to AVAILABLE and force-completes any
// active sessions (zero fee, marked as a simulation reset) - gives a demo a
// clean slate to start from. Intentionally does NOT touch RESERVED slots'
// underlying Reservation documents (those are real bookings, not sensor
// noise) - it only clears slots that are actually OCCUPIED.
async function reset(mallId) {
  stop(mallId);
  const occupied = await ParkingSlot.find({ mallId, status: STATUS.OCCUPIED });
  for (const slot of occupied) {
    const session = await ParkingSession.findOne({ slotId: slot._id, status: 'active' });
    if (session) {
      session.exitTime = new Date();
      session.duration = 0;
      session.fee = 0;
      session.status = 'completed';
      await session.save();
    }
    slot.status = STATUS.AVAILABLE;
    slot.vehicleNumber = null;
    slot.occupiedAt = null;
    await slot.save();
    domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId, slot, source: 'simulation-reset' });
  }
  const floors = await ParkingFloor.find({ mallId });
  await Promise.all(floors.map((f) => recalcAndBroadcastFloor(f._id)));
  return { resetSlots: occupied.length, ...getStatus(mallId) };
}

function getStatus(mallId) {
  const state = running.get(mallId);
  if (!state) return { mallId, running: false };
  return { mallId, running: true, tickCount: state.tickCount, intervalMs: state.intervalMs, startedAt: state.startedAt };
}

module.exports = { start, stop, reset, getStatus };
