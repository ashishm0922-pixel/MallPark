// models/Vehicle.js
// ----------------------------------------------------------------------------
// A lightweight vehicle "profile" record - separate from ParkingSession
// (which is one specific visit). Lets the same vehicle number be recognized
// across multiple visits (e.g. to greet a returning customer) without
// duplicating owner info on every session document.

const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
    vehicleType: { type: String, enum: ['car', 'bike', 'EV', 'cycle', 'accessible'], default: 'car' },
    owner: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
