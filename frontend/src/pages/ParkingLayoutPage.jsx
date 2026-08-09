/**
 * ParkingLayoutPage — rendered at "/app/parking" (see App.jsx). No extra role guard beyond the outer
 * `allowedRoles={['employee', 'manager']}` on "/app", so both employees and managers can view it.
 * This is the app's headline "digital twin" feature.
 *
 * Purpose: an interactive, floor-by-floor visual map of every parking slot. Staff can switch floors,
 * click any slot to see its details, assign a walk-in vehicle to a slot, reserve a slot in advance,
 * or edit/check-out an already-parked vehicle — all via modals opened from this page. It also supports
 * being deep-linked from VehicleSearchPage (`/app/parking?floor=p2&slot=p2-B14`) to jump straight to
 * and briefly highlight a specific slot.
 *
 * Key dependencies:
 *   - useParking() from ParkingContext.jsx — `floors` is the live floor/slot layout; the actual
 *     mutations (assign/reserve/edit/exit) happen inside the child modal components, which each call
 *     into ParkingContext themselves (assignVehicle, reserveSlot, editVehicle, markExit, etc.).
 *   - react-router-dom's useSearchParams — reads/clears the `?floor=&slot=` deep-link params.
 *   - Child components: FloorTabs (floor switcher), ParkingLegend (color-key), ParkingGrid (the
 *     actual visual grid of slots), SlotDetailsPanel (side panel for the selected slot), and three
 *     modals: AssignVehicleModal, ReserveSlotModal, EditVehicleModal.
 */
import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import FloorTabs from '../components/parking/FloorTabs';
import ParkingLegend from '../components/parking/ParkingLegend';
import ParkingGrid from '../components/parking/ParkingGrid';
import SlotDetailsPanel from '../components/parking/SlotDetailsPanel';
import AssignVehicleModal from '../components/parking/AssignVehicleModal';
import ReserveSlotModal from '../components/parking/ReserveSlotModal';
import EditVehicleModal from '../components/parking/EditVehicleModal';

export default function ParkingLayoutPage() {
  // floors: the live array of floor objects (each with its own `slots` array), from ParkingContext.
  // syncedSlotIds: slot ids that just changed because another browser tab wrote to localStorage —
  // passed straight through to ParkingGrid so the affected cell(s) briefly flash (see parking.css's
  // .synced rule and ParkingSlotCell's isSynced prop). This is the visible, demoable proof of the
  // cross-tab sync fix described in ParkingContext.jsx.
  // vehicles: live vehicleId -> vehicle map, threaded down to ParkingGrid/ParkingSlotCell so each
  // occupied slot can render an icon for the ACTUAL vehicle type parked there (car/bike/cycle),
  // colored consistently per type — see ParkingSlotCell.jsx's VEHICLE_ICON/VEHICLE_ICON_COLOR maps.
  const { floors, vehicles, syncedSlotIds } = useParking();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeFloorId, setActiveFloorId] = useState(floors[0].id); // which floor tab is currently shown
  const [selectedSlotId, setSelectedSlotId] = useState(null); // slot shown in the SlotDetailsPanel, if any
  const [highlightedSlotId, setHighlightedSlotId] = useState(null); // slot to visually flash (deep-link target)

  // Each modal tracks its own open/closed state plus whatever context it needs (a preset slot to
  // assign into, which slot to reserve, or which vehicle record to edit).
  const [assignModal, setAssignModal] = useState({ open: false, presetSlotId: null });
  const [reserveModal, setReserveModal] = useState({ open: false, slotId: null });
  const [editModal, setEditModal] = useState({ open: false, vehicle: null });

  // Resolve the full floor object for whichever floor tab is active; falls back to the first floor
  // if activeFloorId somehow doesn't match anything (e.g. stale id from an old deep link).
  const activeFloor = useMemo(
    () => floors.find((f) => f.id === activeFloorId) || floors[0],
    [floors, activeFloorId]
  );

  // Support deep-linking from vehicle search: /app/parking?floor=p2&slot=p2-B14
  // Switches to the requested floor, selects + highlights the requested slot, and auto-clears the
  // highlight (but not the selection) after 3 seconds so it doesn't flash forever.
  useEffect(() => {
    const floorParam = searchParams.get('floor');
    const slotParam = searchParams.get('slot');
    if (floorParam) setActiveFloorId(floorParam);
    if (slotParam) {
      setHighlightedSlotId(slotParam);
      setSelectedSlotId(slotParam);
      const timeout = setTimeout(() => setHighlightedSlotId(null), 3000);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [searchParams]);

  // Clicking a slot in the grid opens/updates the details panel for that slot.
  function handleSelectSlot(slot) {
    setSelectedSlotId(slot.id);
  }

  // Closing the details panel: clear the selection, and if the panel was opened via a `?slot=` deep
  // link, also strip the query params so navigating away/back doesn't immediately reopen it.
  function handleClosePanel() {
    setSelectedSlotId(null);
    if (searchParams.get('slot')) setSearchParams({});
  }

  // Quick counts for the active floor only (not mall-wide), shown in the summary strip above the grid.
  const occupiedCount = activeFloor.slots.filter((s) => s.status === 'occupied').length;
  const availableCount = activeFloor.slots.filter((s) => s.status === 'available').length;
  const reservedCount = activeFloor.slots.filter((s) => s.status === 'reserved').length;

  return (
    <div className="parking-page">
      <div className="twin-page-header">
        <span className="twin-eyebrow"><span className="twin-live-dot" aria-hidden="true" /> Live Digital Twin</span>
        <h2>Parking layout</h2>
        <p>Every slot across all floors, updated in real time — click a slot for details, or assign/reserve directly from the grid.</p>
      </div>
      <div className="parking-toolbar">
        <FloorTabs floors={floors} activeFloorId={activeFloorId} onChange={setActiveFloorId} />
        <div className="parking-toolbar-actions">
          <button className="btn btn-primary" onClick={() => setAssignModal({ open: true, presetSlotId: null })}>
            <FiPlus size={16} /> Assign Vehicle
          </button>
        </div>
      </div>

      <div className="parking-floor-summary">
        <span><strong>{availableCount}</strong> available</span>
        <span><strong>{occupiedCount}</strong> occupied</span>
        <span><strong>{reservedCount}</strong> reserved</span>
        <ParkingLegend />
      </div>

      <div className="parking-canvas surface-card">
        <ParkingGrid
          floor={activeFloor}
          vehicles={vehicles}
          selectedSlotId={selectedSlotId}
          highlightedSlotId={highlightedSlotId}
          syncedSlotIds={syncedSlotIds}
          onSelectSlot={handleSelectSlot}
        />
      </div>

      {/* Side panel showing details for whichever slot is selected; null slotId means it renders closed/empty.
          Its callbacks let it request opening the assign/reserve/edit modals with the right context. */}
      <SlotDetailsPanel
        slotId={selectedSlotId}
        onClose={handleClosePanel}
        onOpenAssign={(slotId) => setAssignModal({ open: true, presetSlotId: slotId })}
        onOpenReserve={(slotId) => setReserveModal({ open: true, slotId })}
        onOpenEdit={(vehicle) => setEditModal({ open: true, vehicle })}
      />

      {/* On successful assignment, select the newly-assigned slot so the details panel updates to show it */}
      <AssignVehicleModal
        open={assignModal.open}
        presetSlotId={assignModal.presetSlotId}
        onClose={() => setAssignModal({ open: false, presetSlotId: null })}
        onAssigned={(vehicle) => setSelectedSlotId(vehicle.slotId)}
      />

      {/* Falls back to the currently-selected slot if the modal was opened without an explicit slotId */}
      <ReserveSlotModal
        open={reserveModal.open}
        slotId={reserveModal.slotId || selectedSlotId}
        onClose={() => setReserveModal({ open: false, slotId: null })}
      />

      <EditVehicleModal
        open={editModal.open}
        vehicle={editModal.vehicle}
        onClose={() => setEditModal({ open: false, vehicle: null })}
      />
    </div>
  );
}
