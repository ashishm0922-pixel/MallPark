import { useState, useEffect } from 'react';
import { FiCpu, FiMapPin, FiCheck } from 'react-icons/fi';
import Modal from '../common/Modal';
import { useParking } from '../../context/ParkingContext';
import { VEHICLE_TYPES } from '../../constants';

export default function AssignVehicleModal({ open, onClose, presetSlotId, onAssigned }) {
  const { recommendSlot, assignVehicle, findSlot } = useParking();
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Sedan');
  const [owner, setOwner] = useState('');
  const [duration, setDuration] = useState(2);
  const [recommendation, setRecommendation] = useState(null);
  const [step, setStep] = useState(presetSlotId ? 'form' : 'form');

  useEffect(() => {
    if (open) {
      setVehicleNumber('');
      setOwner('');
      setVehicleType('Sedan');
      setDuration(2);
      setRecommendation(null);
    }
  }, [open]);

  const presetSlot = presetSlotId ? findSlot(presetSlotId) : null;

  function handleFindSlot(e) {
    e.preventDefault();
    const rec = recommendSlot({ vehicleType });
    setRecommendation(rec);
  }

  function handleConfirm() {
    const slotId = presetSlotId || recommendation?.slotId;
    if (!slotId) return;
    const result = assignVehicle({ vehicleNumber, owner, vehicleType, expectedDuration: Number(duration), slotId });
    if (result.success) {
      onAssigned?.(result.vehicle);
      onClose();
    }
  }

  const canFind = !presetSlotId;

  return (
    <Modal open={open} onClose={onClose} title={presetSlot ? `Assign to Slot ${presetSlot.slot.code}` : 'Assign Vehicle'} width={480}>
      <form
        className="assign-form"
        onSubmit={canFind && !recommendation ? handleFindSlot : (e) => { e.preventDefault(); handleConfirm(); }}
      >
        <label className="form-field">
          Vehicle Number
          <input value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="e.g. MH12 AB 1234 (leave blank to auto-generate)" />
        </label>
        <label className="form-field">
          Customer Name
          <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="e.g. Aarav Sharma (optional)" />
        </label>
        <div className="form-row">
          <label className="form-field">
            Vehicle Type
            <select value={vehicleType} onChange={(e) => { setVehicleType(e.target.value); setRecommendation(null); }}>
              {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="form-field">
            Expected Duration (hrs)
            <input type="number" min={1} max={12} value={duration} onChange={(e) => setDuration(e.target.value)} />
          </label>
        </div>

        {canFind && recommendation && (
          <div className="recommendation-card">
            <div className="recommendation-head">
              <FiCpu size={16} />
              <strong>Smart Slot Recommendation</strong>
            </div>
            <div className="recommendation-slot">
              <span className="recommendation-code">{recommendation.code}</span>
              <div>
                <strong>{recommendation.floorLabel}</strong>
                <p>{recommendation.reason}</p>
              </div>
            </div>
            <div className="recommendation-meta">
              <span><FiMapPin size={12} /> {recommendation.walkingDistance} walk</span>
              <span>{recommendation.floorOccupancy}% floor occupancy</span>
            </div>
          </div>
        )}

        {canFind && recommendation === null && (
          <p className="form-hint">We'll recommend the nearest, best-fit slot based on live floor occupancy.</p>
        )}

        <div className="modal-footer-actions">
          {canFind && !recommendation && (
            <button className="btn btn-primary btn-block" type="submit">
              <FiCpu size={16} /> Find Best Slot
            </button>
          )}
          {canFind && recommendation && (
            <>
              <button className="btn btn-secondary" type="button" onClick={() => setRecommendation(null)}>Re-run</button>
              <button className="btn btn-primary btn-block" type="button" onClick={handleConfirm}>
                <FiCheck size={16} /> Confirm Assign
              </button>
            </>
          )}
          {!canFind && (
            <button className="btn btn-primary btn-block" type="submit">
              <FiCheck size={16} /> Assign to {presetSlot?.slot.code}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
