// ============================================================================
// data/analyticsSeed.js
// ----------------------------------------------------------------------------
// Generates chart-ready mock analytics. Historical series are fabricated with
// realistic shapes (lunch + evening peaks, weekend bumps) since there is no backend.
// Every exported function here returns an array of plain objects shaped
// exactly how a specific Recharts component expects its data prop.
//
// WHERE IT'S USED: pages/AnalyticsPage.jsx and pages/DashboardPage.jsx call
// these generators to populate components/charts/HourlyTrafficChart.jsx,
// WeeklyOccupancyLine.jsx, RevenueBarChart.jsx, DailyOccupancyLine.jsx,
// VehicleTypePie.jsx, FloorComparisonBar.jsx, OccupancyAreaChart.jsx.
// vehicleTypeDistribution/floorComparison additionally derive their numbers
// from the REAL live ParkingContext state (vehicles/floors), not random
// data, so those two charts reflect actual current occupancy.
// ============================================================================

// All 24 hours of the day, 0-23, used as the x-axis for hourly traffic data.
const HOURS = Array.from({ length: 24 }, (_, h) => h);

// Converts a 24-hour value (0-23) into a 12-hour clock label like "1 PM".
function hourLabel(h) {
  const period = h < 12 ? 'AM' : 'PM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12} ${period}`;
}

// Bell-curve-ish traffic: quiet at night, ramps through morning, peaks lunch (1PM) & evening (7PM)
// Implemented as a sum of 3 Gaussian ("bell curve") bumps centered on 1PM,
// 7PM, and 10AM, plus a small constant floor so it's never exactly 0 —
// this produces a believable mall traffic curve without needing real data.
function baseTrafficShape(h) {
  const lunchPeak = Math.exp(-((h - 13) ** 2) / 8) * 90;
  const eveningPeak = Math.exp(-((h - 19) ** 2) / 10) * 100;
  const morningRamp = Math.exp(-((h - 10) ** 2) / 14) * 45;
  const nightFloor = h < 6 || h > 23 ? 3 : 8;
  return Math.round(lunchPeak + eveningPeak + morningRamp + nightFloor);
}

/**
 * Builds a full day's hourly entries/exits series for the traffic chart.
 * Adds small random jitter (+/-3) on top of the base shape so consecutive
 * hours aren't perfectly smooth, and derives "exits" as roughly 70-95% of
 * that hour's entries (people who arrived earlier leaving throughout the day).
 */
export function generateHourlyTraffic() {
  return HOURS.map((h) => {
    const entries = baseTrafficShape(h) + Math.round(Math.random() * 6 - 3);
    const exits = Math.max(0, Math.round(entries * (0.7 + Math.random() * 0.25)));
    return { hour: hourLabel(h), hour24: h, entries: Math.max(0, entries), exits };
  });
}

/** Returns the labels of the 3 busiest hours (by entries), sorted highest-first, for a "peak hours" summary stat. */
export function derivePeakHours(hourlyTraffic) {
  return [...hourlyTraffic]
    .sort((a, b) => b.entries - a.entries)
    .slice(0, 3)
    .map((h) => h.hour);
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Weekends get a occupancy/revenue multiplier bump (malls are busier on Sat/Sun).
const WEEKEND_BOOST = { Sat: 1.28, Sun: 1.22 };

/** Generates a Mon-Sun mock occupancy percentage series, boosted on weekends and capped at 98% so it never claims full capacity. */
export function generateWeeklyOccupancy() {
  return WEEK_DAYS.map((day) => {
    const base = 58 + Math.round(Math.random() * 10);
    const boosted = Math.min(98, Math.round(base * (WEEKEND_BOOST[day] || 1)));
    return { day, occupancy: boosted };
  });
}

/** Generates a Mon-Sun mock revenue (in ₹) series, similarly boosted on weekends. */
export function generateRevenueTrend() {
  return WEEK_DAYS.map((day) => {
    const base = 42000 + Math.round(Math.random() * 9000);
    const boosted = Math.round(base * (WEEKEND_BOOST[day] || 1));
    return { day, revenue: boosted };
  });
}

/** Generates a 14-day trailing occupancy-percentage trend (today minus 13 days through today), used for a longer-range history chart. */
export function generateDailyOccupancy() {
  // Last 14 days occupancy % trend
  return Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - i)); // walk backwards from 13 days ago up to today
    return {
      date: date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      occupancy: 55 + Math.round(Math.random() * 35),
    };
  });
}

/**
 * Counts how many currently-parked vehicles fall into each VEHICLE_TYPES
 * category, using the REAL `vehicles` map from ParkingContext (not random
 * mock data) — powers the vehicle-type pie chart with actual live counts.
 */
export function vehicleTypeDistribution(vehicles) {
  const counts = {};
  Object.values(vehicles).forEach((v) => {
    counts[v.vehicleType] = (counts[v.vehicleType] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

/**
 * Summarizes occupied/reserved/available slot counts per floor using the
 * REAL `floors` array from ParkingContext — powers the floor-comparison bar
 * chart with actual live occupancy rather than fabricated numbers.
 */
export function floorComparison(floors) {
  return floors.map((floor) => {
    const occupied = floor.slots.filter((s) => s.status === 'occupied').length;
    const reserved = floor.slots.filter((s) => s.status === 'reserved').length;
    const available = floor.slots.length - occupied - reserved;
    return { floor: floor.short, label: floor.label, occupied, reserved, available, total: floor.slots.length };
  });
}

/**
 * Generates a same-day occupancy trend at 30-minute resolution for the
 * "today" area chart, reusing baseTrafficShape() as a stand-in for
 * occupancy percentage and clamping the result into the valid 10-100 range.
 * FIXED: this used to loop only 24 times (i = 0..23) with `h = Math.floor(i / 2)`,
 * which only ever evaluated to hours 0-11 — so it generated 24 half-hour
 * points covering just the 00:00-11:30 (AM) window, not a full day. A full
 * 24-hour day at 30-minute resolution needs 48 points (2 per hour), so the
 * loop length is now 48 and `h` correctly walks 0-23.
 */
export function parkingTrend() {
  // 30-min interval occupancy trend for "today" area chart, covering the full 24 hours (48 half-hour slots)
  return Array.from({ length: 48 }, (_, i) => {
    const h = Math.floor(i / 2);
    const half = i % 2 === 0 ? '00' : '30';
    return {
      time: `${h.toString().padStart(2, '0')}:${half}`,
      occupancy: Math.max(10, Math.min(100, baseTrafficShape(h) + Math.round(Math.random() * 8))),
    };
  });
}
