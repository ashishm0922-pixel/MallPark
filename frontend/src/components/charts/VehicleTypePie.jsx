import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartTooltip from './ChartTooltip';
import { CHART_PALETTE } from '../../constants';

/**
 * VehicleTypePie
 * ----------------
 * WHAT: Renders a donut-style pie chart (innerRadius > 0) breaking down the
 * mix of vehicle types currently parked (e.g. Car, Bike, EV, SUV) by count.
 *
 * WHY: Gives a quick visual proportion of vehicle-type distribution, which
 * plain numbers/tables don't communicate as intuitively.
 *
 * WHERE USED: src/pages/AnalyticsPage.jsx, rendered with `data={vehicleTypes}`.
 *
 * PROPS:
 * - data: array of { name, value } slices (name = vehicle type label, value = count)
 * - height: chart height in px (defaults to 280)
 */
export default function VehicleTypePie({ data, height = 280 }) {
  return (
    // ResponsiveContainer stretches the chart to fill available width
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          // innerRadius > 0 turns this into a "donut" chart instead of a solid pie
          innerRadius="58%"
          outerRadius="85%"
          // Small gap between each slice for visual separation
          paddingAngle={3}
          animationDuration={900}
        >
          {/* Assign each slice a color from the shared palette, cycling with
              modulo in case there are more data entries than palette colors */}
          {data.map((entry, i) => (
            <Cell key={entry.name} fill={CHART_PALETTE[i % CHART_PALETTE.length]} stroke="none" />
          ))}
        </Pie>
        {/* Shared glass tooltip (no custom formatter needed — raw counts are fine here) */}
        <Tooltip content={<ChartTooltip />} />
        {/* Legend listing each vehicle type below the donut, colored to match its slice */}
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
