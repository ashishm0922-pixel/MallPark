// models/ParkingSession.js
// ----------------------------------------------------------------------------
// One document per actual parking visit: created on entry, closed out on
// exit (duration + fee computed then, via utils/calculateParkingFee.js).
// This is the record analyticsController aggregates over for revenue/
// occupancy-over-time/vehicle-count reporting.

const mongoose = require('mongoose');

const parkingSessionSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true, trim: true, uppercase: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null for walk-in/staff-entered vehicles with no account
    slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSlot', required: true },
    floorId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingFloor', required: true },
    entryTime: { type: Date, required: true, default: Date.now },
    exitTime: { type: Date, default: null },
    duration: { type: Number, default: 0 }, // minutes, filled in on exit
    fee: { type: Number, default: 0 }, // rupees, filled in on exit
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ParkingSession', parkingSessionSchema);
