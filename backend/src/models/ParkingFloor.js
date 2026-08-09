// src/models/ParkingFloor.js
// ----------------------------------------------------------------------------
// One document per physical floor. availableSlots/occupiedSlots/reservedSlots
// are kept in sync by parkingController whenever a slot's status changes, so
// the frontend can read floor-level totals in a single query instead of
// aggregating every slot on every request.
//
// Multi-tenant fields (organizationId/mallId/buildingId) added this phase -
// see docs/architecture/overview.md §3. `floorNumber` is only unique WITHIN
// a mall now (every mall has its own "floor 0"), not globally.

const mongoose = require('mongoose');

const parkingFloorSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    mallId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mall', required: true },
    buildingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Building', required: true },
    floorNumber: { type: Number, required: true },
    name: { type: String, required: true, trim: true }, // e.g. "Ground Floor", "Level P1"
    totalSlots: { type: Number, required: true, default: 0 },
    availableSlots: { type: Number, required: true, default: 0 },
    occupiedSlots: { type: Number, required: true, default: 0 },
    reservedSlots: { type: Number, required: true, default: 0 },
    floorStatus: { type: String, enum: ['active', 'closed', 'maintenance'], default: 'active' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

parkingFloorSchema.index({ mallId: 1, floorNumber: 1 }, { unique: true });

module.exports = mongoose.model('ParkingFloor', parkingFloorSchema);
