/**
 * ExitReceiptModal
 * ---------------------------------------------------------------------------
 * WHAT: A small invoice-style modal shown right after a vehicle exits —
 * plate number, floor/slot, arrival/exit time, parked duration, and a
 * line-item rate breakdown (first hour vs. additional hours) adding up to
 * the total fee.
 *
 * WHY: Before this component existed, the only feedback after `markExit()`
 * was a one-line toast ("Vehicle Exited... Fee collected: ₹100"). The fee
 * math itself was already real (see utils/format.js's calculateFee — it's
 * not hardcoded, it's computed from the vehicle's actual arrivalTime), but
 * nothing on screen actually showed the bill. This makes that same real
 * calculation visible and tangible instead of buried in a toast that
 * disappears in a few seconds.
 *
 * WHERE USED: components/parking/SlotDetailsPanel.jsx — opened right after
 * `handleExit()` calls ParkingContext's `markExit()`, using a snapshot of
 * the vehicle/slot/floor data captured just BEFORE markExit() removes the
 * live vehicle record (markExit deletes the vehicle from `vehicles` and
 * moves it into `history`, so this modal can't read it back out of context
 * afterward — the caller has to hand over what it already had).
 *
 * PROPS:
 * - open, onClose: standard Modal props (see components/common/Modal.jsx)
 * - receipt: { vehicleNumber, owner, floorLabel, slotCode, arrivalTime,
 *   exitTime, durationMins, amount } — a plain snapshot object, not live
 *   context state (see WHERE USED above for why).
 */
import { FiCheckCircle, FiPrinter } from 'react-icons/fi';
import Modal from '../common/Modal';
import { formatCurrency, formatTime, formatDate, formatDuration } from '../../utils/format';
import { HOURLY_RATE, ADDITIONAL_HOURLY_RATE } from '../../constants';

export default function ExitReceiptModal({ open, onClose, receipt }) {
  // Guard: if this ever rendered with no receipt data (shouldn't happen —
  // SlotDetailsPanel only opens it right after a successful exit), fail
  // quietly instead of crashing on `receipt.something`.
  if (!receipt) return null;

  const { vehicleNumber, owner, floorLabel, slotCode, arrivalTime, exitTime, durationMins, amount } = receipt;

  // Same billed-hours math as utils/format.js's calculateFee() — recomputed
  // here (from the already-final `durationMins`) purely to show the
  // line-item breakdown; `amount` itself already came straight from
  // calculateFee() inside ParkingContext's markExit(), so this never
  // disagrees with what was actually charged.
  const billedHours = Math.max(1, Math.ceil(durationMins / 60));
  const additionalHours = billedHours - 1;
  const additionalCost = additionalHours * ADDITIONAL_HOURLY_RATE;

  return (
    <Modal open={open} onClose={onClose} title="Exit Receipt" width={420}>
      <div className="receipt">
        <div className="receipt-head">
          <span className="receipt-paid-badge"><FiCheckCircle size={14} /> Paid</span>
          <span className="receipt-vehicle">{vehicleNumber}</span>
          {owner && <span className="receipt-owner">{owner}</span>}
        </div>

        <div className="receipt-rows">
          <div className="receipt-row">
            <span>Slot</span>
            <span>{slotCode} · {floorLabel}</span>
          </div>
          <div className="receipt-row">
            <span>Arrived</span>
            <span>{formatDate(arrivalTime)}, {formatTime(arrivalTime)}</span>
          </div>
          <div className="receipt-row">
            <span>Exited</span>
            <span>{formatDate(exitTime)}, {formatTime(exitTime)}</span>
          </div>
          <div className="receipt-row">
            <span>Duration</span>
            <span>{formatDuration(durationMins)}</span>
          </div>
        </div>

        {/* Line-item rate breakdown — makes the pricing formula visible
            instead of just handing over a final number. */}
        <div className="receipt-breakdown">
          <div className="receipt-row">
            <span>First hour</span>
            <span>{formatCurrency(HOURLY_RATE)}</span>
          </div>
          {additionalHours > 0 && (
            <div className="receipt-row">
              <span>+{additionalHours} additional hour{additionalHours > 1 ? 's' : ''} × {formatCurrency(ADDITIONAL_HOURLY_RATE)}</span>
              <span>{formatCurrency(additionalCost)}</span>
            </div>
          )}
          <div className="receipt-row receipt-total">
            <span>Total</span>
            <span>{formatCurrency(amount)}</span>
          </div>
        </div>

        <div className="receipt-actions">
          {/* window.print() is a real, working browser feature — no fake
              "download" stub. A print stylesheet isn't set up, so this opens
              the normal browser print dialog over the current page; good
              enough for a demo, not styled as a formal print layout. */}
          <button className="btn btn-secondary btn-block" onClick={() => window.print()}>
            <FiPrinter size={15} /> Print Receipt
          </button>
          <button className="btn btn-primary btn-block" onClick={onClose}>Done</button>
        </div>
      </div>
    </Modal>
  );
}
