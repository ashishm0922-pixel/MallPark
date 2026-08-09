// src/controllers/vehicleController.js
// ----------------------------------------------------------------------------
// Vehicle "profile" lookups - separate from the live occupancy data in
// parkingController (a Vehicle record persists across visits; a ParkingSlot's
// vehicleNumber field only reflects whoever is parked there right now).
// Vehicle profiles are intentionally NOT mall-scoped (a vehicle can visit
// multiple malls under the same organization) - only the live "currentSlot"
// lookup below is scoped, since a slot always belongs to exactly one mall.

const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../domain/AppError');
const Vehicle = require('../models/Vehicle');
const ParkingSlot = require('../models/ParkingSlot');
const ParkingSession = require('../models/ParkingSession');

// GET /api/v1/vehicles?search=...
const getVehicles = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = search
    ? { $or: [{ vehicleNumber: new RegExp(search, 'i') }, { owner: new RegExp(search, 'i') }] }
    : {};
  const vehicles = await Vehicle.find(filter).sort({ createdAt: -1 }).limit(50);
  res.success({ count: vehicles.length, vehicles });
});

// GET /api/v1/vehicles/:vehicleNumber - profile + current live location if parked
const getVehicleByNumber = asyncHandler(async (req, res) => {
  const vehicleNumber = req.params.vehicleNumber.toUpperCase();
  const vehicle = await Vehicle.findOne({ vehicleNumber });
  if (!vehicle) throw new AppError('VEHICLE_NOT_FOUND', 'Vehicle not found', 404);

  const slotFilter = req.mallId ? { vehicleNumber, status: 'occupied', mallId: req.mallId } : { vehicleNumber, status: 'occupied' };
  const currentSlot = await ParkingSlot.findOne(slotFilter);
  const activeSession = currentSlot
    ? await ParkingSession.findOne({ slotId: currentSlot._id, status: 'active' }).sort({ entryTime: -1 })
    : null;

  res.success({ vehicle, currentSlot, activeSession });
});

module.exports = { getVehicles, getVehicleByNumber };
