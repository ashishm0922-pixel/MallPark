import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';

export default function HourlyTrafficChart({ data, height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        <XAxis dataKey="hour" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} interval={2} />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={30} />
        <Tooltip cursor={{ fill: 'rgba(59,130,246,0.06)' }} content={<ChartTooltip />} />
        <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
        <Bar dataKey="entries" name="Entries" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} animationDuration={900} />
        <Line type="monotone" dataKey="exits" name="Exits" stroke={CHART_COLORS.warning} strokeWidth={2} dot={false} animationDuration={900} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
