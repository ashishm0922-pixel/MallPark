import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';

export default function FloorComparisonBar({ data, height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        <XAxis dataKey="floor" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
        <Tooltip cursor={{ fill: 'rgba(59,130,246,0.06)' }} content={<ChartTooltip />} />
        <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
        <Bar dataKey="occupied" name="Occupied" stackId="a" fill={CHART_COLORS.danger} radius={[0, 0, 0, 0]} animationDuration={900} />
        <Bar dataKey="reserved" name="Reserved" stackId="a" fill={CHART_COLORS.warning} animationDuration={900} />
        <Bar dataKey="available" name="Available" stackId="a" fill={CHART_COLORS.accent} radius={[8, 8, 0, 0]} animationDuration={900} />
      </BarChart>
    </ResponsiveContainer>
  );
}
