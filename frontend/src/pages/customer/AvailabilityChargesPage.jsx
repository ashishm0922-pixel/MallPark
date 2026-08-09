/**
 * AvailabilityChargesPage — rendered at "/customer/overview" (see App.jsx), and is also the default
 * redirect target for the bare "/customer" route (`<Route index element={<Navigate to="overview" />} />`).
 * Guarded by `<ProtectedRoute allowedRoles={['customer']}>` on the parent "/customer" route, so only
 * the "customer" role (or a guest customer) can view it.
 *
 * Purpose: the customer-facing home screen combining two things that were originally separate pages
 * (per project history: "Merge customer Availability+Charges into one page") — (1) live slot
 * availability per floor with simple ring-chart visuals, and (2) the mall's hourly parking rates plus
 * an interactive slider to estimate a parking fee before arriving.
 *
 * Key dependencies:
 *   - useParking() from ParkingContext.jsx — `floors` (live per-floor slot arrays) and `stats`
 *     (`available`, `evAvailable`, `reserved`, all computed live by that context's computeStats()).
 *   - HOURLY_RATE / ADDITIONAL_HOURLY_RATE from constants.js — the flat pricing rules used both for
 *     the rate cards and the fee estimator below.
 *   - AnimatedNumber (components/common/) — animates a number counting up/down when it changes.
 *   - GlassCard (components/common/) for card styling throughout.
 */
import { useState, useMemo } from 'react';
import { FiCheckCircle, FiZap, FiBookmark, FiClock, FiDollarSign, FiMap } from 'react-icons/fi';
import { FaBicycle } from 'react-icons/fa';
import { useParking } from '../../context/ParkingContext';
import GlassCard from '../../components/common/GlassCard';
import AnimatedNumber from '../../components/common/AnimatedNumber';
import FloorTabs from '../../components/parking/FloorTabs';
import ParkingLegend from '../../components/parking/ParkingLegend';
import ParkingGrid from '../../components/parking/ParkingGrid';
import { HOURLY_RATE, ADDITIONAL_HOURLY_RATE } from '../../constants';
import { formatCurrency } from '../../utils/format';

export default function AvailabilityChargesPage() {
  // floors: live per-floor slot layout, used below to compute per-floor availability % AND to feed the
  // read-only visual map (same ParkingGrid the staff digital twin uses — see ParkingLayoutPage.jsx).
  // vehicles: live vehicleId -> vehicle map, so the map's occupied bays can show the real parked
  // vehicle's icon/color, same as the staff view.
  // stats: live mall-wide metrics (available/evAvailable/reserved slot counts) from ParkingContext.computeStats().
  const { floors, vehicles, stats } = useParking();
  const [hours, setHours] = useState(2); // slider value for the "estimate your fee" calculator, in hours
  const [mapFloorId, setMapFloorId] = useState(floors[0].id); // which floor the map below is showing
  const mapFloor = useMemo(() => floors.find((f) => f.id === mapFloorId) || floors[0], [floors, mapFloorId]);
  // Fee estimation mirrors the same first-hour-then-additional-hours pricing model used for real charges
  // (see calculateFee() in utils/format.js): first hour is flat HOURLY_RATE, each hour after that adds ADDITIONAL_HOURLY_RATE.
  const fee = hours <= 1 ? HOURLY_RATE : HOURLY_RATE + (hours - 1) * ADDITIONAL_HOURLY_RATE;

  return (
    <div className="customer-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Availability &amp; Charges</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Live availability and simple pricing</h2>
        <p style={{ fontSize: '0.9rem' }}>Updated in real time as vehicles arrive and leave — the same hourly rate applies across every floor.</p>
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

      <div className="floor-availability-grid" style={{ marginBottom: 'var(--space-6)' }}>
        {floors.map((floor, i) => {
          // Percentage of this specific floor's slots that are currently free (used to size the ring below).
          const available = floor.slots.filter((s) => s.status === 'available').length;
          const pct = Math.round((available / floor.slots.length) * 100);
          return (
            <GlassCard key={floor.id} delay={i * 0.05} className="floor-availability-card">
              <div className="card-header"><h3>{floor.label}</h3></div>
              <div className="floor-availability-ring">
                {/* Hand-drawn circular progress ring: a full gray background circle plus a colored
                    foreground circle whose visible arc length (strokeDasharray) is proportional to `pct`.
                    264 ≈ circumference of the r=42 circle (2 * π * 42), so `(pct/100) * 264` is the arc length. */}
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

      {/* Read-only visual parking map — same ParkingGrid/ParkingLegend components the staff digital
          twin (ParkingLayoutPage.jsx) uses, just fed `readOnly` so clicking a bay does nothing (there's
          no side panel or assign/reserve modals here, this is purely "what does the lot look like"). */}
      <div className="section-head" style={{ margin: '0 0 var(--space-4)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow"><FiMap size={12} style={{ marginRight: 6 }} />Parking Map</span>
        <h2 style={{ fontSize: '1.2rem', margin: '10px 0 6px' }}>See exactly which bays are free</h2>
      </div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <div className="parking-toolbar" style={{ marginBottom: 'var(--space-4)' }}>
          <FloorTabs floors={floors} activeFloorId={mapFloorId} onChange={setMapFloorId} />
        </div>
        <div className="parking-floor-summary" style={{ marginBottom: 'var(--space-3)' }}>
          <ParkingLegend />
        </div>
        <div className="parking-canvas surface-card">
          <ParkingGrid floor={mapFloor} vehicles={vehicles} readOnly onSelectSlot={() => {}} />
        </div>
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
        {/* Dedicated cycle bays (see CYCLE_SLOTS_PER_GROUND_FLOOR in constants) are always free —
            calculateFee() in utils/format.js hard-codes this the same way for real billing. */}
        <GlassCard className="charges-rate-card" delay={0.12}>
          <FaBicycle size={22} color="var(--slot-cycle)" />
          <strong>Free</strong>
          <span>Cycle parking</span>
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
