// Generates chart-ready mock analytics. Historical series are fabricated with
// realistic shapes (lunch + evening peaks, weekend bumps) since there is no backend.

const HOURS = Array.from({ length: 24 }, (_, h) => h);

function hourLabel(h) {
  const period = h < 12 ? 'AM' : 'PM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12} ${period}`;
}

// Bell-curve-ish traffic: quiet at night, ramps through morning, peaks lunch (1PM) & evening (7PM)
function baseTrafficShape(h) {
  const lunchPeak = Math.exp(-((h - 13) ** 2) / 8) * 90;
  const eveningPeak = Math.exp(-((h - 19) ** 2) / 10) * 100;
  const morningRamp = Math.exp(-((h - 10) ** 2) / 14) * 45;
  const nightFloor = h < 6 || h > 23 ? 3 : 8;
  return Math.round(lunchPeak + eveningPeak + morningRamp + nightFloor);
}

export function generateHourlyTraffic() {
  return HOURS.map((h) => {
    const entries = baseTrafficShape(h) + Math.round(Math.random() * 6 - 3);
    const exits = Math.max(0, Math.round(entries * (0.7 + Math.random() * 0.25)));
    return { hour: hourLabel(h), hour24: h, entries: Math.max(0, entries), exits };
  });
}

export function derivePeakHours(hourlyTraffic) {
  return [...hourlyTraffic]
    .sort((a, b) => b.entries - a.entries)
    .slice(0, 3)
    .map((h) => h.hour);
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKEND_BOOST = { Sat: 1.28, Sun: 1.22 };

export function generateWeeklyOccupancy() {
  return WEEK_DAYS.map((day) => {
    const base = 58 + Math.round(Math.random() * 10);
    const boosted = Math.min(98, Math.round(base * (WEEKEND_BOOST[day] || 1)));
    return { day, occupancy: boosted };
  });
}

export function generateRevenueTrend() {
  return WEEK_DAYS.map((day) => {
    const base = 42000 + Math.round(Math.random() * 9000);
    const boosted = Math.round(base * (WEEKEND_BOOST[day] || 1));
    return { day, revenue: boosted };
  });
}

export function generateDailyOccupancy() {
  // Last 14 days occupancy % trend
  return Array.from({ length: 14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - i));
    return {
      date: date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      occupancy: 55 + Math.round(Math.random() * 35),
    };
  });
}

export function vehicleTypeDistribution(vehicles) {
  const counts = {};
  Object.values(vehicles).forEach((v) => {
    counts[v.vehicleType] = (counts[v.vehicleType] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

export function floorComparison(floors) {
  return floors.map((floor) => {
    const occupied = floor.slots.filter((s) => s.status === 'occupied').length;
    const reserved = floor.slots.filter((s) => s.status === 'reserved').length;
    const available = floor.slots.length - occupied - reserved;
    return { floor: floor.short, label: floor.label, occupied, reserved, available, total: floor.slots.length };
  });
}

export function parkingTrend() {
  // 30-min interval occupancy trend for "today" area chart
  return Array.from({ length: 24 }, (_, i) => {
    const h = Math.floor(i / 2);
    const half = i % 2 === 0 ? '00' : '30';
    return {
      time: `${h.toString().padStart(2, '0')}:${half}`,
      occupancy: Math.max(10, Math.min(100, baseTrafficShape(h) + Math.round(Math.random() * 8))),
    };
  });
}
