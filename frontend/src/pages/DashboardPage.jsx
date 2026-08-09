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
import { FiGrid, FiDollarSign, FiCheckCircle, FiBookmark, FiZap, FiClock, FiTruck, FiActivity, FiPlay } from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import { useAuth } from '../context/AuthContext';
import { useSimulation } from '../context/SimulationContext';
import StatTile from '../components/dashboard/StatTile';
import RecentActivity from '../components/dashboard/RecentActivity';
import GlassCard from '../components/common/GlassCard';
import OccupancyAreaChart from '../components/charts/OccupancyAreaChart';
import FloorComparisonBar from '../components/charts/FloorComparisonBar';
import { parkingTrend, floorComparison } from '../data/analyticsSeed';
import { formatCurrency } from '../utils/format';

export default function DashboardPage() {
  // stats: live-computed occupancy/revenue/EV/peak-hour metrics from ParkingContext's computeStats().
  // floors: the current floor/slot layout (array), used below for the floor comparison chart.
  const { stats, floors } = useParking();
  const { user } = useAuth();
  // presentationMode: whether the accelerated demo simulation is currently running.
  // togglePresentation: starts/stops it (see SimulationContext.jsx).
  const { presentationMode, togglePresentation } = useSimulation();
  // Mock time-series data for the occupancy trend chart. Generated once on mount (empty deps array,
  // intentionally not regenerated on every render — hence the eslint-disable for exhaustive-deps).
  const trendData = useMemo(() => parkingTrend(), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Recomputed whenever `floors` changes so the floor comparison chart reflects live occupancy per floor.
  const floorData = useMemo(() => floorComparison(floors), [floors]);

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
