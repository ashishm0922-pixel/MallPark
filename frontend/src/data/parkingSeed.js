// ============================================================================
// data/parkingSeed.js
// ----------------------------------------------------------------------------
// Builds the initial in-memory "digital twin" of the mall's parking
// structure: every floor, every row, every slot, plus a plausible set of
// already-parked/reserved vehicles occupying some of those slots. This is
// what the app looks like the very first time it runs (before localStorage
// has any saved state, and before the live simulation engine has made any
// changes).
//
// WHY IT EXISTS: there's no backend/database, so "seeding" fake-but-
// believable starting data is how the app demonstrates a populated mall
// instead of an empty grid on first load.
//
// WHERE IT'S USED: context/ParkingContext.jsx calls `buildInitialParkingState()`
// lazily (see the seedRef/getSeed pattern there) to initialize `floors` and
// `vehicles` state when localStorage has nothing persisted yet.
// `EMPLOYEES_SEED` re-exports the raw employees.json list for convenience.
// ============================================================================

import { FLOORS, ROWS, SLOTS_PER_ROW, SLOT_STATUS, MAX_OCCUPANCY_RATIO, RESERVED_SHARE, CYCLE_SLOTS_PER_GROUND_FLOOR } from '../constants';
import { generateId, randomInt, pick } from '../utils/id';
import { randomVehicleNumber, randomOwnerName, randomModelFor, randomPhone } from './pools';
import employeesSeed from './employees.json';

// Relative likelihood weights for each vehicle type when generating a random
// vehicle (bigger number = more common). Sedans are most common, EVs rarest.
// 'Cycle' is deliberately NOT in this general pool — cycles only ever get
// generated for the dedicated ground-floor cycle bays (via forceCycle
// below), never randomly parked in a regular car slot, since that wouldn't
// look realistic.
const VEHICLE_TYPE_WEIGHTS = [
  ['Sedan', 30], ['SUV', 24], ['Hatchback', 22], ['Bike', 14], ['Luxury', 6], ['EV', 4],
];

/**
 * Picks a vehicle type using the weights above (a "weighted random" roll:
 * pick a random point between 0 and the total weight, then walk the list
 * subtracting each weight until the point falls within one type's slice).
 * If `preferEv` is true (e.g. the slot being filled is an EV charging slot),
 * always returns 'EV' instead of rolling. If `forceCycle` is true (the slot
 * is one of the dedicated cycle bays), always returns 'Cycle' — checked
 * before preferEv since a slot is never both.
 */
function weightedVehicleType(preferEv = false, forceCycle = false) {
  if (forceCycle) return 'Cycle';
  if (preferEv) return 'EV';
  const total = VEHICLE_TYPE_WEIGHTS.reduce((s, [, w]) => s + w, 0);
  let roll = Math.random() * total;
  for (const [type, w] of VEHICLE_TYPE_WEIGHTS) {
    if (roll < w) return type;
    roll -= w;
  }
  return 'Sedan'; // fallback, should not normally be reached
}

/**
 * Decides a slot's special type based on its position: the first 2 slots of
 * row A (closest to the entrance) are reserved as accessible parking, the
 * last 2 slots of row D are wired as EV chargers, and — ONLY on the Ground
 * Floor — the first CYCLE_SLOTS_PER_GROUND_FLOOR (20) slots of row B are
 * dedicated, free cycle parking (see VEHICLE_TYPES/CYCLE_SLOTS_PER_GROUND_FLOOR
 * in constants/index.js and calculateFee() in utils/format.js). Every other
 * slot is 'standard'. This gives each floor a believable mix without
 * needing to hand-place special slots.
 */
function slotType(row, number, floorId) {
  if (floorId === 'ground' && row === 'B' && number <= CYCLE_SLOTS_PER_GROUND_FLOOR) return 'cycle';
  if (row === 'A' && number <= 2) return 'accessible';
  if (row === 'D' && number >= SLOTS_PER_ROW - 1) return 'ev';
  return 'standard';
}

/** Returns an ISO timestamp string representing "N minutes before now" — used to fabricate believable arrival times for seeded vehicles. */
function minutesAgoISO(mins) {
  return new Date(Date.now() - mins * 60 * 1000).toISOString();
}

/**
 * Creates a fully-fleshed-out fake vehicle record occupying a given slot:
 * random owner/plate/phone/model, a random arrival time 4-340 minutes ago,
 * a random expected duration, and a fee amount pre-computed from how long
 * it's "been parked" (mirrors the same 1st-hour + additional-hour formula
 * used by utils/format.js's calculateFee, but computed inline here at seed
 * time). `forceEv` makes the vehicle type EV (used for EV-designated slots);
 * `forceCycle` makes the vehicle type Cycle, always free (used for the
 * dedicated ground-floor cycle bays); `forceStatus` overrides the default
 * 'parked' status (used for reservations).
 */
function makeVehicleForSlot({ floorId, slotId, forceEv, forceCycle, forceStatus, employeeId }) {
  const vehicleType = weightedVehicleType(forceEv, forceCycle);
  const arrivalMinsAgo = randomInt(4, 340); // 4 min to ~5.7 hours ago
  const expectedDuration = randomInt(1, 6); // hours
  // Pre-computes the fee this vehicle would owe right now, using the same
  // "first hour = ₹40, each extra hour = ₹30" pricing as
  // utils/format.js's calculateFee (duplicated here inline since seed data
  // is generated once, not derived live) — except cycles, which are always
  // free, matching calculateFee's own vehicleType === 'Cycle' short-circuit.
  const amount = vehicleType === 'Cycle' ? 0 : 40 + Math.max(0, Math.ceil(arrivalMinsAgo / 60) - 1) * 30;
  return {
    id: generateId('veh'),
    vehicleNumber: randomVehicleNumber(),
    owner: randomOwnerName(),
    phone: randomPhone(),
    vehicleType,
    model: randomModelFor(vehicleType),
    arrivalTime: minutesAgoISO(arrivalMinsAgo),
    slotId,
    floorId,
    employeeId: employeeId || pick(employeesSeed).id,
    status: forceStatus || 'parked',
    expectedDuration,
    payment: { amount, status: 'pending' },
  };
}

/**
 * Builds the full initial floor/slot/vehicle state for the parking digital twin.
 * Occupancy is intentionally varied by floor (Ground busiest, P3 quietest) but every
 * floor is hard-capped at MAX_OCCUPANCY_RATIO (70%) so the mall never reads as "100% full."
 */
export function buildInitialParkingState() {
  // Accumulates every generated vehicle by id, mirroring the shape of the
  // `vehicles` state in ParkingContext (a lookup map, not an array).
  const vehicles = {};
  const floors = FLOORS.map((floor) => {
    // Ground stays busiest, P1 moderate, P2 busy-but-not-full, P3 quiet — all capped below 70%.
    // Look up this floor's target occupancy fraction by id; unknown floor
    // ids fall back to 50% via the `?? 0.5` default.
    const rawTarget = { ground: 0.62, p1: 0.55, p2: 0.66, p3: 0.4 }[floor.id] ?? 0.5;
    // Safety clamp: even if rawTarget were ever edited above 0.7, this
    // guarantees no floor's seed data can exceed the global occupancy cap.
    const occupancyTarget = Math.min(rawTarget, MAX_OCCUPANCY_RATIO);
    const reservedTarget = RESERVED_SHARE;

    const slots = [];
    ROWS.forEach((row) => {
      for (let number = 1; number <= SLOTS_PER_ROW; number += 1) {
        const type = slotType(row, number, floor.id);
        const id = `${floor.id}-${row}${number}`;
        // Single random roll in [0, 1) decides this slot's fate: a "slice"
        // of the [0, occupancyTarget) range means occupied, the next slice
        // up to occupancyTarget + reservedTarget means reserved, and
        // anything above that (the remaining probability mass) stays
        // available. This is the same weighted-range technique as
        // weightedVehicleType() above, just with 3 outcomes instead of 6.
        const roll = Math.random();
        let status = SLOT_STATUS.AVAILABLE;
        if (roll < occupancyTarget) status = SLOT_STATUS.OCCUPIED;
        else if (roll < occupancyTarget + reservedTarget) status = SLOT_STATUS.RESERVED;

        let vehicleId = null;
        if (status === SLOT_STATUS.OCCUPIED) {
          // EV-type slots have a 70% chance of actually being force-filled
          // with an EV vehicle (not guaranteed, so occasionally a non-EV
          // vehicle can be shown parked in an EV bay too, which still looks
          // realistic). Cycle-type slots, by contrast, are ALWAYS force-filled
          // with a Cycle when occupied (100%, not probabilistic) — these are
          // narrow, dedicated cycle stands, not general parking that could
          // plausibly hold a car instead.
          const vehicle = makeVehicleForSlot({
            floorId: floor.id,
            slotId: id,
            forceEv: type === 'ev' && Math.random() < 0.7,
            forceCycle: type === 'cycle',
          });
          vehicles[vehicle.id] = vehicle;
          vehicleId = vehicle.id;
        } else if (status === SLOT_STATUS.RESERVED) {
          const vehicle = makeVehicleForSlot({ floorId: floor.id, slotId: id, forceStatus: 'reserved' });
          // Reserved vehicles haven't arrived yet, so clear the arrival
          // time makeVehicleForSlot set by default — it'll be filled in for
          // real when the reservation is checked in.
          vehicle.arrivalTime = null;
          vehicles[vehicle.id] = vehicle;
          vehicleId = vehicle.id;
        }

        slots.push({
          id,
          floorId: floor.id,
          row,
          number,
          code: `${row}${number}`,
          type,
          status,
          vehicleId,
        });
      }
    });

    return { ...floor, slots };
  });

  return { floors, vehicles };
}

// Re-exports the raw employees.json list under a clearer name for consumers
// that want "the seed data for employees" without knowing the JSON file path.
export const EMPLOYEES_SEED = employeesSeed;
