import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';
import { formatCurrency } from '../../utils/format';

/**
 * RevenueBarChart
 * -----------------
 * WHAT: Renders a bar chart of revenue collected per day, with the most
 * recent/last bar highlighted in a different accent color to draw the eye.
 *
 * WHY: Gives a quick visual read of daily revenue trends, and calls out
 * "today"/the latest bar so it stands out from the historical bars.
 *
 * WHERE USED: src/pages/AnalyticsPage.jsx, rendered with `data={revenueTrend}`.
 *
 * PROPS:
 * - data: array of { day, revenue } points
 * - height: chart height in px (defaults to 260)
 */
export default function RevenueBarChart({ data, height = 260 }) {
  return (
    // ResponsiveContainer stretches the chart to fill available width
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        {/* Faint horizontal-only background grid */}
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        {/* X axis = day label */}
        <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
        {/* Y axis = revenue, abbreviated to "₹Nk" (thousands) to keep labels short */}
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
        {/* cursor highlights hovered bar column; tooltip formats the exact value as full currency */}
        <Tooltip cursor={{ fill: 'rgba(59,130,246,0.06)' }} content={<ChartTooltip formatter={(v) => formatCurrency(v)} />} />
        <Bar dataKey="revenue" name="Revenue" radius={[8, 8, 0, 0]} animationDuration={900}>
          {/* Color each bar individually: the last bar (most recent day) gets the
              accent color so it visually pops out from the rest, which are primary color */}
          {data.map((entry, i) => (
            <Cell key={i} fill={i === data.length - 1 ? CHART_COLORS.accent : CHART_COLORS.primary} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
