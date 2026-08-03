import { FiCheckCircle, FiZap, FiBookmark } from 'react-icons/fi';
import { useParking } from '../../context/ParkingContext';
import GlassCard from '../../components/common/GlassCard';
import AnimatedNumber from '../../components/common/AnimatedNumber';

export default function AvailabilityPage() {
  const { floors, stats } = useParking();

  return (
    <div className="customer-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Live Availability</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Parking availability right now</h2>
        <p style={{ fontSize: '0.9rem' }}>Updated in real time as vehicles arrive and leave.</p>
      </div>

      <div className="live-stats-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <GlassCard className="live-stat-card">
          <span className="live-stat-icon" style={{ color: 'var(--accent)', background: 'rgba(16,185,129,.14)' }}><FiCheckCircle size={20} /></span>
          <div><strong><AnimatedNumber value={stats.available} /></strong><span>Slots available</span></div>
        </GlassCard>
        <GlassCard className="live-stat-card" delay={0.06}>
          <span className="live-stat-icon" style={{ color: 'var(--purple)', background: 'rgba(168,85,247,.14)' }}><FiZap size={20} /></span>
          <div><strong><AnimatedNumber value={stats.evAvailable} /></strong><span>EV bays free</span></div>
        </GlassCard>
        <GlassCard className="live-stat-card" delay={0.12}>
          <span className="live-stat-icon" style={{ color: 'var(--warning)', background: 'rgba(245,158,11,.14)' }}><FiBookmark size={20} /></span>
          <div><strong><AnimatedNumber value={stats.reserved} /></strong><span>Reserved slots</span></div>
        </GlassCard>
      </div>

      <div className="floor-availability-grid">
        {floors.map((floor, i) => {
          const available = floor.slots.filter((s) => s.status === 'available').length;
          const pct = Math.round((available / floor.slots.length) * 100);
          return (
            <GlassCard key={floor.id} delay={i * 0.05} className="floor-availability-card">
              <div className="card-header"><h3>{floor.label}</h3></div>
              <div className="floor-availability-ring">
                <svg viewBox="0 0 100 100" width="90" height="90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--surface-2)" strokeWidth="10" />
                  <circle
                    cx="50" cy="50" r="42" fill="none"
                    stroke={pct > 40 ? 'var(--accent)' : pct > 15 ? 'var(--warning)' : 'var(--danger)'}
                    strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={`${(pct / 100) * 264} 264`}
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="floor-availability-pct">{pct}%</div>
              </div>
              <p className="floor-availability-label">{available} of {floor.slots.length} slots free</p>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
