/**
 * AnalyticsPage — rendered at "/app/analytics" (see App.jsx). Reachable by both "employee" and
 * "manager" roles (no extra role-specific ProtectedRoute wraps this route, unlike dashboard/employees).
 * It's also the manager's default landing page after login — AppIndexRedirect in App.jsx sends
 * managers to "analytics" and employees to "dashboard" when they hit the bare "/app" URL.
 *
 * Purpose: a deeper, chart-heavy reporting view than DashboardPage — weekly revenue projections,
 * peak traffic hours, 14-day/weekly occupancy trends, hourly entries-vs-exits, vehicle type mix,
 * and a live per-floor comparison.
 *
 * Key dependencies:
 *   - useParking() from ParkingContext.jsx — `floors`/`vehicles` are the live parking state, and
 *     `stats` (specifically `stats.occupancyRate`) is computed live by that context's computeStats().
 *   - Chart components under components/charts/ (each a thin Recharts wrapper) fed by mock
 *     data-generator helpers from data/analyticsSeed.js (generateDailyOccupancy, generateWeeklyOccupancy,
 *     generateRevenueTrend, generateHourlyTraffic, derivePeakHours, vehicleTypeDistribution,
 *     floorComparison, parkingTrend) — some of these are pure mock/random series, others
 *     (vehicleTypeDistribution, floorComparison) derive from the real live `floors`/`vehicles` state.
 *   - GlassCard from components/common/ for the frosted-glass card styling used throughout.
 */
import { useMemo, useState, useEffect } from 'react';
import { FiTrendingUp, FiClock, FiZap, FiDatabase } from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/common/GlassCard';
import { SkeletonLine } from '../components/common/Skeleton';
import OccupancyAreaChart from '../components/charts/OccupancyAreaChart';
import DailyOccupancyLine from '../components/charts/DailyOccupancyLine';
import WeeklyOccupancyLine from '../components/charts/WeeklyOccupancyLine';
import RevenueBarChart from '../components/charts/RevenueBarChart';
import HourlyTrafficChart from '../components/charts/HourlyTrafficChart';
import VehicleTypePie from '../components/charts/VehicleTypePie';
import FloorComparisonBar from '../components/charts/FloorComparisonBar';
import {
  generateDailyOccupancy, generateWeeklyOccupancy, generateRevenueTrend, generateHourlyTraffic,
  derivePeakHours, vehicleTypeDistribution, floorComparison, parkingTrend,
} from '../data/analyticsSeed';
import { formatCurrency } from '../utils/format';
import { getOverview } from '../services/analyticsService';

export default function AnalyticsPage() {
  // floors/vehicles: live parking state; stats.occupancyRate: live-computed metric (ParkingContext.computeStats()).
  const { floors, vehicles, stats } = useParking();
  const { user } = useAuth();

  // Optional real-backend numbers (GET /api/analytics/overview) - stays null
  // if the backend isn't running or the request fails for any reason, in
  // which case this page just keeps using its existing local/mock data as
  // before. This is additive only: nothing below depends on this succeeding.
  // backendLoading tracks the in-flight window so the banner can show a
  // brief skeleton instead of just popping in once the request resolves
  // (frontend/docs/UX_UI_AUDIT.md §2.3 — this is the app's one real network
  // call, and it previously had no loading state at all).
  const [backendOverview, setBackendOverview] = useState(null);
  const [backendLoading, setBackendLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    getOverview()
      .then((res) => { if (!cancelled) setBackendOverview(res); })
      .catch(() => { /* backend not running or unreachable - silently keep using local data */ })
      .finally(() => { if (!cancelled) setBackendLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Time-of-day greeting, same pattern as DashboardPage — this is the
  // manager's actual landing page after login (see AppIndexRedirect in
  // App.jsx), but previously had no orientation moment at all, just charts
  // (frontend/docs/UX_UI_AUDIT.md §2.2).
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Each of these mock/derived datasets is memoized so it's only (re)generated when its
  // dependency changes, not on every render. The ones with an empty `[]` dep array are
  // random/mock series generated once per page mount (they don't track live state).
  const dailyOccupancy = useMemo(() => generateDailyOccupancy(), []);
  const weeklyOccupancy = useMemo(() => generateWeeklyOccupancy(), []);
  const revenueTrend = useMemo(() => generateRevenueTrend(), []);
  const hourlyTraffic = useMemo(() => generateHourlyTraffic(), []);
  // Derived from hourlyTraffic, so it recomputes only when that mock series changes (effectively once).
  const peakHours = useMemo(() => derivePeakHours(hourlyTraffic), [hourlyTraffic]);
  const todayTrend = useMemo(() => parkingTrend(), []);
  // These two DO depend on live context state, so they recompute whenever vehicles/floors change.
  const vehicleTypes = useMemo(() => vehicleTypeDistribution(vehicles), [vehicles]);
  const floorData = useMemo(() => floorComparison(floors), [floors]);

  // Sum the mock weekly revenue series into a single headline number for the summary card.
  const weeklyTotal = revenueTrend.reduce((sum, d) => sum + d.revenue, 0);

  // Plain-language insights, computed from the same data already backing the charts above (not
  // separate fabricated numbers) — busiest/most-available floor from floorComparison(), and the
  // most recent hour's occupancy delta from todayTrend's own 30-min series.
  const insights = useMemo(() => {
    const list = [];
    if (floorData.length) {
      const withPct = floorData.map((f) => ({ ...f, pct: Math.round(((f.occupied + f.reserved) / f.total) * 100) }));
      const busiest = withPct.reduce((a, b) => (b.pct > a.pct ? b : a));
      const freest = withPct.reduce((a, b) => (b.pct < a.pct ? b : a));
      list.push(`${busiest.label} is currently the busiest floor at ${busiest.pct}% occupancy.`);
      list.push(`${freest.label} currently has the highest availability (${freest.available} open slots).`);
    }
    if (todayTrend.length > 2) {
      const latest = todayTrend[todayTrend.length - 1].occupancy;
      const prior = todayTrend[todayTrend.length - 3].occupancy; // ~1 hour earlier (2 x 30-min slots)
      const delta = latest - prior;
      if (delta !== 0) list.push(`Occupancy has ${delta > 0 ? 'risen' : 'fallen'} ${Math.abs(delta)}% over the last hour.`);
    }
    if (peakHours.length) list.push(`Demand typically peaks around ${peakHours.join(' and ')} — plan staffing accordingly.`);
    return list;
  }, [floorData, todayTrend, peakHours]);

  return (
    <div className="analytics-page">
      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">MallPark Operations Center</span>
          <h2>{greeting}, {user?.name?.split(' ')[0]}</h2>
          <p>Here's how the mall's performing right now.</p>
        </div>
      </div>

      <div className="analytics-summary">
        <GlassCard className="analytics-summary-card" hover={false}>
          <span className="stat-tile-icon" style={{ color: 'var(--accent)', background: 'rgba(16,185,129,.14)' }}><FiTrendingUp size={18} /></span>
          <div>
            <strong>{formatCurrency(weeklyTotal)}</strong>
            <span>Projected 7-day revenue</span>
          </div>
        </GlassCard>
        <GlassCard className="analytics-summary-card" hover={false} delay={0.05}>
          <span className="stat-tile-icon" style={{ color: 'var(--warning)', background: 'rgba(245,158,11,.14)' }}><FiClock size={18} /></span>
          <div>
            <strong>{peakHours.join(', ')}</strong>
            <span>Peak traffic hours</span>
          </div>
        </GlassCard>
        <GlassCard className="analytics-summary-card" hover={false} delay={0.1}>
          <span className="stat-tile-icon" style={{ color: 'var(--primary)', background: 'rgba(59,130,246,.14)' }}>{stats.occupancyRate}%</span>
          <div>
            <strong>{stats.occupancyRate}% live occupancy</strong>
            <span>Across {floors.length} floors right now</span>
          </div>
        </GlassCard>
      </div>

      {/* Brief skeleton while the request is in flight, then either the real banner (backend reachable)
          or nothing at all (backend unreachable - silent, deliberate fallback to local data, see the
          .catch() above). Previously this just popped in or never appeared with no in-between state. */}
      {backendLoading && (
        <div className="analytics-backend-banner analytics-backend-banner--loading">
          <SkeletonLine width={220} height={14} />
        </div>
      )}
      {!backendLoading && backendOverview && (
        <div className="analytics-backend-banner">
          <FiDatabase size={14} />
          <span>
            Live from backend: <strong>{backendOverview.occupancyPercentage}%</strong> occupancy ·{' '}
            <strong>{backendOverview.vehiclesToday}</strong> vehicles today ·{' '}
            <strong>{formatCurrency(backendOverview.todayRevenue)}</strong> revenue today
          </span>
        </div>
      )}

      {insights.length > 0 && (
        <GlassCard className="analytics-insights" hover={false}>
          <div className="card-header"><h3><FiZap size={15} /> Insights</h3></div>
          <ul className="analytics-insights-list">
            {insights.map((line, i) => <li key={i}>{line}</li>)}
          </ul>
        </GlassCard>
      )}

      <div className="analytics-grid">
        <GlassCard className="analytics-chart-card" hover={false}>
          <div className="card-header"><h3>Today's Occupancy (30-min interval)</h3></div>
          <OccupancyAreaChart data={todayTrend} />
        </GlassCard>

        <GlassCard className="analytics-chart-card" hover={false}>
          <div className="card-header"><h3>14-Day Occupancy Trend</h3></div>
          <DailyOccupancyLine data={dailyOccupancy} />
        </GlassCard>

        <GlassCard className="analytics-chart-card" hover={false}>
          <div className="card-header"><h3>Weekly Occupancy</h3></div>
          <WeeklyOccupancyLine data={weeklyOccupancy} />
        </GlassCard>

        <GlassCard className="analytics-chart-card" hover={false}>
          <div className="card-header"><h3>Weekly Revenue</h3></div>
          <RevenueBarChart data={revenueTrend} />
        </GlassCard>

        <GlassCard className="analytics-chart-card" hover={false}>
          <div className="card-header"><h3>Hourly Traffic (Entries vs Exits)</h3></div>
          <HourlyTrafficChart data={hourlyTraffic} />
        </GlassCard>

        <GlassCard className="analytics-chart-card" hover={false}>
          <div className="card-header"><h3>Vehicle Type Distribution</h3></div>
          <VehicleTypePie data={vehicleTypes} />
        </GlassCard>

        <GlassCard className="analytics-chart-card analytics-chart-wide" hover={false}>
          <div className="card-header"><h3>Floor Comparison — Live</h3></div>
          <FloorComparisonBar data={floorData} />
        </GlassCard>
      </div>
    </div>
  );
}
