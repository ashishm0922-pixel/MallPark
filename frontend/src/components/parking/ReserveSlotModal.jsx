/**
 * ReserveSlotModal
 * ---------------------------------------------------------------------------
 * A modal form for holding an available slot for a guest/owner who hasn't
 * arrived yet (e.g. VIP reservations, dinner bookings). Unlike
 * AssignVehicleModal, this does not require full vehicle details up front —
 * it creates a placeholder vehicle record with status "reserved" via
 * ParkingContext's `reserveSlot()`, which flips the slot to "reserved".
 * The reservation is later converted to a real parked vehicle via
 * `checkInReservation()` (see SlotDetailsPanel) when the guest arrives.
 *
 * Used by: src/pages/ParkingLayoutPage.jsx — opened from SlotDetailsPanel's
 * "Reserve Slot" action when an available slot is selected.
 */
import { useState, useEffect } from 'react';
import { FiBookmark } from 'react-icons/fi';
import Modal from '../common/Modal';
import { useParking } from '../../context/ParkingContext';

export default function ReserveSlotModal({ open, onClose, slotId, onReserved }) {
  const { reserveSlot, findSlot } = useParking();
  const [owner, setOwner] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [note, setNote] = useState('');
  const [vip, setVip] = useState(false);

  // Reset the form fields every time the modal opens so a previous
  // reservation's data doesn't carry over to the next one.
  useEffect(() => {
    if (open) { setOwner(''); setVehicleNumber(''); setNote(''); setVip(false); }
  }, [open]);

  // Look up the slot/floor being reserved, mainly to show its code in the title.
  const located = slotId ? findSlot(slotId) : null;

  // Create the reservation in ParkingContext, then notify the parent and close.
  function handleSubmit(e) {
    e.preventDefault();
    if (!slotId) return; // safety guard: no slot targeted
    const result = reserveSlot({ slotId, owner, vehicleNumber, note, vip });
    if (result.success) {
      onReserved?.(result.vehicle);
      onClose();
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`Reserve Slot ${located?.slot.code || ''}`} width={440}>
      <form className="assign-form" onSubmit={handleSubmit}>
        <label className="form-field">
          Guest / Owner Name
          <input className="form-control" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="e.g. Priya Bhatt" />
        </label>
        <label className="form-field">
          Vehicle Number (optional)
          <input className="form-control" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="e.g. MH12 CD 5678" />
        </label>
        <label className="form-field">
          Note
          <input className="form-control" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Arriving 5:30 PM for dinner reservation" />
        </label>
        {/* VIP flag changes the notification type/title shown when the
            reservation is created (see reserveSlot in ParkingContext) */}
        <label className="checkbox-field form-check">
          <input className="form-check-input" type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} />
          Mark as VIP reservation
        </label>
        <button className="btn btn-primary btn-block" type="submit">
          <FiBookmark size={15} /> Reserve Slot
        </button>
      </form>
    </Modal>
  );
}
