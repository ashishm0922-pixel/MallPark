import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';

/**
 * WeeklyOccupancyLine
 * ---------------------
 * WHAT: Renders a simple green line chart (no area fill) showing occupancy
 * percentage for each day of the current week.
 *
 * WHY: Complements DailyOccupancyLine (which covers a longer period) by
 * giving a focused, easy-to-read week-at-a-glance occupancy trend.
 *
 * WHERE USED: src/pages/AnalyticsPage.jsx, rendered with `data={weeklyOccupancy}`.
 *
 * PROPS:
 * - data: array of { day, occupancy } points
 * - height: chart height in px (defaults to 260)
 */
export default function WeeklyOccupancyLine({ data, height = 260 }) {
  return (
    // ResponsiveContainer stretches the chart to fill available width
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        {/* Faint horizontal-only background grid */}
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        {/* X axis = day of week */}
        <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
        {/* Y axis = occupancy %, formatted with trailing % */}
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={36} tickFormatter={(v) => `${v}%`} />
        {/* Shared glass tooltip, formats value as a percentage */}
        <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
        {/* Smooth ("monotone") line with visible dot markers (r={3}) at each data point */}
        <Line type="monotone" dataKey="occupancy" name="Occupancy" stroke={CHART_COLORS.accent} strokeWidth={2.5} dot={{ r: 3, fill: CHART_COLORS.accent }} animationDuration={900} />
      </LineChart>
    </ResponsiveContainer>
  );
}
