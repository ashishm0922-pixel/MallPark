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

  useEffect(() => {
    if (open) { setOwner(''); setVehicleNumber(''); setNote(''); setVip(false); }
  }, [open]);

  const located = slotId ? findSlot(slotId) : null;

  function handleSubmit(e) {
    e.preventDefault();
    if (!slotId) return;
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
          <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="e.g. Priya Bhatt" />
        </label>
        <label className="form-field">
          Vehicle Number (optional)
          <input value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="e.g. MH12 CD 5678" />
        </label>
        <label className="form-field">
          Note
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Arriving 5:30 PM for dinner reservation" />
        </label>
        <label className="checkbox-field">
          <input type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} />
          Mark as VIP reservation
        </label>
        <button className="btn btn-primary btn-block" type="submit">
          <FiBookmark size={15} /> Reserve Slot
        </button>
      </form>
    </Modal>
  );
}
