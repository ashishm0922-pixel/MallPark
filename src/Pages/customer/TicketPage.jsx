import { useState } from 'react';
import { FiSearch, FiTag } from 'react-icons/fi';
import { useParking } from '../../context/ParkingContext';
import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';
import { formatTime, formatDate, minutesSince, calculateFee, formatCurrency, formatDuration } from '../../utils/format';

export default function TicketPage() {
  const { findVehicles, findSlot } = useParking();
  const [query, setQuery] = useState('');

  const results = query.trim() ? findVehicles(query) : [];
  const vehicle = results[0];
  const located = vehicle ? findSlot(vehicle.slotId) : null;

  return (
    <div className="customer-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 560 }}>
        <span className="eyebrow">Digital Ticket</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Your parking ticket</h2>
        <p style={{ fontSize: '0.9rem' }}>Look up your vehicle to view a digital copy of your parking ticket.</p>
      </div>

      <form className="search-input-wrap" onSubmit={(e) => e.preventDefault()} style={{ maxWidth: 460, marginBottom: 'var(--space-6)' }}>
        <FiSearch size={18} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. MH12 AB 1234" />
      </form>

      {query.trim() && !vehicle && <p className="popover-empty">No active ticket found for that vehicle number.</p>}

      {vehicle && located && (
        <GlassCard hover={false} className="ticket-card" style={{ maxWidth: 420 }}>
          <div className="ticket-header">
            <div className="sidebar-brand-mark"><FiTag size={16} /></div>
            <div>
              <strong>SmartPark AI</strong>
              <span>Digital Parking Ticket</span>
            </div>
          </div>
          <div className="ticket-divider" />
          <div className="info-list">
            <div className="info-row"><span className="info-row-label">Vehicle</span><span className="info-row-value">{vehicle.vehicleNumber}</span></div>
            <div className="info-row"><span className="info-row-label">Floor / Slot</span><span className="info-row-value">{located.floor.label} · {located.slot.code}</span></div>
            <div className="info-row"><span className="info-row-label">Entry Time</span><span className="info-row-value">{formatTime(vehicle.arrivalTime)}, {formatDate(vehicle.arrivalTime)}</span></div>
            {vehicle.status === 'parked' && (
              <>
                <div className="info-row"><span className="info-row-label">Duration so far</span><span className="info-row-value">{formatDuration(minutesSince(vehicle.arrivalTime))}</span></div>
                <div className="info-row"><span className="info-row-label">Running Fee</span><span className="info-row-value">{formatCurrency(calculateFee(vehicle.arrivalTime))}</span></div>
              </>
            )}
            <div className="info-row"><span className="info-row-label">Status</span><span className="info-row-value"><StatusBadge status={located.slot.status} /></span></div>
          </div>
          <div className="ticket-qr" aria-hidden="true">
            {Array.from({ length: 64 }).map((_, i) => (
              <span key={i} style={{ opacity: (i * 7 + vehicle.vehicleNumber.length) % 3 === 0 ? 1 : 0.12 }} />
            ))}
          </div>
          <p className="ticket-footnote">Show this ticket at the exit gate for a faster checkout.</p>
        </GlassCard>
      )}
    </div>
  );
}
