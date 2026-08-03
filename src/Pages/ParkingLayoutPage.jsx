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
  const { floors } = useParking();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeFloorId, setActiveFloorId] = useState(floors[0].id);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [highlightedSlotId, setHighlightedSlotId] = useState(null);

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
      const timeout = setTimeout(() => setHighlightedSlotId(null), 3000);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [searchParams]);

  function handleSelectSlot(slot) {
    setSelectedSlotId(slot.id);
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
          selectedSlotId={selectedSlotId}
          highlightedSlotId={highlightedSlotId}
          onSelectSlot={handleSelectSlot}
        />
      </div>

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
