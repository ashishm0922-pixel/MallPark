// src/controllers/paymentController.js
// ----------------------------------------------------------------------------
// Simulated payments (per the project spec - no real payment gateway for the
// hackathon). createPayment marks the payment "success" immediately and
// generates a fake transaction id; swapping in a real gateway later only
// means changing this one function's body, since the route/response shape
// already looks like a real payment API. Migrated to AppError/res.success().

const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../domain/AppError');
const Payment = require('../models/Payment');
const ParkingSession = require('../models/ParkingSession');

// POST /api/v1/payments
// Body: { parkingSessionId, paymentMethod }
const createPayment = asyncHandler(async (req, res) => {
  const { parkingSessionId, paymentMethod = 'cash' } = req.body;
  if (!parkingSessionId) throw new AppError('VALIDATION_ERROR', 'parkingSessionId is required', 400);

  const session = await ParkingSession.findById(parkingSessionId);
  if (!session) throw new AppError('SESSION_NOT_FOUND', 'Parking session not found', 404);
  if (session.status !== 'completed') {
    throw new AppError('SESSION_NOT_COMPLETED', 'Cannot take payment for a session that has not ended yet', 400);
  }

  const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 100000)}`;

  const payment = await Payment.create({
    userId: session.userId || req.user?._id || null,
    parkingSessionId: session._id,
    amount: session.fee,
    paymentMethod,
    paymentStatus: 'success', // simulated - always succeeds
    transactionId,
  });

  res.status(201).json({ success: true, data: { payment }, meta: {} });
});

// GET /api/v1/payments/:id
const getPaymentById = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) throw new AppError('PAYMENT_NOT_FOUND', 'Payment not found', 404);
  res.success({ payment });
});

// GET /api/v1/payments/session/:sessionId
const getPaymentsBySession = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ parkingSessionId: req.params.sessionId }).sort({ createdAt: -1 });
  res.success({ count: payments.length, payments });
});

module.exports = { createPayment, getPaymentById, getPaymentsBySession };
