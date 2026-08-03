import { createContext, useContext, useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { buildInitialParkingState } from '../data/parkingSeed';
import { randomVehicleNumber, randomOwnerName, randomModelFor, randomPhone } from '../data/pools';
import { generateId, pick, randomInt } from '../utils/id';
import { calculateFee, minutesSince } from '../utils/format';
import { loadState, saveState } from '../utils/storage';
import { STORAGE_KEYS, SLOT_STATUS } from '../constants';
import employeesSeed from '../data/employees.json';
import { useNotifications } from './NotificationContext';

const ParkingContext = createContext(null);

function computeStats(floors, vehicles, history) {
  const allSlots = floors.flatMap((f) => f.slots);
  const total = allSlots.length;
  const occupied = allSlots.filter((s) => s.status === SLOT_STATUS.OCCUPIED).length;
  const reserved = allSlots.filter((s) => s.status === SLOT_STATUS.RESERVED).length;
  const available = total - occupied - reserved;
  const evSlots = allSlots.filter((s) => s.type === 'ev');
  const evOccupied = evSlots.filter((s) => s.status === SLOT_STATUS.OCCUPIED).length;
  const accessibleSlots = allSlots.filter((s) => s.type === 'accessible').length;

  const today = new Date().toDateString();
  const todaysHistory = history.filter((h) => new Date(h.exitTime).toDateString() === today);
  const todaysRevenue = todaysHistory.reduce((sum, h) => sum + h.amount, 0);
  const parkedVehiclesToday = todaysHistory.length + occupied;
  const avgDuration = todaysHistory.length
    ? Math.round(todaysHistory.reduce((sum, h) => sum + h.durationMins, 0) / todaysHistory.length)
    : 0;

  const hourBuckets = new Array(24).fill(0);
  Object.values(vehicles).forEach((v) => {
    if (v.arrivalTime) hourBuckets[new Date(v.arrivalTime).getHours()] += 1;
  });
  history.forEach((h) => {
    if (h.arrivalTime) hourBuckets[new Date(h.arrivalTime).getHours()] += 1;
  });
  const peakHourIndex = hourBuckets.indexOf(Math.max(...hourBuckets));
  const peakHour = Math.max(...hourBuckets) > 0
    ? `${peakHourIndex % 12 === 0 ? 12 : peakHourIndex % 12} ${peakHourIndex < 12 ? 'AM' : 'PM'}`
    : '—';

  return {
    total,
    occupied,
    reserved,
    available,
    occupancyRate: total ? Math.round(((occupied + reserved) / total) * 100) : 0,
    evTotal: evSlots.length,
    evOccupied,
    evAvailable: evSlots.length - evOccupied,
    accessibleSlots,
    todaysRevenue,
    parkedVehiclesToday,
    avgDuration,
    peakHour,
  };
}

const ROW_ORDER = ['A', 'B', 'C', 'D'];

function distanceScore(slot) {
  return ROW_ORDER.indexOf(slot.row) * 25 + slot.number;
}

export function ParkingProvider({ children }) {
  const persisted = loadState(STORAGE_KEYS.PARKING, null);
  const seedRef = useRef(null);
  const getSeed = () => {
    if (!seedRef.current) seedRef.current = buildInitialParkingState();
    return seedRef.current;
  };
  const [floors, setFloors] = useState(() => persisted?.floors || getSeed().floors);
  const [vehicles, setVehicles] = useState(() => persisted?.vehicles || getSeed().vehicles);
  const [history, setHistory] = useState(() => persisted?.history || []);
  const { notify } = useNotifications();
  const skipFirstSave = useRef(true);

  useEffect(() => {
    saveState(STORAGE_KEYS.PARKING, { floors, vehicles, history });
  }, [floors, vehicles, history]);

  const findSlot = useCallback(
    (slotId) => {
      for (const floor of floors) {
        const slot = floor.slots.find((s) => s.id === slotId);
        if (slot) return { slot, floor };
      }
      return null;
    },
    [floors]
  );

  const updateSlot = useCallback((slotId, patch) => {
    setFloors((prev) =>
      prev.map((floor) => ({
        ...floor,
        slots: floor.slots.map((s) => (s.id === slotId ? { ...s, ...patch } : s)),
      }))
    );
  }, []);

  /** Smart Slot Recommendation: nearest walkable slot on the least-congested viable floor */
  const recommendSlot = useCallback(
    ({ vehicleType, needsAccessible } = {}) => {
      const wantEv = vehicleType === 'EV';
      const rankedFloors = [...floors].sort((a, b) => {
        const occA = a.slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED || s.status === SLOT_STATUS.RESERVED).length;
        const occB = b.slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED || s.status === SLOT_STATUS.RESERVED).length;
        if (a.level !== b.level) return a.level - b.level; // prefer lower floors (closer to entrance)
        return occA - occB;
      });

      for (const floor of rankedFloors) {
        const candidates = floor.slots.filter((s) => s.status === SLOT_STATUS.AVAILABLE);
        let pool = candidates;
        if (needsAccessible) pool = candidates.filter((s) => s.type === 'accessible');
        else if (wantEv) pool = candidates.filter((s) => s.type === 'ev');
        else pool = candidates.filter((s) => s.type === 'standard');

        if (!pool.length && !needsAccessible) pool = candidates; // fallback to any open slot

        if (pool.length) {
          const best = [...pool].sort((a, b) => distanceScore(a) - distanceScore(b))[0];
          const occupancyPct = Math.round(
            (floor.slots.filter((s) => s.status !== SLOT_STATUS.AVAILABLE).length / floor.slots.length) * 100
          );
          return {
            slotId: best.id,
            floorId: floor.id,
            floorLabel: floor.label,
            code: best.code,
            type: best.type,
            reason: `${floor.label} · Row ${best.row} · ${best.type === 'ev' ? 'EV charger nearby' : best.type === 'accessible' ? 'Accessible entrance' : 'Nearest to entrance'}`,
            walkingDistance: `${20 + distanceScore(best) * 2}m`,
            floorOccupancy: occupancyPct,
          };
        }
      }
      return null;
    },
    [floors]
  );

  const assignVehicle = useCallback(
    ({ vehicleNumber, owner, phone, vehicleType, expectedDuration, slotId, employeeId }) => {
      const located = findSlot(slotId);
      if (!located || located.slot.status !== SLOT_STATUS.AVAILABLE) {
        return { success: false, message: 'Selected slot is no longer available.' };
      }
      const vehicle = {
        id: generateId('veh'),
        vehicleNumber: vehicleNumber || randomVehicleNumber(),
        owner: owner || randomOwnerName(),
        phone: phone || randomPhone(),
        vehicleType: vehicleType || 'Sedan',
        model: randomModelFor(vehicleType || 'Sedan'),
        arrivalTime: new Date().toISOString(),
        slotId,
        floorId: located.floor.id,
        employeeId: employeeId || pick(employeesSeed).id,
        status: 'parked',
        expectedDuration: expectedDuration || randomInt(1, 4),
        payment: { amount: 0, status: 'pending' },
      };
      setVehicles((prev) => ({ ...prev, [vehicle.id]: vehicle }));
      updateSlot(slotId, { status: SLOT_STATUS.OCCUPIED, vehicleId: vehicle.id });
      notify({
        type: 'entry',
        title: 'Vehicle Entered',
        message: `${vehicle.vehicleNumber} assigned to slot ${located.slot.code}, ${located.floor.label}.`,
      });
      return { success: true, vehicle };
    },
    [findSlot, updateSlot, notify]
  );

  const reserveSlot = useCallback(
    ({ slotId, owner, vehicleNumber, note, vip }) => {
      const located = findSlot(slotId);
      if (!located || located.slot.status !== SLOT_STATUS.AVAILABLE) {
        return { success: false, message: 'Selected slot is no longer available.' };
      }
      const vehicle = {
        id: generateId('veh'),
        vehicleNumber: vehicleNumber || randomVehicleNumber(),
        owner: owner || randomOwnerName(),
        phone: randomPhone(),
        vehicleType: 'Sedan',
        model: '—',
        arrivalTime: null,
        slotId,
        floorId: located.floor.id,
        employeeId: null,
        status: 'reserved',
        note: note || '',
        vip: !!vip,
        expectedDuration: null,
        payment: { amount: 0, status: 'pending' },
      };
      setVehicles((prev) => ({ ...prev, [vehicle.id]: vehicle }));
      updateSlot(slotId, { status: SLOT_STATUS.RESERVED, vehicleId: vehicle.id });
      notify({
        type: vip ? 'vip' : 'system',
        title: vip ? 'VIP Reservation' : 'Slot Reserved',
        message: `Slot ${located.slot.code}, ${located.floor.label} reserved${owner ? ` for ${owner}` : ''}.`,
      });
      return { success: true, vehicle };
    },
    [findSlot, updateSlot, notify]
  );

  const editVehicle = useCallback((vehicleId, patch) => {
    setVehicles((prev) => (prev[vehicleId] ? { ...prev, [vehicleId]: { ...prev[vehicleId], ...patch } } : prev));
  }, []);

  const checkInReservation = useCallback(
    (slotId) => {
      const located = findSlot(slotId);
      if (!located || located.slot.status !== SLOT_STATUS.RESERVED) {
        return { success: false, message: 'This slot is not a pending reservation.' };
      }
      const vehicle = vehicles[located.slot.vehicleId];
      if (!vehicle) return { success: false, message: 'No reservation record found.' };
      setVehicles((prev) => ({
        ...prev,
        [vehicle.id]: { ...vehicle, status: 'parked', arrivalTime: new Date().toISOString() },
      }));
      updateSlot(slotId, { status: SLOT_STATUS.OCCUPIED });
      notify({
        type: 'entry',
        title: 'Reservation Checked In',
        message: `${vehicle.vehicleNumber} checked in to reserved slot ${located.slot.code}, ${located.floor.label}.`,
      });
      return { success: true };
    },
    [findSlot, vehicles, updateSlot, notify]
  );

  const cancelReservation = useCallback(
    (slotId) => {
      const located = findSlot(slotId);
      if (!located) return { success: false, message: 'Slot not found.' };
      const vehicleId = located.slot.vehicleId;
      setVehicles((prev) => {
        const next = { ...prev };
        delete next[vehicleId];
        return next;
      });
      updateSlot(slotId, { status: SLOT_STATUS.AVAILABLE, vehicleId: null });
      notify({ type: 'system', title: 'Reservation Cancelled', message: `Reservation for slot ${located.slot.code} was cancelled.` });
      return { success: true };
    },
    [findSlot, updateSlot, notify]
  );

  const markExit = useCallback(
    (slotId) => {
      const located = findSlot(slotId);
      if (!located) return { success: false, message: 'Slot not found.' };
      const vehicle = vehicles[located.slot.vehicleId];
      if (!vehicle) return { success: false, message: 'No vehicle record for this slot.' };

      const durationMins = vehicle.arrivalTime ? minutesSince(vehicle.arrivalTime) : 0;
      const amount = vehicle.arrivalTime ? calculateFee(vehicle.arrivalTime) : 0;

      setHistory((prev) => [
        {
          id: generateId('hist'),
          vehicleNumber: vehicle.vehicleNumber,
          owner: vehicle.owner,
          vehicleType: vehicle.vehicleType,
          floorId: located.floor.id,
          floorLabel: located.floor.label,
          slotCode: located.slot.code,
          arrivalTime: vehicle.arrivalTime,
          exitTime: new Date().toISOString(),
          durationMins,
          amount,
          employeeId: vehicle.employeeId,
        },
        ...prev,
      ]);

      setVehicles((prev) => {
        const next = { ...prev };
        delete next[vehicle.id];
        return next;
      });
      updateSlot(slotId, { status: SLOT_STATUS.AVAILABLE, vehicleId: null });
      notify({
        type: 'exit',
        title: 'Vehicle Exited',
        message: `${vehicle.vehicleNumber} exited from ${located.slot.code}, ${located.floor.label}. Fee collected: ₹${amount}.`,
      });
      return { success: true, amount, durationMins };
    },
    [findSlot, vehicles, updateSlot, notify]
  );

  const findVehicles = useCallback(
    (query) => {
      if (!query || !query.trim()) return [];
      const q = query.trim().toLowerCase();
      return Object.values(vehicles).filter((v) => {
        const located = findSlot(v.slotId);
        return (
          v.vehicleNumber.toLowerCase().includes(q) ||
          v.owner.toLowerCase().includes(q) ||
          located?.slot.code.toLowerCase().includes(q) ||
          located?.floor.label.toLowerCase().includes(q)
        );
      });
    },
    [vehicles, findSlot]
  );

  const stats = useMemo(() => computeStats(floors, vehicles, history), [floors, vehicles, history]);

  const value = useMemo(
    () => ({
      floors,
      vehicles,
      history,
      stats,
      findSlot,
      recommendSlot,
      assignVehicle,
      reserveSlot,
      editVehicle,
      markExit,
      findVehicles,
      checkInReservation,
      cancelReservation,
    }),
    [
      floors, vehicles, history, stats, findSlot, recommendSlot, assignVehicle, reserveSlot, editVehicle, markExit,
      findVehicles, checkInReservation, cancelReservation,
    ]
  );

  return <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>;
}

export function useParking() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used within ParkingProvider');
  return ctx;
}
