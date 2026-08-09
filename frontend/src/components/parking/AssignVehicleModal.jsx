/**
 * AssignVehicleModal
 * ---------------------------------------------------------------------------
 * A modal form for parking a new vehicle. It supports two flows:
 *   1. "Smart Assign" (no presetSlotId) — the employee fills in vehicle info,
 *      clicks "Find Best Slot", and this component calls the ParkingContext's
 *      `recommendSlot()` AI-style helper to pick the nearest/best-fit open
 *      slot on the least-congested floor. The employee can re-run or confirm.
 *   2. "Assign to a specific slot" (presetSlotId provided) — used when the
 *      employee has already clicked an empty slot on the grid and just needs
 *      to fill in vehicle details; no recommendation step is shown.
 * On confirm, it calls ParkingContext's `assignVehicle()` which creates the
 * vehicle record and flips the slot to "occupied".
 *
 * Used by: src/pages/ParkingLayoutPage.jsx — rendered alongside the parking
 * grid and opened either from the toolbar ("Assign Vehicle" button, no
 * presetSlotId) or from SlotDetailsPanel's "Assign Vehicle" action for an
 * available slot (with presetSlotId set).
 */
import { useState, useEffect } from 'react';
import { FiCpu, FiMapPin, FiCheck } from 'react-icons/fi';
import Modal from '../common/Modal';
import { useParking } from '../../context/ParkingContext';
import { VEHICLE_TYPES } from '../../constants';

export default function AssignVehicleModal({ open, onClose, presetSlotId, onAssigned }) {
  // Pull the slot-recommendation engine, the "commit vehicle to slot" action,
  // and a lookup helper from the shared parking state.
  const { recommendSlot, assignVehicle, findSlot } = useParking();
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Sedan');
  const [owner, setOwner] = useState('');
  const [duration, setDuration] = useState(2);
  // Holds the result of recommendSlot() once the employee requests one;
  // null means "not yet searched" for the smart-assign flow.
  const [recommendation, setRecommendation] = useState(null);

  // Every time the modal is (re)opened, wipe the form back to defaults so
  // stale values from a previous assignment don't linger.
  useEffect(() => {
    if (open) {
      setVehicleNumber('');
      setOwner('');
      setVehicleType('Sedan');
      setDuration(2);
      setRecommendation(null);
    }
  }, [open]);

  // If we were opened for a specific slot, look up its full slot+floor data
  // so we can show its code in the title/confirm button.
  const presetSlot = presetSlotId ? findSlot(presetSlotId) : null;

  // Step 1 of the "smart assign" flow: ask ParkingContext to recommend the
  // best open slot for this vehicle type, then store it so the recommendation
  // card can render.
  function handleFindSlot(e) {
    e.preventDefault();
    const rec = recommendSlot({ vehicleType });
    setRecommendation(rec);
  }

  // Final step: commit the vehicle to whichever slot is in play — either the
  // slot the employee pre-selected on the grid, or the AI-recommended one.
  function handleConfirm() {
    const slotId = presetSlotId || recommendation?.slotId;
    if (!slotId) return; // safety guard: nothing to assign to
    const result = assignVehicle({ vehicleNumber, owner, vehicleType, expectedDuration: Number(duration), slotId });
    if (result.success) {
      onAssigned?.(result.vehicle); // let the parent (page) react, e.g. show a toast
      onClose();
    }
  }

  // Only show the "Find Best Slot" recommendation UI when we don't already
  // have a specific slot to assign to.
  const canFind = !presetSlotId;

  return (
    <Modal open={open} onClose={onClose} title={presetSlot ? `Assign to Slot ${presetSlot.slot.code}` : 'Assign Vehicle'} width={480}>
      <form
        className="assign-form"
        /* The submit handler changes based on where we are in the flow:
           - if we can search and haven't got a recommendation yet, Enter/submit triggers the search
           - otherwise (preset slot, or recommendation already found) submit commits the assignment */
        onSubmit={canFind && !recommendation ? handleFindSlot : (e) => { e.preventDefault(); handleConfirm(); }}
      >
        <label className="form-field">
          Vehicle Number
          <input className="form-control" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} placeholder="e.g. MH12 AB 1234 (leave blank to auto-generate)" />
        </label>
        <label className="form-field">
          Customer Name
          <input className="form-control" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="e.g. Aarav Sharma (optional)" />
        </label>
        <div className="form-row">
          <label className="form-field">
            Vehicle Type
            {/* Changing vehicle type invalidates any prior recommendation, since
                the best slot (e.g. EV charger vs standard) depends on type */}
            <select className="form-select" value={vehicleType} onChange={(e) => { setVehicleType(e.target.value); setRecommendation(null); }}>
              {VEHICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="form-field">
            Expected Duration (hrs)
            <input className="form-control" type="number" min={1} max={12} value={duration} onChange={(e) => setDuration(e.target.value)} />
          </label>
        </div>

        {/* Only shown after a successful search: displays the AI-recommended
            slot's code, floor, reasoning, walking distance and floor occupancy */}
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

        {/* Pre-search hint, only relevant to the smart-assign flow */}
        {canFind && recommendation === null && (
          <p className="form-hint">We'll recommend the nearest, best-fit slot based on live floor occupancy.</p>
        )}

        <div className="modal-footer-actions">
          {/* Three mutually exclusive footer states depending on flow/progress: */}
          {/* 1. Smart-assign, no recommendation yet -> show "Find Best Slot" search button */}
          {canFind && !recommendation && (
            <button className="btn btn-primary btn-block" type="submit">
              <FiCpu size={16} /> Find Best Slot
            </button>
          )}
          {/* 2. Smart-assign, recommendation found -> allow re-running the search or confirming */}
          {canFind && recommendation && (
            <>
              <button className="btn btn-secondary" type="button" onClick={() => setRecommendation(null)}>Re-run</button>
              <button className="btn btn-primary btn-block" type="button" onClick={handleConfirm}>
                <FiCheck size={16} /> Confirm Assign
              </button>
            </>
          )}
          {/* 3. Preset slot flow -> single submit button assigns directly to that slot */}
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
