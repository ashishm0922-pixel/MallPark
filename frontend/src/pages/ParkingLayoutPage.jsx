/**
 * ParkingLayoutPage — rendered at "/app/parking" (see App.jsx). No extra role guard beyond the outer
 * `allowedRoles={['employee', 'manager']}` on "/app", so both employees and managers can view it.
 * This is the app's headline 3D Digital Twin feature.
 *
 * Purpose: an interactive, realistic 3D mall parking garage experience with 3D models, smooth camera
 * controls, visual modes (Realistic/Blueprint/Night), floor switching, and 3D car animations.
 * Staff can switch floors, click any 3D slot for details, assign a walk-in vehicle, reserve a slot,
 * or check-out an already-parked vehicle — all via connected modals. Supports being deep-linked
 * (`/app/parking?floor=p2&slot=p2-B14`) to fly the 3D camera straight to that slot.
 */
import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiPlus, FiBox, FiGrid } from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import FloorTabs from '../components/parking/FloorTabs';
import ParkingLegend from '../components/parking/ParkingLegend';
import ParkingGrid from '../components/parking/ParkingGrid';
import ParkingGarageCanvas from '../components/parking3d/ParkingGarageCanvas';
import SlotDetailsPanel from '../components/parking/SlotDetailsPanel';
import AssignVehicleModal from '../components/parking/AssignVehicleModal';
import ReserveSlotModal from '../components/parking/ReserveSlotModal';
import EditVehicleModal from '../components/parking/EditVehicleModal';

export default function ParkingLayoutPage() {
  const { floors, vehicles, syncedSlotIds } = useParking();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeFloorId, setActiveFloorId] = useState(floors[0].id);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [highlightedSlotId, setHighlightedSlotId] = useState(null);
  const [viewMode2D, setViewMode2D] = useState(false); // false = 3D Digital Twin (default), true = 2D Grid

  const [assignModal, setAssignModal] = useState({ open: false, presetSlotId: null });
  const [reserveModal, setReserveModal] = useState({ open: false, slotId: null });
  const [editModal, setEditModal] = useState({ open: false, vehicle: null });

  const activeFloor = useMemo(
    () => floors.find((f) => f.id === activeFloorId) || floors[0],
    [floors, activeFloorId]
  );

  // Support deep-linking from vehicle search: /app/parking?floor=p2&slot=p2-B14
  useEffect(() => {
    const floorParam = searchParams.get('floor');
    const slotParam = searchParams.get('slot');
    if (floorParam) setActiveFloorId(floorParam);
    if (slotParam) {
      setHighlightedSlotId(slotParam);
      setSelectedSlotId(slotParam);
      const timeout = setTimeout(() => setHighlightedSlotId(null), 3500);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [searchParams]);

  function handleSelectSlot(slot) {
    setSelectedSlotId(slot.id || slot.code);
  }

  function handleClosePanel() {
    setSelectedSlotId(null);
    if (searchParams.get('slot')) setSearchParams({});
  }

  const occupiedCount = activeFloor.slots.filter((s) => s.status === 'occupied').length;
  const availableCount = activeFloor.slots.filter((s) => s.status === 'available').length;
  const reservedCount = activeFloor.slots.filter((s) => s.status === 'reserved').length;

  return (
    <div className="parking-page">
      <div className="twin-page-header">
        <span className="twin-eyebrow">
          <span className="twin-live-dot" aria-hidden="true" /> Live 3D Digital Twin
        </span>
        <h2>Realistic 3D Mall Parking Garage</h2>
        <p>
          Interactive 3D environment across all floors — orbit, zoom, click slots for details, assign/reserve directly, or inspect vehicle digital twins in real time.
        </p>
      </div>

      <div className="parking-toolbar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <FloorTabs floors={floors} activeFloorId={activeFloorId} onChange={setActiveFloorId} />

        <div className="parking-toolbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* 3D vs 2D Toggle Switch */}
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--surface-2, rgba(255,255,255,0.06))',
              borderRadius: '12px',
              padding: '3px',
              border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
            }}
          >
            <button
              onClick={() => setViewMode2D(false)}
              className={`btn btn-sm ${!viewMode2D ? 'btn-primary' : 'btn-ghost'}`}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '9px' }}
            >
              <FiBox size={15} /> 3D Digital Twin
            </button>
            <button
              onClick={() => setViewMode2D(true)}
              className={`btn btn-sm ${viewMode2D ? 'btn-primary' : 'btn-ghost'}`}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '9px' }}
            >
              <FiGrid size={15} /> 2D Grid
            </button>
          </div>

          <button className="btn btn-primary" onClick={() => setAssignModal({ open: true, presetSlotId: null })}>
            <FiPlus size={16} /> Assign Vehicle
          </button>
        </div>
      </div>

      {viewMode2D ? (
        <>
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
        </>
      ) : (
        /* 3D Interactive Canvas View */
        <ParkingGarageCanvas
          floors={floors}
          activeFloorId={activeFloorId}
          onChangeFloor={setActiveFloorId}
          vehicles={vehicles}
          selectedSlotId={selectedSlotId}
          highlightedSlotId={highlightedSlotId}
          onSelectSlot={handleSelectSlot}
        />
      )}

      {/* Side panel showing details for whichever slot is selected */}
      <SlotDetailsPanel
        slotId={selectedSlotId}
        onClose={handleClosePanel}
        onOpenAssign={(slotId) => setAssignModal({ open: true, presetSlotId: slotId })}
        onOpenReserve={(slotId) => setReserveModal({ open: true, slotId })}
        onOpenEdit={(vehicle) => setEditModal({ open: true, vehicle })}
      />

      <AssignVehicleModal
        open={assignModal.open}
        presetSlotId={assignModal.presetSlotId}
        onClose={() => setAssignModal({ open: false, presetSlotId: null })}
        onAssigned={(vehicle) => setSelectedSlotId(vehicle.slotId)}
      />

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
