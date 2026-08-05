import { FLOORS, ROWS, SLOTS_PER_ROW, SLOT_STATUS, MAX_OCCUPANCY_RATIO, RESERVED_SHARE } from '../constants';
import { generateId, randomInt, pick } from '../utils/id';
import { randomVehicleNumber, randomOwnerName, randomModelFor, randomPhone } from './pools';
import employeesSeed from './employees.json';

const VEHICLE_TYPE_WEIGHTS = [
  ['Sedan', 30], ['SUV', 24], ['Hatchback', 22], ['Bike', 14], ['Luxury', 6], ['EV', 4],
];

function weightedVehicleType(preferEv = false) {
  if (preferEv) return 'EV';
  const total = VEHICLE_TYPE_WEIGHTS.reduce((s, [, w]) => s + w, 0);
  let roll = Math.random() * total;
  for (const [type, w] of VEHICLE_TYPE_WEIGHTS) {
    if (roll < w) return type;
    roll -= w;
  }
  return 'Sedan';
}

function slotType(row, number) {
  if (row === 'A' && number <= 2) return 'accessible';
  if (row === 'D' && number >= SLOTS_PER_ROW - 1) return 'ev';
  return 'standard';
}

function minutesAgoISO(mins) {
  return new Date(Date.now() - mins * 60 * 1000).toISOString();
}

function makeVehicleForSlot({ floorId, slotId, forceEv, forceStatus, employeeId }) {
  const vehicleType = weightedVehicleType(forceEv);
  const arrivalMinsAgo = randomInt(4, 340);
  const expectedDuration = randomInt(1, 6);
  const amount = 40 + Math.max(0, Math.ceil(arrivalMinsAgo / 60) - 1) * 30;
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
  const vehicles = {};
  const floors = FLOORS.map((floor) => {
    // Ground stays busiest, P1 moderate, P2 busy-but-not-full, P3 quiet — all capped below 70%.
    const rawTarget = { ground: 0.62, p1: 0.55, p2: 0.66, p3: 0.4 }[floor.id] ?? 0.5;
    const occupancyTarget = Math.min(rawTarget, MAX_OCCUPANCY_RATIO);
    const reservedTarget = RESERVED_SHARE;

    const slots = [];
    ROWS.forEach((row) => {
      for (let number = 1; number <= SLOTS_PER_ROW; number += 1) {
        const type = slotType(row, number);
        const id = `${floor.id}-${row}${number}`;
        const roll = Math.random();
        let status = SLOT_STATUS.AVAILABLE;
        if (roll < occupancyTarget) status = SLOT_STATUS.OCCUPIED;
        else if (roll < occupancyTarget + reservedTarget) status = SLOT_STATUS.RESERVED;

        let vehicleId = null;
        if (status === SLOT_STATUS.OCCUPIED) {
          const vehicle = makeVehicleForSlot({ floorId: floor.id, slotId: id, forceEv: type === 'ev' && Math.random() < 0.7 });
          vehicles[vehicle.id] = vehicle;
          vehicleId = vehicle.id;
        } else if (status === SLOT_STATUS.RESERVED) {
          const vehicle = makeVehicleForSlot({ floorId: floor.id, slotId: id, forceStatus: 'reserved' });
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

export const EMPLOYEES_SEED = employeesSeed;
