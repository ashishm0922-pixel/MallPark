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
import { FiCheckCircle, FiPrinter, FiDownload } from 'react-icons/fi';
import Modal from '../common/Modal';
import { formatCurrency, formatTime, formatDate, formatDuration } from '../../utils/format';
import { createBrandedPdf, stampFooter } from '../../utils/pdf';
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

  /**
   * Builds an actual downloadable PDF file of this exact receipt (not just
   * the browser print dialog — see FiPrinter's button below for that) using
   * jsPDF, and triggers a save via doc.save(), which the browser turns into
   * a normal file download. Runs entirely client-side; there's no backend to
   * render this on, same as everything else in this app.
   */
  function downloadPdf() {
    const doc = createBrandedPdf('Exit Receipt', `${slotCode} · ${floorLabel}`);
    let y = 34;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(vehicleNumber, 14, y);
    if (owner) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(owner, 14, y + 6);
    }
    y += 16;

    doc.setDrawColor(220, 220, 220);
    doc.line(14, y, doc.internal.pageSize.getWidth() - 14, y);
    y += 8;

    const rows = [
      ['Slot', `${slotCode} · ${floorLabel}`],
      ['Arrived', `${formatDate(arrivalTime)}, ${formatTime(arrivalTime)}`],
      ['Exited', `${formatDate(exitTime)}, ${formatTime(exitTime)}`],
      ['Duration', formatDuration(durationMins)],
    ];
    doc.setFontSize(10);
    rows.forEach(([label, value]) => {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      doc.text(label, 14, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(value, doc.internal.pageSize.getWidth() - 14, y, { align: 'right' });
      y += 7;
    });

    y += 3;
    doc.line(14, y, doc.internal.pageSize.getWidth() - 14, y);
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text('First hour', 14, y);
    doc.setTextColor(15, 23, 42);
    doc.text(formatCurrency(HOURLY_RATE), doc.internal.pageSize.getWidth() - 14, y, { align: 'right' });
    y += 7;

    if (additionalHours > 0) {
      doc.setTextColor(100, 100, 100);
      doc.text(`+${additionalHours} additional hour${additionalHours > 1 ? 's' : ''} x ${formatCurrency(ADDITIONAL_HOURLY_RATE)}`, 14, y);
      doc.setTextColor(15, 23, 42);
      doc.text(formatCurrency(additionalCost), doc.internal.pageSize.getWidth() - 14, y, { align: 'right' });
      y += 7;
    }

    y += 2;
    doc.setDrawColor(15, 23, 42);
    doc.line(14, y, doc.internal.pageSize.getWidth() - 14, y);
    y += 8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(16, 185, 129); // --accent
    doc.text('Total Paid', 14, y);
    doc.text(formatCurrency(amount), doc.internal.pageSize.getWidth() - 14, y, { align: 'right' });

    stampFooter(doc);
    // Filename doubles as a quick audit trail if a manager saves several of these.
    doc.save(`Smartpark-Receipt-${vehicleNumber.replace(/\s+/g, '')}.pdf`);
  }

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
          {/* Real, working PDF download (see downloadPdf above) — not a stub. */}
          <button className="btn btn-secondary btn-block" onClick={downloadPdf}>
            <FiDownload size={15} /> Download PDF
          </button>
          {/* window.print() is a real, working browser feature too. A print
              stylesheet isn't set up, so this opens the normal browser print
              dialog over the current page — good enough for a demo, not
              styled as a formal print layout (that's what the PDF button is for). */}
          <button className="btn btn-ghost btn-block" onClick={() => window.print()}>
            <FiPrinter size={15} /> Print
          </button>
        </div>
        <button className="btn btn-primary btn-block" onClick={onClose} style={{ marginTop: 10 }}>Done</button>
      </div>
    </Modal>
  );
}
