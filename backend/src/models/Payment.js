// models/Payment.js
// ----------------------------------------------------------------------------
// Simulated payment record tied to a completed ParkingSession. No real
// payment gateway is integrated (per the project spec, that's out of scope
// for the hackathon) - paymentController just marks these as "success"
// immediately, but the shape is realistic so swapping in a real gateway
// later only touches paymentController, not this schema or the frontend contract.

const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    parkingSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSession', required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['cash', 'card', 'upi', 'wallet'], default: 'cash' },
    paymentStatus: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    transactionId: { type: String, required: true, unique: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Payment', paymentSchema);
