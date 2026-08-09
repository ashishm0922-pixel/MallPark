import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';

/**
 * HourlyTrafficChart
 * -------------------
 * WHAT: Renders a "composed" chart (bars + a line together) showing vehicle
 * Entries (bars) and Exits (line) for each hour of the day.
 *
 * WHY: Combining both metrics on one chart makes it easy to spot rush-hour
 * patterns — e.g. entries spiking in the morning, exits spiking in the evening.
 *
 * WHERE USED: src/pages/AnalyticsPage.jsx, rendered with `data={hourlyTraffic}`.
 *
 * PROPS:
 * - data: array of { hour, entries, exits } points
 * - height: chart height in px (defaults to 280)
 */
export default function HourlyTrafficChart({ data, height = 280 }) {
  return (
    // ResponsiveContainer stretches the chart to fill available width
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        {/* Faint horizontal-only background grid */}
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        {/* X axis = hour of day; interval={2} shows every 3rd label to reduce clutter */}
        <XAxis dataKey="hour" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} interval={2} />
        {/* Y axis = vehicle count */}
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
        {/* cursor highlights hovered column; content uses our shared glass tooltip */}
        <Tooltip cursor={{ fill: 'rgba(59,130,246,0.06)' }} content={<ChartTooltip />} />
        {/* Legend labeling the Entries bar series and Exits line series */}
        <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
        {/* Bars = entries per hour */}
        <Bar dataKey="entries" name="Entries" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} animationDuration={900} />
        {/* Line overlaid on top of the bars = exits per hour; dot={false} hides point markers for a cleaner look */}
        <Line type="monotone" dataKey="exits" name="Exits" stroke={CHART_COLORS.warning} strokeWidth={2} dot={false} animationDuration={900} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
