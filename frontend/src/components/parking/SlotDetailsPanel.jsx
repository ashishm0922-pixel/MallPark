/**
 * SlotDetailsPanel
 * ---------------------------------------------------------------------------
 * A slide-out side panel showing full details for whichever parking slot the
 * user just clicked in ParkingGrid, plus the relevant actions for that
 * slot's current status:
 *   - available -> "Assign Vehicle" / "Reserve Slot" (opens the respective modals)
 *   - occupied  -> "Edit Details", "Mark Exit" (with an inline confirm step
 *                  that bills the vehicle via ParkingContext's markExit())
 *   - reserved  -> "Check In Now" (checkInReservation) / "Cancel Reservation"
 *                  (cancelReservation)
 * It reads live vehicle/employee data from ParkingContext + the employees
 * seed data so it can show who dropped the vehicle off, running fee, etc.
 *
 * Used by: src/pages/ParkingLayoutPage.jsx — opened whenever a slot is
 * selected in the grid; the page also passes down handlers that open
 * AssignVehicleModal, ReserveSlotModal, and EditVehicleModal from here.
 */
import { useState } from 'react';
import {
  FiTruck, FiUser, FiClock, FiDollarSign, FiUserCheck, FiLayers, FiHash, FiLogOut, FiEdit2, FiCheckCircle, FiXCircle,
} from 'react-icons/fi';
import SidePanel from '../common/SidePanel';
import StatusBadge from '../common/StatusBadge';
import ExitReceiptModal from './ExitReceiptModal';
import { useParking } from '../../context/ParkingContext';
import employeesSeed from '../../data/employees.json';
import { formatTime, formatDuration, minutesSince, calculateFee, formatCurrency } from '../../utils/format';

// Small presentational helper: one labeled row with an icon, used repeatedly
// below to lay out slot/vehicle/employee fields consistently.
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
  // Tracks whether the "Mark Exit" button has been clicked once already,
  // so we can show an inline "Confirm Exit & Bill / Cancel" step instead of
  // exiting immediately (prevents accidental billing).
  const [confirmExit, setConfirmExit] = useState(false);
  // Snapshot of the just-exited vehicle's data, captured right before
  // markExit() removes it from live state (see handleExit below) — powers
  // ExitReceiptModal. null means no receipt is currently showing.
  const [receipt, setReceipt] = useState(null);
  const located = slotId ? findSlot(slotId) : null;

  // No slot selected (or it no longer exists) -> render a closed panel
  // rather than nothing, so SidePanel can still handle its own exit
  // animation. IMPORTANT: this early return happens BEFORE `located` is
  // used below, but ExitReceiptModal is rendered unconditionally further
  // down (outside this early-return branch) because closing this panel via
  // handleExit() below sets slotId to null in the parent — if the receipt
  // modal were gated on `located` too, it would vanish the instant the
  // panel closes, before the user ever saw it.
  if (!located) {
    return (
      <>
        <SidePanel open={false} onClose={onClose} title="" />
        <ExitReceiptModal open={!!receipt} onClose={() => setReceipt(null)} receipt={receipt} />
      </>
    );
  }

  const { slot, floor } = located;
  // A slot only has vehicle data if something is parked/reserved on it.
  const vehicle = slot.vehicleId ? vehicles[slot.vehicleId] : null;
  // Look up which employee checked this vehicle in (for occupied slots), from
  // the static employees seed data (not context state).
  const employee = vehicle?.employeeId ? employeesSeed.find((e) => e.id === vehicle.employeeId) : null;

  // Precompute status flags once so the JSX below can branch on named
  // booleans instead of repeating slot.status === '...' everywhere.
  const isAvailable = slot.status === 'available';
  const isReserved = slot.status === 'reserved';
  const isOccupied = slot.status === 'occupied';

  // Confirmed exit: bills the vehicle (via markExit, which computes duration
  // + fee and moves the vehicle into history), resets the confirm step, and
  // closes the panel since the slot is no longer selected/occupied.
  function handleExit() {
    const result = markExit(slot.id);
    if (result.success) {
      // Build the receipt snapshot from data we already had in this render
      // (slot/floor/vehicle) plus the numbers markExit() just computed
      // (amount, durationMins) — captured now because markExit() deletes
      // the live vehicle record, so it won't be readable from context
      // anymore by the time ExitReceiptModal actually renders.
      setReceipt({
        vehicleNumber: vehicle.vehicleNumber,
        owner: vehicle.owner,
        floorLabel: floor.label,
        slotCode: slot.code,
        arrivalTime: vehicle.arrivalTime,
        exitTime: new Date().toISOString(),
        durationMins: result.durationMins,
        amount: result.amount,
      });
    }
    setConfirmExit(false);
    onClose();
  }

  return (
    <SidePanel open={!!slotId} onClose={onClose} title={`Slot ${slot.code} · ${floor.label}`}>
      <div className="slot-panel">
        <div className="slot-panel-status">
          <StatusBadge status={slot.status} />
          {/* Only show a type badge for non-standard slots (accessible/ev) */}
          {slot.type !== 'standard' && <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>{slot.type}</span>}
        </div>

        <div className="info-list">
          <InfoRow icon={FiLayers} label="Floor" value={floor.label} />
          <InfoRow icon={FiHash} label="Slot" value={slot.code} />

          {/* All vehicle-related rows only make sense once a vehicle record exists
              (i.e. the slot is occupied or reserved, not available) */}
          {vehicle && (
            <>
              <InfoRow icon={FiTruck} label="Vehicle Number" value={vehicle.vehicleNumber} />
              <InfoRow icon={FiUser} label="Owner" value={vehicle.owner} />
              {/* Append the model only if one is known (reservations default model to '—') */}
              <InfoRow icon={FiTruck} label="Vehicle Type" value={`${vehicle.vehicleType}${vehicle.model && vehicle.model !== '—' ? ` · ${vehicle.model}` : ''}`} />
              {isOccupied && (
                <>
                  {/* Live-computed fields: duration and fee are derived from
                      arrivalTime every render, so the fee ticks up over time */}
                  <InfoRow icon={FiClock} label="Arrival Time" value={formatTime(vehicle.arrivalTime)} />
                  <InfoRow icon={FiClock} label="Duration" value={formatDuration(minutesSince(vehicle.arrivalTime))} />
                  <InfoRow icon={FiDollarSign} label="Running Fee" value={formatCurrency(calculateFee(vehicle.arrivalTime, vehicle.vehicleType))} />
                </>
              )}
              {/* Reservation note (e.g. "Arriving 5:30 PM") only shown for reserved slots that have one */}
              {isReserved && vehicle.note && <InfoRow icon={FiUser} label="Note" value={vehicle.note} />}
              {employee && <InfoRow icon={FiUserCheck} label="Employee" value={employee.name} />}
            </>
          )}
        </div>

        {/* Action buttons are entirely status-driven — exactly one of the
            three blocks below renders, matching the slot's current state machine step */}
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
              {/* Two-step exit: first click arms the confirm row instead of
                  exiting immediately, to avoid accidentally billing/removing a vehicle */}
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
              {/* Converts the reservation into a live parked vehicle (sets
                  arrivalTime, flips slot to occupied) */}
              <button className="btn btn-primary btn-block" onClick={() => checkInReservation(slot.id)}>
                <FiCheckCircle size={15} /> Check In Now
              </button>
              {/* Drops the reservation entirely and frees the slot back to available */}
              <button className="btn btn-ghost btn-block" onClick={() => cancelReservation(slot.id)}>
                <FiXCircle size={15} /> Cancel Reservation
              </button>
            </>
          )}
        </div>
      </div>
      <ExitReceiptModal open={!!receipt} onClose={() => setReceipt(null)} receipt={receipt} />
    </SidePanel>
  );
}
