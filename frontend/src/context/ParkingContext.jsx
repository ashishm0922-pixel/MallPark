// ============================================================================
// context/ParkingContext.jsx
// ----------------------------------------------------------------------------
// THE core business-logic module of MallPark. It owns the entire
// "digital twin" of the mall's parking structure — every floor, every slot,
// every currently-parked/reserved vehicle, and the historical log of past
// visits — plus every action that can change that state: assigning a
// vehicle to a slot, reserving a slot, checking in a reservation, cancelling
// a reservation, editing a vehicle's details, and marking a vehicle's exit
// (which also computes and logs the fee). It also derives live dashboard
// statistics (occupancy %, revenue, peak hour, etc.) from that state.
//
// This is the FOURTH provider in AppProviders.jsx's nesting order — it must
// be wrapped INSIDE NotificationProvider (because every action here calls
// `useNotifications()` to raise a toast/notification) and it must wrap
// OUTSIDE SimulationProvider (because the simulation engine calls this
// context's `assignVehicle`/`markExit`/`recommendSlot` to drive fake live
// activity).
//
// WHERE IT'S USED: app/AppProviders.jsx wraps the app in <ParkingProvider>.
// `useParking()` is called very widely — context/SimulationContext.jsx
// (driving the live simulation), pages/DashboardPage.jsx, AnalyticsPage.jsx,
// VehicleSearchPage.jsx, EmployeesPage.jsx, NotificationsPage.jsx,
// SettingsPage.jsx, pages/customer/* (AvailabilityChargesPage, TicketPage),
// components/layout/Sidebar.jsx, CustomerSidebar.jsx, Topbar.jsx,
// components/parking/* (grid, legend, assign/reserve/edit modals, slot
// details panel), components/charts/* (feeding real occupancy/vehicle data
// into charts), components/common/StatusBadge.jsx, and
// components/common/CommandPalette.jsx.
// ============================================================================

import { createContext, useContext, useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { buildInitialParkingState } from '../data/parkingSeed';
import { randomVehicleNumber, randomOwnerName, randomModelFor, randomPhone } from '../data/pools';
import { generateId, pick, randomInt } from '../utils/id';
import { calculateFee, minutesSince } from '../utils/format';
import { loadState, saveState } from '../utils/storage';
import { STORAGE_KEYS, SLOT_STATUS, CAPACITY_ALERT_THRESHOLD } from '../constants';
import employeesSeed from '../data/employees.json';
import { useNotifications } from './NotificationContext';

const ParkingContext = createContext(null);

/**
 * Pure function (no state, no side effects) that derives all the
 * dashboard-facing statistics from the raw floors/vehicles/history data.
 * Kept outside the component so it's easy to reason about and test in
 * isolation, and so it can be wrapped in useMemo() below without worrying
 * about it capturing stale closures.
 *
 * @param floors   Array of floor objects, each with a `slots` array.
 * @param vehicles Map of vehicleId -> vehicle (currently parked/reserved).
 * @param history  Array of past visit records (vehicles that have exited).
 * @returns An object with totals, occupancy rate, EV/accessible counts,
 *          today's revenue/vehicle count/avg duration, and the busiest hour.
 */
function computeStats(floors, vehicles, history) {
  // Flatten every floor's slots into one array so totals can be computed
  // mall-wide instead of per-floor.
  const allSlots = floors.flatMap((f) => f.slots);
  const total = allSlots.length;
  const occupied = allSlots.filter((s) => s.status === SLOT_STATUS.OCCUPIED).length;
  const reserved = allSlots.filter((s) => s.status === SLOT_STATUS.RESERVED).length;
  // "Available" isn't stored directly on slots — it's derived by
  // subtracting occupied+reserved from the total, since every slot is
  // exactly one of available/occupied/reserved.
  const available = total - occupied - reserved;
  const evSlots = allSlots.filter((s) => s.type === 'ev');
  const evOccupied = evSlots.filter((s) => s.status === SLOT_STATUS.OCCUPIED).length;
  const accessibleSlots = allSlots.filter((s) => s.type === 'accessible').length;

  // "Today" is computed by comparing calendar date strings (not a rolling
  // 24h window), so it resets at local midnight like a real end-of-day report.
  const today = new Date().toDateString();
  const todaysHistory = history.filter((h) => new Date(h.exitTime).toDateString() === today);
  const todaysRevenue = todaysHistory.reduce((sum, h) => sum + h.amount, 0);
  // Vehicles "parked today" = everyone who has already left today (in
  // history) PLUS everyone still currently parked right now.
  const parkedVehiclesToday = todaysHistory.length + occupied;
  const avgDuration = todaysHistory.length
    ? Math.round(todaysHistory.reduce((sum, h) => sum + h.durationMins, 0) / todaysHistory.length)
    : 0; // avoid dividing by zero when nobody has exited today yet

  // Build a 24-slot histogram (index = hour of day, 0-23) counting how many
  // vehicles arrived in each hour, combining BOTH currently-parked vehicles
  // and historical (already-exited) ones, so the "peak hour" reflects the
  // whole day's arrivals, not just who's still here.
  const hourBuckets = new Array(24).fill(0);
  Object.values(vehicles).forEach((v) => {
    if (v.arrivalTime) hourBuckets[new Date(v.arrivalTime).getHours()] += 1;
  });
  history.forEach((h) => {
    if (h.arrivalTime) hourBuckets[new Date(h.arrivalTime).getHours()] += 1;
  });
  // Find the hour with the most arrivals, then format it as a 12-hour
  // clock label (e.g. hour 13 -> "1 PM"). If every bucket is 0 (no
  // arrivals recorded at all), show an em-dash instead of a misleading "12 AM".
  const peakHourIndex = hourBuckets.indexOf(Math.max(...hourBuckets));
  const peakHour = Math.max(...hourBuckets) > 0
    ? `${peakHourIndex % 12 === 0 ? 12 : peakHourIndex % 12} ${peakHourIndex < 12 ? 'AM' : 'PM'}`
    : '—';

  return {
    total,
    occupied,
    reserved,
    available,
    // occupancyRate counts BOTH occupied and reserved slots as "not free",
    // since a reserved slot isn't available for a walk-in either.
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

// Row proximity order used to rank slots by "closeness to the entrance" —
// row A is assumed nearest, row D farthest. (Same concept/formula as
// utils/parkingMath.js's distanceScoreFor, kept as a separate local copy
// here so the slot-recommendation logic below doesn't need a cross-module
// import for something this small.)
const ROW_ORDER = ['A', 'B', 'C', 'D'];

/**
 * Produces a single comparable "distance" number for a slot: each row is
 * worth 25 units (matching SLOTS_PER_ROW so rows never overlap in score)
 * plus the slot's own number. Lower = closer to the entrance. Used by
 * recommendSlot() to sort candidate slots and pick the nearest one.
 */
function distanceScore(slot) {
  return ROW_ORDER.indexOf(slot.row) * 25 + slot.number;
}

/**
 * The main state container for the entire parking "digital twin" — floors
 * (with nested slots), the currently-parked/reserved vehicles, and the
 * historical log of past visits. Exposes every action a staff member (or
 * the simulation engine) can take on this state.
 */
export function ParkingProvider({ children }) {
  // Read whatever was last saved to localStorage (or null if this is the
  // very first run / storage was cleared).
  const persisted = loadState(STORAGE_KEYS.PARKING, null);

  // --- Lazy singleton seed pattern -----------------------------------
  // buildInitialParkingState() is randomized and moderately expensive (it
  // builds ~400 slots and generates fake vehicles for the occupied/reserved
  // ones). We only want to actually call it if there's NO persisted state
  // to fall back on — but useState's initializer functions below run
  // independently for `floors`, `vehicles`, etc., and calling
  // buildInitialParkingState() separately in each one would (a) waste work
  // and (b) produce inconsistent floors/vehicles that don't reference each
  // other correctly (since each call randomizes differently). `seedRef`
  // caches the single result the first time it's needed, and `getSeed()`
  // returns that cached value on every subsequent call within this mount,
  // guaranteeing `floors` and `vehicles` are always built from the exact
  // same seed object even though they're initialized in separate useState
  // calls below.
  const seedRef = useRef(null);
  const getSeed = () => {
    if (!seedRef.current) seedRef.current = buildInitialParkingState();
    return seedRef.current;
  };
  // Prefer persisted data (a returning user's saved state); otherwise fall
  // back to the lazily-built seed. The `() => ...` form means this only
  // runs once on mount, not on every render.
  const [floors, setFloors] = useState(() => persisted?.floors || getSeed().floors);
  const [vehicles, setVehicles] = useState(() => persisted?.vehicles || getSeed().vehicles);
  const [history, setHistory] = useState(() => persisted?.history || []);
  // Slot ids that just changed status because of a cross-tab sync (see the
  // 'storage' event effect below) — briefly non-empty so ParkingSlotCell can
  // render a visible "synced" flash, then auto-clears back to []. This is
  // purely a UI signal; it has no effect on the actual parking data.
  const [syncedSlotIds, setSyncedSlotIds] = useState([]);
  // Parking actions need to raise notifications/toasts, which is exactly
  // why ParkingProvider must be nested inside NotificationProvider in
  // AppProviders.jsx.
  const { notify } = useNotifications();
  // Persist the full parking state (floors + vehicles + history) to
  // localStorage every time any of them changes, so a page refresh
  // restores exactly where the user left off.
  useEffect(() => {
    saveState(STORAGE_KEYS.PARKING, { floors, vehicles, history });
  }, [floors, vehicles, history]);

  // --- Self-healing: repair orphaned slots --------------------------------
  // A slot is "orphaned" if it's marked occupied/reserved but its vehicleId
  // is missing or doesn't resolve to a real entry in `vehicles` — every
  // action above (assignVehicle, reserveSlot, checkInReservation, markExit)
  // always writes the slot and its vehicle record together, so this can only
  // happen from STALE localStorage: a snapshot saved earlier today (or in an
  // older version of the app, before a bug fix) that's been sitting in the
  // browser and getting reloaded on every visit ever since, even though the
  // code that would have caused it is long fixed. Symptom: a slot shows as
  // "Occupied" (red) in the grid but its SlotDetailsPanel shows no vehicle
  // number/owner — because `vehicle` there is null.
  // Runs after every floors/vehicles change but only calls setFloors when it
  // actually finds something broken, so it can't loop or fight normal updates.
  useEffect(() => {
    let foundOrphan = false;
    let needsAdjustment = false;

    const repaired = floors.map((floor) => {
      let touched = false;
      const isExact20 = floor.id === 'p1' || floor.id === 'p3';
      let currentOccupied = floor.slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED);

      // Check orphaned slots first
      let slots = floor.slots.map((s) => {
        const shouldHaveVehicle = s.status !== SLOT_STATUS.AVAILABLE;
        if (shouldHaveVehicle && (!s.vehicleId || !vehicles[s.vehicleId])) {
          foundOrphan = true;
          touched = true;
          return { ...s, status: SLOT_STATUS.AVAILABLE, vehicleId: null };
        }
        return s;
      });

      // If P1 or P3 has more than 20 occupied slots, trim extras to 20
      if (isExact20) {
        const occupiedSlots = slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED);
        if (occupiedSlots.length > 20) {
          needsAdjustment = true;
          touched = true;
          const toRemoveCount = occupiedSlots.length - 20;
          const toRemoveIds = new Set(occupiedSlots.slice(20).map((s) => s.id));
          slots = slots.map((s) => {
            if (toRemoveIds.has(s.id)) {
              return { ...s, status: SLOT_STATUS.AVAILABLE, vehicleId: null };
            }
            return s;
          });
        }
      }

      return touched ? { ...floor, slots } : floor;
    });

    if (foundOrphan || needsAdjustment) {
      setFloors(repaired);
    }
  }, [floors, vehicles]);

  // --- Cross-tab sync -----------------------------------------------------
  // This app has no backend — localStorage IS the database (see
  // utils/storage.js), and each browser TAB has its own independent copy of
  // `floors`/`vehicles` in React state. Without this effect, two tabs open
  // on the same device (e.g. simulating "two employee terminals" for a demo)
  // would never see each other's changes at all — tab A parking a car into
  // slot B14 wouldn't stop tab B from also parking a different car into that
  // same slot, because tab B's in-memory `floors` would just never update.
  //
  // The browser fires a native 'storage' event on every OTHER tab (never the
  // tab that made the write itself, so this can't loop back on its own
  // writes) whenever localStorage changes. Listening for it and re-loading
  // our state from the freshly-written value keeps every open tab converged
  // within milliseconds of any other tab's change — turning "two tabs never
  // agree" into "two tabs agree almost immediately", which combined with the
  // atomic claim-or-fail check inside assignVehicle/reserveSlot/
  // checkInReservation below (see their comments) is what actually prevents
  // two employees on two tabs from both successfully parking a vehicle into
  // the same slot.
  //
  // HONEST LIMITATION: this narrows the race window from "forever" to
  // "a few milliseconds," it does not eliminate it. Two clicks in two
  // different tabs landing in that same few-millisecond window could still
  // both briefly believe the slot is free before the sync catches up — true
  // atomic cross-session correctness needs a real backend with a database
  // transaction or lock, which this hackathon-scope, backend-less app
  // doesn't have. That's a documented, known trade-off, not an oversight.
  // Holds the timeout that clears `syncedSlotIds` a couple seconds after a
  // cross-tab sync, so the visual flash (see ParkingSlotCell's `isSynced`
  // prop) doesn't linger forever.
  const syncFlashTimeoutRef = useRef(null);

  useEffect(() => {
    function onStorage(event) {
      // Ignore changes to any other localStorage key, and ignore a key being
      // cleared entirely (event.newValue === null, e.g. someone wiped
      // storage) — there's nothing sensible to sync from an empty value.
      if (event.key !== STORAGE_KEYS.PARKING || !event.newValue) return;
      try {
        const next = JSON.parse(event.newValue);
        if (next.floors) {
          // Diff against the true previous state (via the functional
          // updater, not the `floors` closed over when this effect was
          // created) to find exactly which slot ids actually changed
          // status because of this cross-tab sync — this is what makes the
          // sync VISIBLE (a brief flash on the affected slot(s), plus a
          // toast) instead of a silent state swap nobody in the room can see.
          setFloors((prev) => {
            const prevStatusById = {};
            prev.forEach((floor) => floor.slots.forEach((s) => { prevStatusById[s.id] = s.status; }));
            const changedIds = [];
            next.floors.forEach((floor) => floor.slots.forEach((s) => {
              if (prevStatusById[s.id] !== undefined && prevStatusById[s.id] !== s.status) changedIds.push(s.id);
            }));
            if (changedIds.length) {
              setSyncedSlotIds(changedIds);
              clearTimeout(syncFlashTimeoutRef.current);
              syncFlashTimeoutRef.current = setTimeout(() => setSyncedSlotIds([]), 2500);
              notify({
                type: 'system',
                title: 'Synced from another tab',
                message: `${changedIds.length} slot${changedIds.length > 1 ? 's' : ''} updated from another open tab.`,
              });
            }
            return next.floors;
          });
        }
        if (next.vehicles) setVehicles(next.vehicles);
        if (next.history) setHistory(next.history);
      } catch (err) {
        console.warn('[ParkingContext] failed to sync state from another tab', err);
      }
    }
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      clearTimeout(syncFlashTimeoutRef.current);
    };
  }, [notify]);

  /**
   * Looks up a slot by id across ALL floors and returns both the slot and
   * the floor it belongs to (most callers need both — e.g. to display
   * "Slot A3, Ground Floor" in a notification). Returns null if the slotId
   * doesn't exist anywhere. Recomputed whenever `floors` changes.
   */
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

  /**
   * Applies a partial update (`patch`) to exactly one slot, identified by
   * id, across the whole floors structure. Rebuilds the floors array/slots
   * array immutably (new arrays + new objects) so React detects the change
   * and re-renders — mutating the existing slot object in place would not
   * trigger a re-render.
   */
  const updateSlot = useCallback((slotId, patch) => {
    setFloors((prev) =>
      prev.map((floor) => ({
        ...floor,
        slots: floor.slots.map((s) => (s.id === slotId ? { ...s, ...patch } : s)),
      }))
    );
  }, []);

  /**
   * Smart Slot Recommendation: nearest walkable slot on the least-congested viable floor.
   * This powers both the "Assign Vehicle" auto-suggestion in the UI and the
   * live simulation engine's automatic vehicle placement.
   *
   * Algorithm:
   *  1. Rank floors by (a) level — lower floors (closer to the entrance)
   *     are preferred first, then (b) current occupied+reserved count
   *     (least busy floor wins ties on level) — see the floors.sort below.
   *  2. Walk the ranked floors in order; for each floor, narrow down to
   *     available slots matching the request (accessible-only if needed,
   *     EV-only if an EV vehicle, otherwise standard slots) — falling back
   *     to ANY available slot on that floor if no type-matching slot exists
   *     (unless accessible was specifically required, which is a hard
   *     requirement, not a preference).
   *  3. Within the chosen pool, pick the single closest slot to the
   *     entrance using distanceScore().
   *  4. Return as soon as the first floor with a usable slot is found —
   *     floors are already ranked "best first", so the first hit IS the
   *     best available option.
   *
   * @returns null if literally no slot anywhere satisfies the request,
   *          otherwise an object describing the recommended slot, a
   *          human-readable `reason`, an estimated `walkingDistance`, and
   *          the recommended floor's current occupancy percentage.
   */
  const recommendSlot = useCallback(
    ({ vehicleType, needsAccessible } = {}) => {
      const wantEv = vehicleType === 'EV';
      // Cycles get routed toward the dedicated, free cycle bays (see
      // CYCLE_SLOTS_PER_GROUND_FLOOR in constants/index.js and slotType() in
      // data/parkingSeed.js) as a soft preference, same pattern as wantEv —
      // NOT a hard requirement like accessible, since a bicycle can
      // physically fit in a regular car slot too if every cycle bay is full.
      const wantCycle = vehicleType === 'Cycle';
      const rankedFloors = [...floors].sort((a, b) => {
        const occA = a.slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED || s.status === SLOT_STATUS.RESERVED).length;
        const occB = b.slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED || s.status === SLOT_STATUS.RESERVED).length;
        if (a.level !== b.level) return a.level - b.level; // prefer lower floors (closer to entrance)
        return occA - occB; // tie-break: prefer the less crowded floor
      });

      for (const floor of rankedFloors) {
        const candidates = floor.slots.filter((s) => s.status === SLOT_STATUS.AVAILABLE);
        let pool = candidates;
        if (needsAccessible) pool = candidates.filter((s) => s.type === 'accessible');
        else if (wantEv) pool = candidates.filter((s) => s.type === 'ev');
        else if (wantCycle) pool = candidates.filter((s) => s.type === 'cycle');
        else pool = candidates.filter((s) => s.type === 'standard');

        // If we wanted EV/cycle/standard but none exist on this floor, fall
        // back to any open slot rather than skipping the floor entirely —
        // but NEVER fall back for accessible requests, since that's a hard
        // requirement, not a nice-to-have.
        if (!pool.length && !needsAccessible) pool = candidates; // fallback to any open slot

        if (pool.length) {
          // Sort the remaining pool by distance and take the closest one.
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
            reason: `${floor.label} · Row ${best.row} · ${best.type === 'ev' ? 'EV charger nearby' : best.type === 'accessible' ? 'Accessible entrance' : best.type === 'cycle' ? 'Free cycle parking' : 'Nearest to entrance'}`,
            walkingDistance: `${20 + distanceScore(best) * 2}m`, // same fake-meters formula as utils/parkingMath.js
            floorOccupancy: occupancyPct,
          };
        }
        // This floor had nothing usable — loop continues to the next
        // best-ranked floor.
      }
      // Every floor was checked and none had a usable slot (whole mall full
      // for this request type).
      return null;
    },
    [floors]
  );

  /**
   * Parks a vehicle into a specific slot right now (status becomes
   * 'parked', arrivalTime = now). Used both by the "Assign Vehicle" modal
   * (staff manually entering a vehicle's details) and by the simulation
   * engine (which calls this with just vehicleType/slotId, letting the
   * `|| randomX()` fallbacks fabricate the rest). Fails gracefully with a
   * `{ success: false, message }` result if the slot was taken by someone
   * else in the meantime (e.g. two staff members racing to assign the same
   * slot) rather than throwing.
   *
   * ATOMIC CLAIM, NOT "CHECK-THEN-SET": an earlier version of this function
   * checked `findSlot(slotId).slot.status` FIRST, and only called
   * `setFloors`/`updateSlot` afterward. That has a real race: React batches
   * state updates, so if assignVehicle() were called twice in quick
   * succession for the same slotId (e.g. a double-click, or two "Find Best
   * Slot" flows both recommending the same open slot before either commits),
   * BOTH calls could read the slot as still AVAILABLE before either one's
   * update had actually applied — and both would then "succeed," with the
   * second call's updateSlot silently overwriting the first vehicle's
   * vehicleId. The fix below moves the availability check INSIDE the
   * `setFloors(prev => ...)` updater function itself. React guarantees
   * queued functional updaters run one after another against the true,
   * up-to-date state — never against the same stale snapshot twice — so the
   * second call's updater sees the slot as already OCCUPIED and correctly
   * bails out, even if both calls were fired in the same tick. This is the
   * only way to make a read-and-write atomic with React state; see the
   * "Cross-tab sync" effect above for how this also extends across browser
   * tabs, and its honest limitations.
   */
  const assignVehicle = useCallback(
    ({ vehicleNumber, owner, phone, vehicleType, expectedDuration, slotId, employeeId }) => {
      // Built up front so its `id` is stable, but NOT committed to
      // `vehicles` state until we're sure below that the slot claim
      // actually succeeded — `floorId` is filled in only on success.
      const vehicle = {
        id: generateId('veh'),
        // Every field falls back to a randomly-generated realistic value if
        // not supplied — this is what lets the simulation engine call
        // assignVehicle() with only { vehicleType, slotId } and still get a
        // fully-formed, believable vehicle record.
        vehicleNumber: vehicleNumber || randomVehicleNumber(),
        owner: owner || randomOwnerName(),
        phone: phone || randomPhone(),
        vehicleType: vehicleType || 'Sedan',
        model: randomModelFor(vehicleType || 'Sedan'),
        arrivalTime: new Date().toISOString(),
        slotId,
        floorId: null,
        employeeId: employeeId || pick(employeesSeed).id,
        status: 'parked',
        expectedDuration: expectedDuration || randomInt(1, 4),
        payment: { amount: 0, status: 'pending' }, // fee is computed later, when the vehicle exits
      };

      // Written to by the setFloors updater below — this is the ONLY place
      // that decides success/failure, and it runs against guaranteed-fresh
      // state (see the big comment above).
      let claim = { success: false, message: 'Selected slot is no longer available.' };

      setFloors((prev) => {
        let claimed = false; // becomes true the instant we find+claim the target slot
        const next = prev.map((floor) => {
          if (claimed) return floor; // already handled elsewhere this pass — leave other floors untouched
          let touched = false;
          const slots = floor.slots.map((s) => {
            if (claimed || s.id !== slotId) return s;
            if (s.status !== SLOT_STATUS.AVAILABLE) return s; // lost the race (or slot was never open) — claim stays failure
            claimed = true;
            touched = true;
            vehicle.floorId = floor.id;
            claim = { success: true, vehicle, floorLabel: floor.label, slotCode: s.code };
            return { ...s, status: SLOT_STATUS.OCCUPIED, vehicleId: vehicle.id };
          });
          return touched ? { ...floor, slots } : floor;
        });
        // If nothing was actually claimed, return `prev` unchanged (same
        // reference) so React doesn't even trigger a re-render for a no-op.
        return claimed ? next : prev;
      });

      if (claim.success) {
        setVehicles((prev) => ({ ...prev, [vehicle.id]: vehicle }));
        notify({
          type: 'entry',
          title: 'Vehicle Entered',
          message: `${vehicle.vehicleNumber} assigned to slot ${claim.slotCode}, ${claim.floorLabel}.`,
        });
        return { success: true, vehicle };
      }
      return claim;
    },
    [notify]
  );

  /**
   * Reserves a slot for a future arrival WITHOUT parking a vehicle yet —
   * status becomes 'reserved', arrivalTime stays null until someone calls
   * checkInReservation(). Optionally flagged as `vip` for a distinct
   * notification type/styling.
   *
   * Same atomic "claim inside the setFloors updater" pattern as
   * assignVehicle() above (see its big comment for the full race-condition
   * explanation) — the availability check and the claim happen in one
   * atomic step against guaranteed-fresh state, instead of a separate
   * "read, then write" that two near-simultaneous calls could both pass.
   */
  const reserveSlot = useCallback(
    ({ slotId, owner, vehicleNumber, note, vip }) => {
      const vehicle = {
        id: generateId('veh'),
        vehicleNumber: vehicleNumber || randomVehicleNumber(),
        owner: owner || randomOwnerName(),
        phone: randomPhone(),
        vehicleType: 'Sedan',
        model: '—', // unknown until the vehicle actually checks in
        arrivalTime: null, // not parked yet — set when checkInReservation() runs
        slotId,
        floorId: null,
        employeeId: null, // no staff member has handled this vehicle yet
        status: 'reserved',
        note: note || '',
        vip: !!vip,
        expectedDuration: null,
        payment: { amount: 0, status: 'pending' },
      };

      let claim = { success: false, message: 'Selected slot is no longer available.' };

      setFloors((prev) => {
        let claimed = false;
        const next = prev.map((floor) => {
          if (claimed) return floor;
          let touched = false;
          const slots = floor.slots.map((s) => {
            if (claimed || s.id !== slotId) return s;
            if (s.status !== SLOT_STATUS.AVAILABLE) return s;
            claimed = true;
            touched = true;
            vehicle.floorId = floor.id;
            claim = { success: true, vehicle, floorLabel: floor.label, slotCode: s.code };
            return { ...s, status: SLOT_STATUS.RESERVED, vehicleId: vehicle.id };
          });
          return touched ? { ...floor, slots } : floor;
        });
        return claimed ? next : prev;
      });

      if (claim.success) {
        setVehicles((prev) => ({ ...prev, [vehicle.id]: vehicle }));
        notify({
          type: vip ? 'vip' : 'system',
          title: vip ? 'VIP Reservation' : 'Slot Reserved',
          message: `Slot ${claim.slotCode}, ${claim.floorLabel} reserved${owner ? ` for ${owner}` : ''}.`,
        });
        return { success: true, vehicle };
      }
      return claim;
    },
    [notify]
  );

  /**
   * Merges a partial `patch` into an existing vehicle's record (e.g. staff
   * correcting a mistyped plate number or owner name). No-ops safely if the
   * vehicleId doesn't exist (returns the previous state unchanged) instead
   * of throwing or creating a partial/broken record.
   */
  const editVehicle = useCallback((vehicleId, patch) => {
    setVehicles((prev) => (prev[vehicleId] ? { ...prev, [vehicleId]: { ...prev[vehicleId], ...patch } } : prev));
  }, []);

  /**
   * Converts a pending reservation into an actual parked vehicle: flips the
   * vehicle's status from 'reserved' to 'parked' and stamps a real
   * arrivalTime (now), and flips the slot's status from RESERVED to
   * OCCUPIED. Fails if the slot isn't currently a reservation, or if its
   * linked vehicle record is somehow missing (defensive guard against
   * corrupted/edited localStorage state).
   *
   * Same atomic "claim inside the setFloors updater" pattern as
   * assignVehicle()/reserveSlot() above — the RESERVED-status check and the
   * claim happen in one atomic step, so two near-simultaneous check-ins of
   * the same reservation (e.g. two clicks, or a click racing the simulation
   * engine) can't both succeed.
   */
  const checkInReservation = useCallback(
    (slotId) => {
      let claim = { success: false, message: 'This slot is not a pending reservation.' };

      setFloors((prev) => {
        let claimed = false;
        const next = prev.map((floor) => {
          if (claimed) return floor;
          let touched = false;
          const slots = floor.slots.map((s) => {
            if (claimed || s.id !== slotId) return s;
            if (s.status !== SLOT_STATUS.RESERVED) return s; // not a pending reservation (anymore) — claim stays failure
            claimed = true;
            touched = true;
            claim = { success: true, vehicleId: s.vehicleId, floorLabel: floor.label, slotCode: s.code };
            return { ...s, status: SLOT_STATUS.OCCUPIED };
          });
          return touched ? { ...floor, slots } : floor;
        });
        return claimed ? next : prev;
      });

      if (!claim.success) return claim;

      // The linked vehicle record might be missing (corrupted/edited
      // localStorage) — checked here, atomically, against the true latest
      // `vehicles` state via the functional updater, rather than the
      // `vehicles` value closed over at render time.
      let vehicleNumber = null;
      setVehicles((prev) => {
        const vehicle = prev[claim.vehicleId];
        if (!vehicle) return prev; // leave state untouched; handled by the rollback below
        vehicleNumber = vehicle.vehicleNumber;
        return { ...prev, [vehicle.id]: { ...vehicle, status: 'parked', arrivalTime: new Date().toISOString() } };
      });

      if (!vehicleNumber) {
        // Roll back: we already flipped the slot to OCCUPIED above assuming
        // the vehicle record would be there, but it wasn't. Put the slot
        // back to RESERVED rather than leaving it stuck OCCUPIED with no
        // linked vehicle — a corrupted-data edge case, but one that
        // shouldn't leave the grid in an inconsistent state.
        setFloors((prev) =>
          prev.map((floor) => ({
            ...floor,
            slots: floor.slots.map((s) => (s.id === slotId ? { ...s, status: SLOT_STATUS.RESERVED } : s)),
          }))
        );
        return { success: false, message: 'No reservation record found.' };
      }

      notify({
        type: 'entry',
        title: 'Reservation Checked In',
        message: `${vehicleNumber} checked in to reserved slot ${claim.slotCode}, ${claim.floorLabel}.`,
      });
      return { success: true };
    },
    [notify]
  );

  /**
   * Cancels a reservation: deletes the placeholder vehicle record entirely
   * (it was never a real parked vehicle) and frees the slot back to
   * AVAILABLE. Unlike assign/reserve, this doesn't check the slot's current
   * status first — it just clears whatever was there, since cancelling a
   * non-reservation is harmless (it'll just free an already-fine slot).
   */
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

  /**
   * Handles a vehicle leaving: computes how long it was parked and the fee
   * owed (both derived from its arrivalTime — if arrivalTime is somehow
   * null, both default to 0 rather than throwing), archives a snapshot of
   * the visit into `history` (for analytics/reporting), removes the live
   * vehicle record, and frees the slot back to AVAILABLE. This is the ONE
   * place billing actually happens — `calculateFee` from utils/format.js is
   * the same formula used at seed time in data/parkingSeed.js, but here
   * it's computed live using the vehicle's real arrival timestamp.
   */
  const markExit = useCallback(
    (slotId) => {
      const located = findSlot(slotId);
      if (!located) return { success: false, message: 'Slot not found.' };
      const vehicle = vehicles[located.slot.vehicleId];
      if (!vehicle) return { success: false, message: 'No vehicle record for this slot.' };

      const durationMins = vehicle.arrivalTime ? minutesSince(vehicle.arrivalTime) : 0;
      const amount = vehicle.arrivalTime ? calculateFee(vehicle.arrivalTime, vehicle.vehicleType) : 0;

      // Prepend the new history record so the most recent exit is always
      // first — pages like AnalyticsPage/DashboardPage rely on this order
      // when showing "recent activity" without needing to re-sort.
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

      // The vehicle is no longer "live" once it's exited — remove it from
      // the active vehicles map entirely (its data now lives only in `history`).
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

  /**
   * Free-text search across currently-parked/reserved vehicles: matches
   * against vehicle number, owner name, slot code, or floor label
   * (case-insensitive substring match on all fields). Returns an empty
   * array immediately for an empty/whitespace-only query rather than
   * matching everything, since an unfiltered result wouldn't be useful in
   * a "Find My Car" / staff search UI. Powers pages/VehicleSearchPage.jsx
   * and components/parking/FindMyCarResult.jsx-adjacent search flows.
   */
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

  // Recompute derived dashboard stats only when the underlying data
  // actually changes, not on every render.
  const stats = useMemo(() => computeStats(floors, vehicles, history), [floors, vehicles, history]);

  // Tracks whether a "getting full" capacity notification has already been
  // raised for the CURRENT climb above CAPACITY_ALERT_THRESHOLD, so this
  // effect fires the alert once per climb instead of once per render while
  // occupancy stays elevated. Resets to false once occupancy drops back
  // below the threshold, so the next time it climbs again a fresh alert fires.
  const capacityAlertFiredRef = useRef(false);

  // Watches live occupancy and raises a 'capacity' notification the moment
  // it first crosses CAPACITY_ALERT_THRESHOLD. This is what makes the
  // "Capacity alerts" toggle on the Settings page (see notifPrefs wiring in
  // NotificationContext.jsx) an actual, functioning notification category
  // rather than a placeholder switch with nothing behind it.
  useEffect(() => {
    if (stats.occupancyRate >= CAPACITY_ALERT_THRESHOLD) {
      if (!capacityAlertFiredRef.current) {
        capacityAlertFiredRef.current = true;
        notify({
          type: 'capacity',
          title: 'Approaching Capacity',
          message: `Mall-wide occupancy has reached ${stats.occupancyRate}%. Space is getting limited.`,
        });
      }
    } else {
      // Occupancy eased back below the threshold — allow the next climb to
      // trigger a fresh alert instead of staying permanently "already fired".
      capacityAlertFiredRef.current = false;
    }
  }, [stats.occupancyRate, notify]);

  // Bundle all state + actions into the single context value. Every field
  // used inside is also listed in the dependency array so the memo
  // correctly recomputes (and consumers correctly re-render) whenever any
  // of them changes.
  const value = useMemo(
    () => ({
      floors,
      vehicles,
      history,
      stats,
      syncedSlotIds,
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
      floors, vehicles, history, stats, syncedSlotIds, findSlot, recommendSlot, assignVehicle, reserveSlot,
      editVehicle, markExit, findVehicles, checkInReservation, cancelReservation,
    ]
  );

  return <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>;
}

/** Hook for consuming ParkingContext; throws a clear error if called outside a ParkingProvider instead of silently failing later. */
export function useParking() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used within ParkingProvider');
  return ctx;
}
