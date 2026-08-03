import { useState } from 'react';
import { FiClock, FiDollarSign } from 'react-icons/fi';
import GlassCard from '../../components/common/GlassCard';
import { HOURLY_RATE, ADDITIONAL_HOURLY_RATE } from '../../constants';
import { formatCurrency } from '../../utils/format';

export default function ChargesPage() {
  const [hours, setHours] = useState(2);
  const fee = hours <= 1 ? HOURLY_RATE : HOURLY_RATE + (hours - 1) * ADDITIONAL_HOURLY_RATE;

  return (
    <div className="customer-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Parking Charges</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Simple, transparent hourly pricing</h2>
        <p style={{ fontSize: '0.9rem' }}>The same rate applies across every floor and slot type — no surge pricing.</p>
      </div>

      <div className="charges-grid">
        <GlassCard className="charges-rate-card">
          <FiClock size={22} color="var(--primary)" />
          <strong>{formatCurrency(HOURLY_RATE)}</strong>
          <span>First hour</span>
        </GlassCard>
        <GlassCard className="charges-rate-card" delay={0.06}>
          <FiClock size={22} color="var(--accent)" />
          <strong>{formatCurrency(ADDITIONAL_HOURLY_RATE)}</strong>
          <span>Every additional hour</span>
        </GlassCard>
      </div>

      <GlassCard hover={false} className="charges-calculator">
        <div className="card-header"><h3><FiDollarSign size={16} /> Estimate your fee</h3></div>
        <label className="form-field">
          Parking duration: {hours} hour{hours > 1 ? 's' : ''}
          <input
            type="range"
            min={1}
            max={12}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
          />
        </label>
        <div className="charges-result">
          <span>Estimated total</span>
          <strong>{formatCurrency(fee)}</strong>
        </div>
      </GlassCard>
    </div>
  );
}
