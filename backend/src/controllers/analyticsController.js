// src/controllers/analyticsController.js
// ----------------------------------------------------------------------------
// Read-only aggregate endpoints for the manager/admin dashboard. Every
// response is shaped as flat, already-computed numbers/arrays so the
// existing Recharts-based charts (see src/components/charts/*.jsx) can
// consume them directly without any client-side reshaping. Migrated to
// res.success()/AppError; slot-based metrics are tenant-scoped (ParkingSlot
// has mallId). Session-based metrics (revenue/vehicle counts) are NOT yet
// tenant-scoped - ParkingSession has no mallId field of its own (only
// slotId/floorId) - so on a genuinely multi-mall deployment these are
// currently mall-wide, not per-mall. Flagged as a known gap (§1) in
// docs/architecture/ROADMAP.md rather than silently left unscoped.

const asyncHandler = require('../utils/asyncHandler');
const ParkingSlot = require('../models/ParkingSlot');
const ParkingFloor = require('../models/ParkingFloor');
const ParkingSession = require('../models/ParkingSession');
const { computeMallCongestion } = require('../intelligence/congestionEngine');

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function tenantFilter(req, extra = {}) {
  return req.mallId ? { mallId: req.mallId, ...extra } : { ...extra };
}

// GET /api/v1/analytics/overview
const getOverview = asyncHandler(async (req, res) => {
  const [totalSlots, availableSlots, occupiedSlots, reservedSlots] = await Promise.all([
    ParkingSlot.countDocuments(tenantFilter(req)),
    ParkingSlot.countDocuments(tenantFilter(req, { status: 'available' })),
    ParkingSlot.countDocuments(tenantFilter(req, { status: 'occupied' })),
    ParkingSlot.countDocuments(tenantFilter(req, { status: 'reserved' })),
  ]);

  const todayStart = startOfToday();
  const todaysCompletedSessions = await ParkingSession.find({ status: 'completed', exitTime: { $gte: todayStart } });
  const vehiclesToday = await ParkingSession.countDocuments({ entryTime: { $gte: todayStart } });
  const todayRevenue = todaysCompletedSessions.reduce((sum, s) => sum + (s.fee || 0), 0);
  const avgDuration = todaysCompletedSessions.length
    ? Math.round(todaysCompletedSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / todaysCompletedSessions.length)
    : 0;

  const occupancyPercentage = totalSlots ? Math.round(((occupiedSlots + reservedSlots) / totalSlots) * 1000) / 10 : 0;

  const floors = await ParkingFloor.find(tenantFilter(req));
  const congestion = computeMallCongestion(floors);

  res.success({
    totalSlots,
    availableSlots,
    occupiedSlots,
    reservedSlots,
    occupancyPercentage,
    vehiclesParked: occupiedSlots,
    vehiclesToday,
    todayRevenue,
    avgParkingDurationMins: avgDuration,
    congestion,
  });
});

// GET /api/v1/analytics/occupancy - per-floor occupancy, good for a bar chart
const getOccupancy = asyncHandler(async (req, res) => {
  const rows = await ParkingSlot.aggregate([
    { $match: req.mallId ? { mallId: new (require('mongoose').Types.ObjectId)(req.mallId) } : {} },
    {
      $group: {
        _id: '$floorNumber',
        total: { $sum: 1 },
        occupied: { $sum: { $cond: [{ $eq: ['$status', 'occupied'] }, 1, 0] } },
        reserved: { $sum: { $cond: [{ $eq: ['$status', 'reserved'] }, 1, 0] } },
        available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const occupancy = rows.map((r) => ({
    floor: r._id,
    total: r.total,
    occupied: r.occupied,
    reserved: r.reserved,
    available: r.available,
    occupancyPercentage: r.total ? Math.round(((r.occupied + r.reserved) / r.total) * 1000) / 10 : 0,
  }));

  res.success({ occupancy });
});

// GET /api/v1/analytics/revenue?days=7 - daily revenue series for a line/bar chart
const getRevenue = asyncHandler(async (req, res) => {
  const days = Math.min(30, Math.max(1, Number(req.query.days) || 7));
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const rows = await ParkingSession.aggregate([
    { $match: { status: 'completed', exitTime: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$exitTime' } },
        revenue: { $sum: '$fee' },
        vehicles: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.success({ revenue: rows.map((r) => ({ date: r._id, revenue: r.revenue, vehicles: r.vehicles })) }, { days });
});

// GET /api/v1/analytics/vehicles - vehicle-type distribution among CURRENTLY parked vehicles
const getVehicleDistribution = asyncHandler(async (req, res) => {
  const rows = await ParkingSlot.aggregate([
    { $match: req.mallId ? { mallId: new (require('mongoose').Types.ObjectId)(req.mallId), status: 'occupied' } : { status: 'occupied' } },
    { $group: { _id: '$vehicleType', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.success({ distribution: rows.map((r) => ({ type: r._id, count: r.count })) });
});

module.exports = { getOverview, getOccupancy, getRevenue, getVehicleDistribution };
