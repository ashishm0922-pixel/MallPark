import { FiTrendingUp, FiZap, FiClock, FiDollarSign } from 'react-icons/fi';
import GlassCard from '../common/GlassCard';
import AnimatedNumber from '../common/AnimatedNumber';
import { useParking } from '../../context/ParkingContext';
import { formatCurrency } from '../../utils/format';

export default function LiveStats() {
  const { stats, floors } = useParking();

  const cards = [
    { icon: FiTrendingUp, label: 'Floors Live', value: floors.length, suffix: '', color: 'var(--primary)' },
    { icon: FiDollarSign, label: "Today's Revenue", value: stats.todaysRevenue, format: formatCurrency, color: 'var(--accent)' },
    { icon: FiZap, label: 'EV Bays Free', value: stats.evAvailable, color: 'var(--purple)' },
    { icon: FiClock, label: 'Avg. Parking Time', value: stats.avgDuration, suffix: 'm', color: 'var(--warning)' },
  ];

  return (
    <section className="section">
      <div className="container">
        <div className="live-stats-grid">
          {cards.map((c, i) => (
            <GlassCard key={c.label} className="live-stat-card" delay={i * 0.08}>
              <div className="live-stat-icon" style={{ color: c.color, background: `color-mix(in srgb, ${c.color} 16%, transparent)` }}>
                <c.icon size={20} />
              </div>
              <div>
                <strong>
                  <AnimatedNumber value={c.value} suffix={c.suffix ?? ''} formatter={c.format} />
                </strong>
                <span>{c.label}</span>
              </div>
            </GlassCard>
          ))}
        </div>

        <div className="floor-mini-grid">
          {floors.map((floor) => {
            const occ = floor.slots.filter((s) => s.status !== 'available').length;
            const pct = Math.round((occ / floor.slots.length) * 100);
            return (
              <div key={floor.id} className="floor-mini-card surface-card">
                <div className="floor-mini-head">
                  <strong>{floor.label}</strong>
                  <span>{pct}%</span>
                </div>
                <div className="floor-mini-bar">
                  <div className="floor-mini-bar-fill" style={{ width: `${pct}%`, background: pct > 85 ? 'var(--danger)' : pct > 60 ? 'var(--warning)' : 'var(--accent)' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
