// src/models/Zone.js
// A section of a floor (e.g. "Zone C") - the unit the congestion engine and
// allocation engine reason about below floor-level granularity.
const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    mallId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mall', required: true },
    floorId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingFloor', required: true },
    code: { type: String, required: true, trim: true }, // e.g. "A", "B", "C"
    name: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

zoneSchema.index({ floorId: 1, code: 1 }, { unique: true });

module.exports = mongoose.model('Zone', zoneSchema);
