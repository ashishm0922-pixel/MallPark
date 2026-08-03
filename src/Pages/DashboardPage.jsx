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
  const { stats, floors } = useParking();
  const { user } = useAuth();
  const { presentationMode, togglePresentation } = useSimulation();
  const trendData = useMemo(() => parkingTrend(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const floorData = useMemo(() => floorComparison(floors), [floors]);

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
          <h2>{greeting}, {user?.name?.split(' ')[0]}</h2>
          <p>Here's what's happening across your mall right now.</p>
        </div>
        {!presentationMode && (
          <button className="btn btn-primary" onClick={togglePresentation}>
            <FiPlay size={16} /> Start Demo
          </button>
        )}
      </motion.div>

      <div className="stat-tile-grid">
        <StatTile icon={FiGrid} label="Today's Occupancy" value={stats.occupancyRate} suffix="%" color="var(--primary)" delay={0} />
        <StatTile icon={FiDollarSign} label="Revenue" value={stats.todaysRevenue} format={formatCurrency} color="var(--accent)" delay={0.04} />
        <StatTile icon={FiCheckCircle} label="Available Slots" value={stats.available} color="var(--accent)" delay={0.08} />
        <StatTile icon={FiBookmark} label="Reserved Slots" value={stats.reserved} color="var(--warning)" delay={0.12} />
        <StatTile icon={FiZap} label="EV Stations Free" value={stats.evAvailable} suffix={` / ${stats.evTotal}`} color="var(--purple)" delay={0.16} />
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
