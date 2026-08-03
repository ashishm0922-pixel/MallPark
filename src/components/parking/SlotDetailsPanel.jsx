import { useState } from 'react';
import {
  FiTruck, FiUser, FiClock, FiDollarSign, FiUserCheck, FiLayers, FiHash, FiLogOut, FiEdit2, FiCheckCircle, FiXCircle,
} from 'react-icons/fi';
import SidePanel from '../common/SidePanel';
import StatusBadge from '../common/StatusBadge';
import { useParking } from '../../context/ParkingContext';
import employeesSeed from '../../data/employees.json';
import { formatTime, formatDuration, minutesSince, calculateFee, formatCurrency } from '../../utils/format';

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="info-row">
      <span className="info-row-icon"><Icon size={15} /></span>
      <span className="info-row-label">{label}</span>
      <span className="info-row-value">{value}</span>
    </div>
  );
}

export default function SlotDetailsPanel({ slotId, floorId, onClose, onOpenAssign, onOpenReserve, onOpenEdit }) {
  const { findSlot, vehicles, markExit, checkInReservation, cancelReservation } = useParking();
  const [confirmExit, setConfirmExit] = useState(false);
  const located = slotId ? findSlot(slotId) : null;

  if (!located) return <SidePanel open={false} onClose={onClose} title="" />;

  const { slot, floor } = located;
  const vehicle = slot.vehicleId ? vehicles[slot.vehicleId] : null;
  const employee = vehicle?.employeeId ? employeesSeed.find((e) => e.id === vehicle.employeeId) : null;

  const isAvailable = slot.status === 'available';
  const isReserved = slot.status === 'reserved';
  const isOccupied = slot.status === 'occupied';

  function handleExit() {
    markExit(slot.id);
    setConfirmExit(false);
    onClose();
  }

  return (
    <SidePanel open={!!slotId} onClose={onClose} title={`Slot ${slot.code} · ${floor.label}`}>
      <div className="slot-panel">
        <div className="slot-panel-status">
          <StatusBadge status={slot.status} />
          {slot.type !== 'standard' && <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>{slot.type}</span>}
        </div>

        <div className="info-list">
          <InfoRow icon={FiLayers} label="Floor" value={floor.label} />
          <InfoRow icon={FiHash} label="Slot" value={slot.code} />

          {vehicle && (
            <>
              <InfoRow icon={FiTruck} label="Vehicle Number" value={vehicle.vehicleNumber} />
              <InfoRow icon={FiUser} label="Owner" value={vehicle.owner} />
              <InfoRow icon={FiTruck} label="Vehicle Type" value={`${vehicle.vehicleType}${vehicle.model && vehicle.model !== '—' ? ` · ${vehicle.model}` : ''}`} />
              {isOccupied && (
                <>
                  <InfoRow icon={FiClock} label="Arrival Time" value={formatTime(vehicle.arrivalTime)} />
                  <InfoRow icon={FiClock} label="Duration" value={formatDuration(minutesSince(vehicle.arrivalTime))} />
                  <InfoRow icon={FiDollarSign} label="Running Fee" value={formatCurrency(calculateFee(vehicle.arrivalTime))} />
                </>
              )}
              {isReserved && vehicle.note && <InfoRow icon={FiUser} label="Note" value={vehicle.note} />}
              {employee && <InfoRow icon={FiUserCheck} label="Employee" value={employee.name} />}
            </>
          )}
        </div>

        <div className="slot-panel-actions">
          {isAvailable && (
            <>
              <button className="btn btn-primary btn-block" onClick={() => onOpenAssign(slot.id)}>Assign Vehicle</button>
              <button className="btn btn-secondary btn-block" onClick={() => onOpenReserve(slot.id)}>Reserve Slot</button>
            </>
          )}

          {isOccupied && (
            <>
              <button className="btn btn-secondary btn-block" onClick={() => onOpenEdit(vehicle)}>
                <FiEdit2 size={15} /> Edit Details
              </button>
              {!confirmExit ? (
                <button className="btn btn-danger btn-block" onClick={() => setConfirmExit(true)}>
                  <FiLogOut size={15} /> Mark Exit
                </button>
              ) : (
                <div className="confirm-row">
                  <button className="btn btn-danger btn-block" onClick={handleExit}>Confirm Exit &amp; Bill</button>
                  <button className="btn btn-ghost btn-block" onClick={() => setConfirmExit(false)}>Cancel</button>
                </div>
              )}
            </>
          )}

          {isReserved && (
            <>
              <button className="btn btn-primary btn-block" onClick={() => checkInReservation(slot.id)}>
                <FiCheckCircle size={15} /> Check In Now
              </button>
              <button className="btn btn-ghost btn-block" onClick={() => cancelReservation(slot.id)}>
                <FiXCircle size={15} /> Cancel Reservation
              </button>
            </>
          )}
        </div>
      </div>
    </SidePanel>
  );
}
