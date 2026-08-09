/**
 * EditVehicleModal
 * ---------------------------------------------------------------------------
 * A simple modal form for correcting an already-parked vehicle's details
 * (plate number, owner name, phone, vehicle type) without changing its slot
 * or status. Saves via ParkingContext's `editVehicle()`, which merges the
 * form fields into the existing vehicle record.
 *
 * Used by: src/pages/ParkingLayoutPage.jsx — opened from SlotDetailsPanel's
 * "Edit Details" button when a slot is occupied.
 */
import { useState, useEffect } from 'react';
import { FiSave } from 'react-icons/fi';
import Modal from '../common/Modal';
import { useParking } from '../../context/ParkingContext';
import { VEHICLE_TYPES } from '../../constants';

export default function EditVehicleModal({ open, onClose, vehicle }) {
  const { editVehicle } = useParking();
  // Local copy of the editable fields; kept separate from context state until submit.
  const [form, setForm] = useState({ vehicleNumber: '', owner: '', vehicleType: 'Sedan', phone: '' });

  // Whenever a different vehicle is passed in (modal opened for a new target),
  // repopulate the form with that vehicle's current values.
  useEffect(() => {
    if (vehicle) {
      setForm({ vehicleNumber: vehicle.vehicleNumber, owner: vehicle.owner, vehicleType: vehicle.vehicleType, phone: vehicle.phone });
    }
  }, [vehicle]);

  // Persist the edited fields back into ParkingContext and close the modal.
  function handleSubmit(e) {
    e.preventDefault();
    if (!vehicle) return; // safety guard: nothing to save without a target vehicle
    editVehicle(vehicle.id, form);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit Vehicle Details" width={440}>
      <form className="assign-form" onSubmit={handleSubmit}>
        <label className="form-field">
          Vehicle Number
          <input className="form-control" value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} required />
        </label>
        <label className="form-field">
          Owner
          <input className="form-control" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} required />
        </label>
        <label className="form-field">
          Phone
          <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        <label className="form-field">
          Vehicle Type
          <select className="form-select" value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}>
            {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <button className="btn btn-primary btn-block" type="submit">
          <FiSave size={15} /> Save Changes
        </button>
      </form>
    </Modal>
  );
}
