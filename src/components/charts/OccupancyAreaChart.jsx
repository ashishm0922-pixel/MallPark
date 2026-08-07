import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';

/**
 * OccupancyAreaChart
 * --------------------
 * WHAT: A generic blue gradient-filled area chart for plotting an occupancy
 * percentage over some x-axis (defaults to a "time" field), e.g. today's
 * occupancy trend hour-by-hour.
 *
 * WHY: Reusable/configurable version of the occupancy trend chart — the
 * `dataKey`/`xKey` props let callers reuse this component for different
 * shaped datasets instead of writing a near-duplicate chart each time.
 *
 * WHERE USED:
 * - src/pages/AnalyticsPage.jsx, rendered with `data={todayTrend}`
 * - src/pages/DashboardPage.jsx, rendered with `data={trendData}`
 *
 * PROPS:
 * - data: array of data points to plot
 * - height: chart height in px (defaults to 260)
 * - dataKey: which field in `data` holds the occupancy value (defaults to 'occupancy')
 * - xKey: which field in `data` holds the x-axis label (defaults to 'time')
 */
export default function OccupancyAreaChart({ data, height = 260, dataKey = 'occupancy', xKey = 'time' }) {
  return (
    // ResponsiveContainer stretches the chart to fill available width
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        {/* Defines the blue fade-to-transparent gradient used to fill under the area line */}
        <defs>
          <linearGradient id="occupancyGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.45} />
            <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* Faint horizontal-only background grid */}
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        {/* X axis uses the configurable xKey field; "preserveStartEnd" always keeps first/last tick visible */}
        <XAxis dataKey={xKey} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
        {/* Shared glass tooltip, formats value with trailing % */}
        <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
        {/* Smooth ("monotone") area filled with the gradient, plotting the configurable dataKey */}
        <Area type="monotone" dataKey={dataKey} name="Occupancy" stroke={CHART_COLORS.primary} strokeWidth={2.5} fill="url(#occupancyGradient)" animationDuration={900} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
