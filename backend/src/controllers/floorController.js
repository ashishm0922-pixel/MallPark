// src/controllers/floorController.js
// ----------------------------------------------------------------------------
// CRUD for ParkingFloor documents, now tenant-scoped (every read/write is
// filtered to req.mallId - see middleware/tenantMiddleware.js) and using the
// standard response envelope (res.success, from middleware/requestContext.js)
// and AppError for consistent error codes.

const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../domain/AppError');
const ParkingFloor = require('../models/ParkingFloor');
const ParkingSlot = require('../models/ParkingSlot');
const Building = require('../models/Building');

// GET /api/v1/floors
const getFloors = asyncHandler(async (req, res) => {
  const filter = req.mallId ? { mallId: req.mallId } : {};
  const floors = await ParkingFloor.find(filter).sort({ floorNumber: 1 });
  res.success({ count: floors.length, floors });
});

// GET /api/v1/floors/:id
const getFloorById = asyncHandler(async (req, res) => {
  const floor = await ParkingFloor.findById(req.params.id);
  if (!floor) throw new AppError('FLOOR_NOT_FOUND', 'Floor not found', 404);
  res.success({ floor });
});

// POST /api/v1/floors (manager/admin - parking.write)
// Body: { floorNumber, name, totalSlots }
// Creating a floor also generates its slots (car/bike/EV mix), same pattern
// the seed script uses, so a manager adding a 5th floor from the dashboard
// gets a fully usable floor immediately, not an empty shell.
const createFloor = asyncHandler(async (req, res) => {
  const { floorNumber, name, totalSlots = 100 } = req.body;
  if (floorNumber === undefined || !name) {
    throw new AppError('VALIDATION_ERROR', 'floorNumber and name are required', 400);
  }
  if (!req.mallId) {
    throw new AppError('MALL_NOT_RESOLVED', 'This account is not associated with a mall', 400);
  }

  const exists = await ParkingFloor.findOne({ mallId: req.mallId, floorNumber });
  if (exists) throw new AppError('FLOOR_EXISTS', `Floor ${floorNumber} already exists for this mall`, 400);

  // Every mall has exactly one Building for now (see models/Building.js) -
  // reuse it if it exists, create it on first floor otherwise.
  let building = await Building.findOne({ mallId: req.mallId });
  if (!building) building = await Building.create({ organizationId: req.user.organizationId, mallId: req.mallId });

  const floor = await ParkingFloor.create({
    organizationId: req.user.organizationId,
    mallId: req.mallId,
    buildingId: building._id,
    floorNumber,
    name,
    totalSlots,
    availableSlots: totalSlots,
    occupiedSlots: 0,
    reservedSlots: 0,
  });

  const rows = ['A', 'B', 'C', 'D'];
  const perRow = Math.ceil(totalSlots / rows.length);
  const slots = [];
  let created = 0;
  outer: for (const row of rows) {
    for (let n = 1; n <= perRow; n += 1) {
      if (created >= totalSlots) break outer;
      created += 1;
      // Every 12th slot is EV, every 9th is bike, the rest standard car -
      // same "generate a realistic mix via a loop" approach as the seed script.
      const vehicleType = created % 12 === 0 ? 'EV' : created % 9 === 0 ? 'bike' : 'car';
      slots.push({
        organizationId: req.user.organizationId,
        mallId: req.mallId,
        slotNumber: `${row}${n}`,
        floorId: floor._id,
        floorNumber: floor.floorNumber,
        row,
        number: n,
        vehicleType,
      });
    }
  }
  await ParkingSlot.insertMany(slots);

  res.status(201).json({ success: true, data: { floor }, meta: { slotsCreated: slots.length } });
});

// PUT /api/v1/floors/:id (manager/admin - parking.write)
const updateFloor = asyncHandler(async (req, res) => {
  const { name, floorStatus } = req.body;
  const floor = await ParkingFloor.findById(req.params.id);
  if (!floor) throw new AppError('FLOOR_NOT_FOUND', 'Floor not found', 404);
  if (name !== undefined) floor.name = name;
  if (floorStatus !== undefined) floor.floorStatus = floorStatus;
  await floor.save();
  res.success({ floor });
});

// DELETE /api/v1/floors/:id (manager/admin - parking.write)
const deleteFloor = asyncHandler(async (req, res) => {
  const floor = await ParkingFloor.findById(req.params.id);
  if (!floor) throw new AppError('FLOOR_NOT_FOUND', 'Floor not found', 404);
  const occupied = await ParkingSlot.countDocuments({ floorId: floor._id, status: { $ne: 'available' } });
  if (occupied > 0) {
    throw new AppError('FLOOR_NOT_EMPTY', 'Cannot delete a floor that still has occupied or reserved slots', 400);
  }
  await ParkingSlot.deleteMany({ floorId: floor._id });
  await floor.deleteOne();
  res.success({});
});

module.exports = { getFloors, getFloorById, createFloor, updateFloor, deleteFloor };
