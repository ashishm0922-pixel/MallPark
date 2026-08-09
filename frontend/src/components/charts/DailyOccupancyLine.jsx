import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';

/**
 * DailyOccupancyLine
 * -------------------
 * WHAT: Renders a purple gradient-filled area chart showing parking lot
 * occupancy percentage across the days of the current month/period.
 *
 * WHY: Gives managers/employees a quick visual trend of how full the lot has
 * been day-to-day (spotting weekday vs weekend patterns, spikes, etc.).
 *
 * WHERE USED: src/pages/AnalyticsPage.jsx, rendered with `data={dailyOccupancy}`.
 *
 * PROPS:
 * - data: array of { date, occupancy } points to plot
 * - height: chart height in px (defaults to 260)
 */
export default function DailyOccupancyLine({ data, height = 260 }) {
  return (
    // ResponsiveContainer makes the chart automatically resize to fill its
    // parent's width (Recharts requires an explicit width/height context).
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        {/* Defines the purple fade-to-transparent gradient used to fill the area under the line */}
        <defs>
          <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.purple} stopOpacity={0.4} />
            <stop offset="100%" stopColor={CHART_COLORS.purple} stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* Faint horizontal-only background grid lines (no vertical lines) */}
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        {/* X axis = date; interval={1} skips every other label to avoid crowding */}
        <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} interval={1} />
        {/* Y axis = occupancy %, formatted with a trailing % sign */}
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={36} tickFormatter={(v) => `${v}%`} />
        {/* Use our shared glass-style tooltip, formatting the value as a percentage */}
        <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
        {/* The actual area/line: smooth ("monotone") curve, filled with the gradient defined above */}
        <Area type="monotone" dataKey="occupancy" name="Occupancy" stroke={CHART_COLORS.purple} strokeWidth={2.5} fill="url(#dailyGradient)" animationDuration={900} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
