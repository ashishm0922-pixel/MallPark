import { FiTrendingUp, FiZap, FiClock, FiDollarSign } from 'react-icons/fi';
import GlassCard from '../common/GlassCard';
import AnimatedNumber from '../common/AnimatedNumber';
import { useParking } from '../../context/ParkingContext';
import { formatCurrency } from '../../utils/format';

/**
 * LiveStats
 * -----------
 * WHAT: Renders a landing-page section with 4 live stat cards (Floors Live,
 * Today's Revenue, EV Bays Free, Avg. Parking Time) plus a mini grid showing
 * each floor's current occupancy as a small progress bar.
 *
 * WHY: Like Hero.jsx, this proves the product's data is real/live (sourced
 * from ParkingContext) rather than a static marketing mockup — reinforcing
 * credibility on the public landing page.
 *
 * WHERE USED: src/pages/LandingPage.jsx, rendered as `<LiveStats />`.
 */
export default function LiveStats() {
  // Live occupancy/revenue stats and the full floors dataset, both sourced
  // from the shared ParkingContext (same state the authenticated app uses).
  const { stats, floors } = useParking();

  // Build the 4 stat card configs (icon, label, value, formatting, color).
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

        {/* Per-floor mini occupancy bars: computed on the fly from live slot data */}
        <div className="floor-mini-grid">
          {floors.map((floor) => {
            // Count slots not currently 'available' (i.e. occupied or reserved).
            const occ = floor.slots.filter((s) => s.status !== 'available').length;
            const pct = Math.round((occ / floor.slots.length) * 100);
            return (
              <div key={floor.id} className="floor-mini-card surface-card">
                <div className="floor-mini-head">
                  <strong>{floor.label}</strong>
                  <span>{pct}%</span>
                </div>
                <div className="floor-mini-bar">
                  {/* Bar width mirrors occupancy %; color escalates from
                      green -> amber -> red as the floor fills up, giving an
                      at-a-glance severity cue */}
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
