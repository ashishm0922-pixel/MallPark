import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useParking } from './ParkingContext';
import { useNotifications } from './NotificationContext';
import { SLOT_STATUS, MAX_OCCUPANCY_RATIO } from '../constants';
import { pick, randomInt } from '../utils/id';

const SimulationContext = createContext(null);

const VEHICLE_TYPES_FOR_SIM = ['Sedan', 'SUV', 'Hatchback', 'Bike', 'Luxury', 'EV'];

export function SimulationProvider({ children }) {
  const { floors, vehicles, assignVehicle, markExit, recommendSlot } = useParking();
  const { notify } = useNotifications();

  const [ambientEnabled, setAmbientEnabled] = useState(true);
  const [presentationMode, setPresentationMode] = useState(false);
  const [tickCount, setTickCount] = useState(0);

  const stateRef = useRef({ floors, vehicles });
  useEffect(() => {
    stateRef.current = { floors, vehicles };
  }, [floors, vehicles]);

  const timeoutRef = useRef(null);

  const performRandomAction = useCallback(() => {
    const { floors: curFloors } = stateRef.current;
    const allSlots = curFloors.flatMap((f) => f.slots);
    const total = allSlots.length;
    const occupiedSlots = allSlots.filter((s) => s.status === SLOT_STATUS.OCCUPIED);
    const availableSlots = allSlots.filter((s) => s.status === SLOT_STATUS.AVAILABLE);
    const occupancyRatio = total ? occupiedSlots.length / total : 0;

    // Hard ceiling: the mall should always read "busy but never full" — occupied never
    // crosses MAX_OCCUPANCY_RATIO (70%). Once at/above the cap we only ever free up slots.
    const atCap = occupancyRatio >= MAX_OCCUPANCY_RATIO;
    const shouldExit =
      occupiedSlots.length > 0 && (atCap || (occupancyRatio > 0.55 ? Math.random() < 0.6 : Math.random() < 0.35));

    if (shouldExit) {
      const slot = pick(occupiedSlots);
      markExit(slot.id);
      setTickCount((c) => c + 1);
      return;
    }

    if (!atCap && availableSlots.length) {
      const vehicleType = pick(VEHICLE_TYPES_FOR_SIM);
      const rec = recommendSlot({ vehicleType });
      if (rec) {
        const recFloor = curFloors.find((f) => f.id === rec.floorId);
        const recFloorOccupied = recFloor?.slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED).length ?? 0;
        const recFloorRatio = recFloor ? recFloorOccupied / recFloor.slots.length : 0;
        // Also guard the specific floor being assigned into, not just the mall-wide average.
        if (recFloorRatio < MAX_OCCUPANCY_RATIO) {
          assignVehicle({ vehicleType, expectedDuration: randomInt(1, 5), slotId: rec.slotId });
          setTickCount((c) => c + 1);
        }
      }
    }
  }, [assignVehicle, markExit, recommendSlot]);

  useEffect(() => {
    function schedule() {
      const baseDelay = presentationMode ? randomInt(1800, 3200) : randomInt(9000, 18000);
      timeoutRef.current = setTimeout(() => {
        if (ambientEnabled || presentationMode) {
          performRandomAction();
        }
        schedule();
      }, baseDelay);
    }
    schedule();
    return () => clearTimeout(timeoutRef.current);
  }, [ambientEnabled, presentationMode, performRandomAction]);

  const startPresentation = useCallback(() => {
    setPresentationMode(true);
    notify(
      { type: 'system', title: 'Presentation Mode Started', message: 'SmartPark AI is now simulating live mall activity.' },
      { silent: true }
    );
  }, [notify]);

  const stopPresentation = useCallback(() => {
    setPresentationMode(false);
    notify({ type: 'system', title: 'Presentation Mode Ended', message: 'Back to normal ambient simulation.' }, { silent: true });
  }, [notify]);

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

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used within SimulationProvider');
  return ctx;
}
