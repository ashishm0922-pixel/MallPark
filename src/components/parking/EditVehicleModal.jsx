import { useState, useEffect } from 'react';
import { FiSave } from 'react-icons/fi';
import Modal from '../common/Modal';
import { useParking } from '../../context/ParkingContext';
import { VEHICLE_TYPES } from '../../constants';

export default function EditVehicleModal({ open, onClose, vehicle }) {
  const { editVehicle } = useParking();
  const [form, setForm] = useState({ vehicleNumber: '', owner: '', vehicleType: 'Sedan', phone: '' });

  useEffect(() => {
    if (vehicle) {
      setForm({ vehicleNumber: vehicle.vehicleNumber, owner: vehicle.owner, vehicleType: vehicle.vehicleType, phone: vehicle.phone });
    }
  }, [vehicle]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!vehicle) return;
    editVehicle(vehicle.id, form);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit Vehicle Details" width={440}>
      <form className="assign-form" onSubmit={handleSubmit}>
        <label className="form-field">
          Vehicle Number
          <input value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} required />
        </label>
        <label className="form-field">
          Owner
          <input value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} required />
        </label>
        <label className="form-field">
          Phone
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        <label className="form-field">
          Vehicle Type
          <select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}>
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
