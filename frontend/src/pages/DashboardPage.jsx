/**
 * DashboardPage — rendered at "/app/dashboard" (see App.jsx). Wrapped in a nested
 * `<ProtectedRoute allowedRoles={['employee']}>`, so only the "employee" role can view it
 * (managers are redirected to /app/analytics instead by AppIndexRedirect in App.jsx).
 *
 * Purpose: the employee's home screen — a quick-glance overview of live mall parking activity:
 * headline stats (occupancy, revenue, available/reserved slots, EV stations, peak hour, etc.),
 * an occupancy trend chart, a feed of recent activity, and a per-floor comparison chart. Also
 * exposes the "Start Demo" button that kicks off Presentation Mode (an accelerated live simulation
 * used for demos).
 *
 * Key dependencies:
 *   - useParking() from ParkingContext.jsx — `stats` is computed live by that context's
 *     computeStats() (occupancy %, revenue, EV availability, etc.) every time floors/vehicles/history
 *     change; `floors` is the live floor/slot layout.
 *   - useAuth() from AuthContext.jsx — `user` for the personalized greeting.
 *   - useSimulation() from SimulationContext.jsx — `presentationMode` / `togglePresentation()` to
 *     start/stop the accelerated ambient simulation used when demoing the app live.
 *   - Child components: StatTile (single metric card), RecentActivity (activity feed),
 *     GlassCard (styled container), OccupancyAreaChart / FloorComparisonBar (Recharts wrappers).
 *   - Static/derived seed helpers from data/analyticsSeed.js: parkingTrend() (mock time-series for
 *     the occupancy chart) and floorComparison() (per-floor stats derived from the live `floors`).
 */
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FiGrid, FiDollarSign, FiCheckCircle, FiBookmark, FiZap, FiClock, FiTruck, FiActivity, FiPlay, FiAlertTriangle,
} from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import { useAuth } from '../context/AuthContext';
import { useSimulation } from '../context/SimulationContext';
import StatTile from '../components/dashboard/StatTile';
import RecentActivity from '../components/dashboard/RecentActivity';
import GlassCard from '../components/common/GlassCard';
import OccupancyAreaChart from '../components/charts/OccupancyAreaChart';
import FloorComparisonBar from '../components/charts/FloorComparisonBar';
import { parkingTrend, floorComparison } from '../data/analyticsSeed';
import { formatCurrency, minutesSince } from '../utils/format';
import { CAPACITY_ALERT_THRESHOLD } from '../constants';

// A vehicle parked this long without exiting is worth flagging — long
// enough that it's clearly unusual (not just "someone's still shopping"),
// short enough to still be actionable within the same shift.
const LONG_STAY_MINS = 240; // 4 hours

export default function DashboardPage() {
  // stats: live-computed occupancy/revenue/EV/peak-hour metrics from ParkingContext's computeStats().
  // floors: the current floor/slot layout (array), used below for the floor comparison chart.
  // vehicles: keyed by id, used below to find unusually-long-parked vehicles for the alerts strip.
  const { stats, floors, vehicles } = useParking();
  const { user } = useAuth();
  // presentationMode: whether the accelerated demo simulation is currently running.
  // togglePresentation: starts/stops it (see SimulationContext.jsx).
  const { presentationMode, togglePresentation } = useSimulation();
  // Mock time-series data for the occupancy trend chart. Generated once on mount (empty deps array,
  // intentionally not regenerated on every render — hence the eslint-disable for exhaustive-deps).
  const trendData = useMemo(() => parkingTrend(), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Recomputed whenever `floors` changes so the floor comparison chart reflects live occupancy per floor.
  const floorData = useMemo(() => floorComparison(floors), [floors]);

  // "What needs my attention" — derived entirely from real live state (no
  // fake/decorative alerts), per frontend/docs/UX_UI_AUDIT.md §2.1. Two
  // real signals: any floor at/above the same capacity threshold the app's
  // notification system already alerts on (CAPACITY_ALERT_THRESHOLD, see
  // ParkingContext.jsx), and any vehicle parked unusually long. Empty array
  // -> the strip below simply doesn't render, which is itself informative
  // (nothing needs attention right now).
  const alerts = useMemo(() => {
    const list = [];
    floorData.forEach((f) => {
      const pct = f.total ? Math.round(((f.occupied + f.reserved) / f.total) * 100) : 0;
      if (pct >= CAPACITY_ALERT_THRESHOLD) {
        list.push({
          id: `floor-${f.floor}`,
          level: pct >= 90 ? 'danger' : 'warning',
          message: `${f.label} is at ${pct}% capacity — space is getting limited.`,
        });
      }
    });
    const longStay = Object.values(vehicles).filter(
      (v) => v.status === 'parked' && v.arrivalTime && minutesSince(v.arrivalTime) >= LONG_STAY_MINS
    );
    if (longStay.length > 0) {
      list.push({
        id: 'long-stay',
        level: 'warning',
        message: `${longStay.length} vehicle${longStay.length > 1 ? 's have' : ' has'} been parked over ${LONG_STAY_MINS / 60} hours.`,
      });
    }
    return list;
  }, [floorData, vehicles]);

  // Simple time-of-day greeting logic based on the current hour.
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="dashboard-page">
      <motion.div
        className="dashboard-header"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <span className="dashboard-eyebrow">MallPark Operations Center</span>
          <h2>{greeting}, {user?.name?.split(' ')[0]}</h2>
          <p>Here's what's happening across your mall right now.</p>
        </div>
        {/* Button only shown while presentation mode is off — once running, controls live elsewhere (e.g. header) */}
        {!presentationMode && (
          <button className="btn btn-primary" onClick={togglePresentation}>
            <FiPlay size={16} /> Start Demo
          </button>
        )}
      </motion.div>

      {/* "What needs my attention" — see the `alerts` derivation above. Renders nothing when the
          array is empty rather than an empty/placeholder card, so a calm shift doesn't get a strip
          announcing that nothing's wrong. */}
      {alerts.length > 0 && (
        <div className="dashboard-alerts" role="status">
          {alerts.map((a) => (
            <div key={a.id} className={`dashboard-alert dashboard-alert--${a.level}`}>
              <FiAlertTriangle size={15} />
              <span>{a.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Occupancy is the single number a manager cares about most, so it gets its own dominant hero
          tile (with a progress ring) instead of competing equally with 7 other metrics in one grid. */}
      <div className="stat-tile-hero-row">
        <StatTile
          icon={FiGrid}
          label="Today's Occupancy"
          value={stats.occupancyRate}
          suffix="%"
          color="var(--primary)"
          delay={0}
          hero
          ringValue={stats.occupancyRate}
        />
        <div className="stat-tile-grid stat-tile-grid--secondary">
          <StatTile icon={FiCheckCircle} label="Available Slots" value={stats.available} color="var(--accent)" delay={0.04} />
          <StatTile icon={FiBookmark} label="Reserved Slots" value={stats.reserved} color="var(--warning)" delay={0.08} />
          <StatTile icon={FiDollarSign} label="Revenue" value={stats.todaysRevenue} format={formatCurrency} color="var(--accent)" delay={0.12} />
          <StatTile icon={FiZap} label="EV Stations Free" value={stats.evAvailable} suffix={` / ${stats.evTotal}`} color="var(--purple)" delay={0.16} />
        </div>
      </div>

      <div className="stat-tile-grid">
        {/* value={0} is a dummy/unused number here — the format function ignores it and just returns the
            precomputed peak-hour label string (e.g. "6 PM") from stats.peakHour */}
        <StatTile icon={FiClock} label="Peak Hour" value={0} format={() => stats.peakHour} color="var(--cyan, #22D3EE)" delay={0.2} />
        <StatTile icon={FiTruck} label="Vehicles Parked Today" value={stats.parkedVehiclesToday} color="var(--primary)" delay={0.24} />
        <StatTile icon={FiActivity} label="Avg. Parking Time" value={stats.avgDuration} suffix="m" color="var(--warning)" delay={0.28} />
      </div>

      <div className="dashboard-grid">
        <GlassCard className="dashboard-chart-card" hover={false}>
          <div className="card-header">
            <h3>Today's Occupancy Trend</h3>
            <span className="badge badge-neutral">Every 30 min</span>
          </div>
          <OccupancyAreaChart data={trendData} />
        </GlassCard>
        <RecentActivity />
      </div>

      <GlassCard hover={false} className="dashboard-chart-card">
        <div className="card-header">
          <h3>Floor Comparison</h3>
          <span className="badge badge-neutral">{floors.length} floors</span>
        </div>
        <FloorComparisonBar data={floorData} />
      </GlassCard>
    </div>
  );
}
