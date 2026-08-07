// ============================================================================
// context/SimulationContext.jsx
// ----------------------------------------------------------------------------
// Drives the "live mall" illusion: on a recurring timer, it randomly parks
// or removes vehicles so the dashboard/parking grid appears to be updating
// in real time, without any real backend or real users. Also implements
// "Presentation Mode" — a faster-ticking variant meant for demoing the app
// to an audience. This is the FIFTH provider in AppProviders.jsx's nesting
// — it must be INSIDE ParkingProvider (it calls `useParking()` to read
// current floors/vehicles and to call assignVehicle/markExit/recommendSlot)
// and INSIDE NotificationProvider (it calls `useNotifications()` to
// announce presentation mode start/stop).
//
// WHERE IT'S USED: app/AppProviders.jsx wraps the app in
// <SimulationProvider>. `useSimulation()` is called by
// components/common/CommandPalette.jsx and PresentationBanner.jsx (toggling
// presentation mode), pages/DashboardPage.jsx and components/layout/Topbar.jsx
// (presentation mode controls/indicator), app/AppProviders.jsx itself is
// just the provider — actual consumers are the components above.
// ============================================================================

import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useParking } from './ParkingContext';
import { useNotifications } from './NotificationContext';
import { SLOT_STATUS, MAX_OCCUPANCY_RATIO } from '../constants';
import { pick, randomInt } from '../utils/id';

const SimulationContext = createContext(null);

// Vehicle types the simulator randomly chooses from when "parking" a new
// fake vehicle (mirrors constants/index.js's VEHICLE_TYPES — kept as a
// local copy here rather than importing it, purely incidental duplication).
const VEHICLE_TYPES_FOR_SIM = ['Sedan', 'SUV', 'Hatchback', 'Bike', 'Luxury', 'EV'];

/**
 * Provides the ambient/presentation live-simulation engine and its
 * controls (`ambientEnabled`, `presentationMode`, `tickCount`, and the
 * toggle functions) to the whole app.
 */
export function SimulationProvider({ children }) {
  const { floors, vehicles, assignVehicle, markExit, recommendSlot } = useParking();
  const { notify } = useNotifications();

  // Whether the slow "ambient" background simulation is active at all
  // (default true — the mall should always feel alive unless explicitly
  // paused, e.g. from Settings).
  const [ambientEnabled, setAmbientEnabled] = useState(true);
  // Whether the faster "Presentation Mode" is active (for demos).
  const [presentationMode, setPresentationMode] = useState(false);
  // Increments every time the simulation actually changes something
  // (a vehicle parked or exited) — lets consumers detect "something just
  // happened" without inspecting floors/vehicles deeply.
  const [tickCount, setTickCount] = useState(0);

  // --- Why a ref mirrors floors/vehicles instead of using them directly ---
  // performRandomAction() (below) is scheduled via setTimeout, and the
  // *scheduling* effect only re-runs when ambientEnabled/presentationMode
  // change (not on every floors/vehicles update — see the scheduling effect
  // further down). If performRandomAction() closed over `floors`/`vehicles`
  // directly, it would keep using a STALE snapshot from whenever it was
  // created. Mirroring the latest values into a ref on every render lets
  // performRandomAction() always read `stateRef.current` for fresh data
  // without needing to be re-created (and without needing the scheduling
  // effect to restart) every single time parking state changes.
  const stateRef = useRef({ floors, vehicles });
  useEffect(() => {
    stateRef.current = { floors, vehicles };
  }, [floors, vehicles]);

  // Holds the current pending setTimeout handle so it can be cancelled on
  // unmount or when the schedule needs to restart.
  const timeoutRef = useRef(null);

  /**
   * Executes one simulated "tick": either makes an existing vehicle exit,
   * or parks a new random vehicle — never both in the same tick. Called on
   * a recurring timer (see the scheduling effect below), not on a fixed
   * interval, to produce a naturally irregular, human-feeling cadence.
   *
   * Occupancy is capped: the mall should always look "busy but never full"
   * for the demo, so once occupancy is at/above MAX_OCCUPANCY_RATIO (70%,
   * from constants/index.js) this function will ONLY free up slots
   * (vehicles exiting), never add more — preventing the grid from ever
   * visually reading as 100% full.
   */
  const performRandomAction = useCallback(() => {
    // Always read the LATEST floors from the ref (not the `floors` closed
    // over from when this callback was created) — see the big comment on
    // stateRef above for why.
    const { floors: curFloors } = stateRef.current;
    const allSlots = curFloors.flatMap((f) => f.slots);
    const total = allSlots.length;
    const occupiedSlots = allSlots.filter((s) => s.status === SLOT_STATUS.OCCUPIED);
    const availableSlots = allSlots.filter((s) => s.status === SLOT_STATUS.AVAILABLE);
    const occupancyRatio = total ? occupiedSlots.length / total : 0;

    // Hard ceiling: the mall should always read "busy but never full" — occupied never
    // crosses MAX_OCCUPANCY_RATIO (70%). Once at/above the cap we only ever free up slots.
    const atCap = occupancyRatio >= MAX_OCCUPANCY_RATIO;
    // Decide whether this tick should be an EXIT (never an entry) rather
    // than a coin flip every time: if there's nothing parked, can't exit.
    // If we're at the occupancy cap, ALWAYS exit (forces occupancy back
    // down, since we won't allow a new entry below). Otherwise, roll dice
    // weighted by how full the mall already is — a busier mall (>55%) is
    // more likely (60%) to produce an exit than a quieter one (35%), which
    // keeps occupancy oscillating in a believable range rather than only
    // ever climbing toward the cap.
    const shouldExit =
      occupiedSlots.length > 0 && (atCap || (occupancyRatio > 0.55 ? Math.random() < 0.6 : Math.random() < 0.35));

    if (shouldExit) {
      // Pick any currently-occupied slot at random and have its vehicle leave.
      const slot = pick(occupiedSlots);
      markExit(slot.id);
      setTickCount((c) => c + 1);
      return; // one action per tick — don't also try to park a new vehicle
    }

    // Only attempt to park a new vehicle if we're not already at the
    // mall-wide cap AND there's actually a free slot somewhere.
    if (!atCap && availableSlots.length) {
      const vehicleType = pick(VEHICLE_TYPES_FOR_SIM);
      const rec = recommendSlot({ vehicleType });
      if (rec) {
        const recFloor = curFloors.find((f) => f.id === rec.floorId);
        const recFloorOccupied = recFloor?.slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED).length ?? 0;
        const recFloorRatio = recFloor ? recFloorOccupied / recFloor.slots.length : 0;
        // Also guard the specific floor being assigned into, not just the mall-wide average.
        // recommendSlot() already prefers less-crowded floors, but a floor
        // could still individually be near/at cap even while the mall-wide
        // average isn't — this second check prevents THAT floor's grid from
        // visually filling up even if others still have room.
        if (recFloorRatio < MAX_OCCUPANCY_RATIO) {
          assignVehicle({ vehicleType, expectedDuration: randomInt(1, 5), slotId: rec.slotId });
          setTickCount((c) => c + 1);
        }
      }
    }
  }, [assignVehicle, markExit, recommendSlot]);

  // --- Why recursive setTimeout instead of setInterval -------------------
  // setInterval fires at a perfectly fixed cadence, which reads as robotic
  // ("tick... tick... tick...") — real mall activity doesn't happen on a
  // metronome. Scheduling the NEXT timeout only after the current one has
  // finished (recursive setTimeout) lets each delay be independently
  // randomized (`randomInt(...)` below), producing a more organic, human
  // feeling rhythm. It also naturally avoids setInterval's classic pitfall
  // of overlapping/stacking callbacks if one execution takes longer than
  // the interval — each cycle only schedules the next one once it's done.
  useEffect(() => {
    function schedule() {
      // Presentation mode ticks much faster (1.8-3.2s) than ambient mode
      // (9-18s) so a live demo audience actually sees activity happen
      // within a few seconds instead of waiting a long time between changes.
      const baseDelay = presentationMode ? randomInt(1800, 3200) : randomInt(9000, 18000);
      timeoutRef.current = setTimeout(() => {
        // Only actually perform an action if some form of simulation is
        // turned on; otherwise this cycle is a no-op but scheduling
        // continues so re-enabling ambient mode doesn't need a new effect run.
        if (ambientEnabled || presentationMode) {
          performRandomAction();
        }
        schedule(); // recurse: schedule the next tick after this one completes
      }, baseDelay);
    }
    schedule();
    // Cleanup: cancel any pending timeout if ambientEnabled/presentationMode
    // change (effect re-runs) or the provider unmounts, so we never leak a
    // timer that fires after this render's closures are stale.
    return () => clearTimeout(timeoutRef.current);
  }, [ambientEnabled, presentationMode, performRandomAction]);

  /** Turns on Presentation Mode and posts a silent (toast-free) notification announcing it, so it shows in the notification list without interrupting the presenter with a popup. */
  const startPresentation = useCallback(() => {
    setPresentationMode(true);
    notify(
      { type: 'system', title: 'Presentation Mode Started', message: 'Smartpark is now simulating live mall activity.' },
      { silent: true }
    );
  }, [notify]);

  /** Turns off Presentation Mode (reverting to the normal slower ambient cadence) and posts a matching silent notification. */
  const stopPresentation = useCallback(() => {
    setPresentationMode(false);
    notify({ type: 'system', title: 'Presentation Mode Ended', message: 'Back to normal ambient simulation.' }, { silent: true });
  }, [notify]);

  /**
   * Flips presentationMode on/off, delegating to startPresentation/
   * stopPresentation for the associated notification side-effect in each
   * direction. Uses the functional setState form so it doesn't need
   * `presentationMode` in its own dependency array (avoids stale closures
   * if called rapidly).
   */
  const togglePresentation = useCallback(() => {
    setPresentationMode((p) => {
      const next = !p;
      if (next) startPresentation();
      else stopPresentation();
      return next;
    });
  }, [startPresentation, stopPresentation]);

  const value = useMemo(
    () => ({
      ambientEnabled,
      setAmbientEnabled,
      presentationMode,
      togglePresentation,
      startPresentation,
      stopPresentation,
      tickCount,
    }),
    [ambientEnabled, presentationMode, togglePresentation, startPresentation, stopPresentation, tickCount]
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

/** Hook for consuming SimulationContext; throws if called outside a SimulationProvider. */
export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider');
  return ctx;
}
