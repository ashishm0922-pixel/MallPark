import { useMemo } from 'react';
import { FiTrendingUp, FiClock } from 'react-icons/fi';
import { useParking } from '../context/ParkingContext';
import GlassCard from '../components/common/GlassCard';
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

export default function AnalyticsPage() {
  const { floors, vehicles, stats } = useParking();

  const dailyOccupancy = useMemo(() => generateDailyOccupancy(), []);
  const weeklyOccupancy = useMemo(() => generateWeeklyOccupancy(), []);
  const revenueTrend = useMemo(() => generateRevenueTrend(), []);
  const hourlyTraffic = useMemo(() => generateHourlyTraffic(), []);
  const peakHours = useMemo(() => derivePeakHours(hourlyTraffic), [hourlyTraffic]);
  const todayTrend = useMemo(() => parkingTrend(), []);
  const vehicleTypes = useMemo(() => vehicleTypeDistribution(vehicles), [vehicles]);
  const floorData = useMemo(() => floorComparison(floors), [floors]);

  const weeklyTotal = revenueTrend.reduce((sum, d) => sum + d.revenue, 0);

  return (
    <div className="analytics-page">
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
