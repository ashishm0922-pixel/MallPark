// models/Reservation.js
// ----------------------------------------------------------------------------
// A future/advance booking of a slot for a time window. Kept separate from
// ParkingSession (an active/completed *visit*) since a reservation may be
// cancelled and never turn into an actual visit at all.

const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicleNumber: { type: String, required: true, trim: true, uppercase: true },
    slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSlot', required: true },
    floorId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingFloor', required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Speeds up the "does this slot already have an overlapping reservation"
// check that reservationController runs on every create.
reservationSchema.index({ slotId: 1, startTime: 1, endTime: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
