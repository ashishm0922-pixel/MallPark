import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useParking } from './ParkingContext';
import { useNotifications } from './NotificationContext';
import { SLOT_STATUS } from '../constants';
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
    const { floors: curFloors, vehicles: curVehicles } = stateRef.current;
    const occupiedSlots = curFloors.flatMap((f) => f.slots.filter((s) => s.status === SLOT_STATUS.OCCUPIED));
    const availableSlots = curFloors.flatMap((f) => f.slots.filter((s) => s.status === SLOT_STATUS.AVAILABLE));

    // Favor exits slightly when very full, entries when emptier, to breathe naturally
    const occupancyRatio = occupiedSlots.length / Math.max(1, occupiedSlots.length + availableSlots.length);
    const shouldExit = occupiedSlots.length > 0 && (occupancyRatio > 0.8 ? Math.random() < 0.65 : Math.random() < 0.4);

    if (shouldExit && occupiedSlots.length) {
      const slot = pick(occupiedSlots);
      markExit(slot.id);
      setTickCount((c) => c + 1);
      return;
    }

    if (availableSlots.length) {
      const vehicleType = pick(VEHICLE_TYPES_FOR_SIM);
      const rec = recommendSlot({ vehicleType });
      if (rec) {
        assignVehicle({ vehicleType, expectedDuration: randomInt(1, 5), slotId: rec.slotId });
        setTickCount((c) => c + 1);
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
