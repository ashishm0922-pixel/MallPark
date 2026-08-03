import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_COLORS } from '../../constants';
import { formatCurrency } from '../../utils/format';

export default function RevenueBarChart({ data, height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
        <Tooltip cursor={{ fill: 'rgba(59,130,246,0.06)' }} content={<ChartTooltip formatter={(v) => formatCurrency(v)} />} />
        <Bar dataKey="revenue" name="Revenue" radius={[8, 8, 0, 0]} animationDuration={900}>
          {data.map((entry, i) => (
            <Cell key={i} fill={i === data.length - 1 ? CHART_COLORS.accent : CHART_COLORS.primary} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
