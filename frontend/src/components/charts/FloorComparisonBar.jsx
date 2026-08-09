import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';

/**
 * FloorComparisonBar
 * -------------------
 * WHAT: Renders a stacked bar chart comparing each parking floor's spot
 * breakdown: occupied vs reserved vs available, stacked into a single bar
 * per floor.
 *
 * WHY: Lets managers/employees see at a glance which floors are fullest and
 * how spots are distributed between occupied/reserved/available.
 *
 * WHERE USED: src/pages/AnalyticsPage.jsx (with `data={floorData}`) and
 * src/pages/DashboardPage.jsx (with `data={floorData}`).
 *
 * PROPS:
 * - data: array of { floor, occupied, reserved, available } objects
 * - height: chart height in px (defaults to 280)
 */
export default function FloorComparisonBar({ data, height = 280 }) {
  return (
    // ResponsiveContainer stretches the chart to fill available width
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        {/* Faint horizontal-only background grid */}
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        {/* X axis = floor name/number */}
        <XAxis dataKey="floor" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
        {/* Y axis = count of spots */}
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
        {/* cursor highlights the hovered bar column with a faint blue fill; content uses our shared tooltip */}
        <Tooltip cursor={{ fill: 'rgba(59,130,246,0.06)' }} content={<ChartTooltip />} />
        {/* Legend below the chart labeling each stacked series (Occupied/Reserved/Available) */}
        <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
        {/* All three <Bar> share stackId="a" so they stack into one bar per floor.
            Order matters: occupied (bottom, red), reserved (middle, amber),
            available (top, green) — only the top segment gets rounded corners. */}
        <Bar dataKey="occupied" name="Occupied" stackId="a" fill={CHART_COLORS.danger} radius={[0, 0, 0, 0]} animationDuration={900} />
        <Bar dataKey="reserved" name="Reserved" stackId="a" fill={CHART_COLORS.warning} animationDuration={900} />
        <Bar dataKey="available" name="Available" stackId="a" fill={CHART_COLORS.accent} radius={[8, 8, 0, 0]} animationDuration={900} />
      </BarChart>
    </ResponsiveContainer>
  );
}
