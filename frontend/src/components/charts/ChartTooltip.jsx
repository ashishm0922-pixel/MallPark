/**
 * ChartTooltip
 * ------------
 * WHAT: A custom tooltip renderer for Recharts charts. Recharts lets you pass
 * a `content={<ChartTooltip />}` prop to its <Tooltip /> component instead of
 * using the default browser-ugly tooltip, so this component takes over that
 * job and renders a styled glass-morphism box with a colored dot + label +
 * value for every data series hovered.
 *
 * WHY: Keeps a single, consistent tooltip look across every chart in the app
 * instead of re-styling Recharts' default tooltip in each chart file.
 *
 * WHERE USED: Passed as `content={<ChartTooltip .../>}` inside every chart
 * component in src/components/charts/ (DailyOccupancyLine, FloorComparisonBar,
 * HourlyTrafficChart, OccupancyAreaChart, RevenueBarChart, VehicleTypePie,
 * WeeklyOccupancyLine), which are in turn rendered from
 * src/pages/AnalyticsPage.jsx and src/pages/DashboardPage.jsx.
 *
 * PROPS (all supplied automatically by Recharts' <Tooltip>, except `formatter`
 * which individual charts pass in manually):
 * - active: boolean, true while the user is hovering a data point
 * - payload: array of data series being hovered (value, name, color, etc.)
 * - label: the x-axis label (e.g. date/hour) for the hovered point
 * - formatter: optional function to format the raw value (e.g. add "%" or "₹")
 */
export default function ChartTooltip({ active, payload, label, formatter }) {
  // Recharts renders the tooltip component at all times, even when not
  // hovering, so we must bail out and render nothing unless there's an
  // active hover with actual data to show.
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip glass">
      {/* Top label, e.g. the date/hour/day being hovered */}
      {label && <p className="chart-tooltip-label">{label}</p>}
      {/* One row per data series present at this point (e.g. Entries/Exits) */}
      {payload.map((entry) => (
        <div key={entry.dataKey || entry.name} className="chart-tooltip-row">
          {/* Small colored dot matching the series' chart color */}
          <span className="dot" style={{ background: entry.color || entry.fill }} />
          <span>{entry.name}</span>
          {/* Use the caller-provided formatter if given, otherwise show raw value */}
          <strong>{formatter ? formatter(entry.value, entry.name) : entry.value}</strong>
        </div>
      ))}
    </div>
  );
}
