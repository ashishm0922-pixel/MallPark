// src/controllers/reservationController.js
// ----------------------------------------------------------------------------
// Advance bookings. The important piece is createReservation's overlap
// check: two time ranges [startA,endA) and [startB,endB) overlap exactly
// when startA < endB AND startB < endA - so a new reservation is rejected if
// any existing pending/confirmed reservation on the same slot satisfies that
// against the requested window. Confirmed occupancy (a slot currently
// 'occupied' by a walk-in) is also blocked from being reserved. Migrated
// this phase to the state machine + AppError/res.success() envelope; every
// status write on the underlying slot is validated through
// domain/parkingSlotStateMachine.js instead of an unchecked string.

const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../domain/AppError');
const Reservation = require('../models/Reservation');
const ParkingSlot = require('../models/ParkingSlot');
const { STATUS, assertTransition } = require('../domain/parkingSlotStateMachine');
const { domainEvents, EVENTS } = require('../events/domainEvents');

// POST /api/v1/reservations
// Body: { slotId, vehicleNumber, startTime, endTime }
const createReservation = asyncHandler(async (req, res) => {
  const { slotId, vehicleNumber, startTime, endTime } = req.body;

  if (!slotId || !vehicleNumber || !startTime || !endTime) {
    throw new AppError('VALIDATION_ERROR', 'slotId, vehicleNumber, startTime and endTime are all required', 400);
  }
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start >= end) {
    throw new AppError('VALIDATION_ERROR', 'startTime must be a valid date before endTime', 400);
  }

  const slot = await ParkingSlot.findById(slotId);
  if (!slot) throw new AppError('SLOT_NOT_FOUND', 'Slot not found', 404);
  if (![STATUS.AVAILABLE, STATUS.RESERVED].includes(slot.status)) {
    throw new AppError('SLOT_NOT_RESERVABLE', `This slot is currently '${slot.status}' and cannot be reserved`, 400);
  }

  // Double-booking guard: any pending/confirmed reservation on this slot
  // whose window overlaps the requested one blocks the new booking.
  const overlapping = await Reservation.findOne({
    slotId,
    status: { $in: ['pending', 'confirmed'] },
    startTime: { $lt: end },
    endTime: { $gt: start },
  });
  if (overlapping) {
    throw new AppError('RESERVATION_CONFLICT', 'This slot is already reserved for an overlapping time period', 400);
  }

  const reservation = await Reservation.create({
    userId: req.user._id,
    vehicleNumber: vehicleNumber.toUpperCase(),
    slotId,
    floorId: slot.floorId,
    startTime: start,
    endTime: end,
    status: 'confirmed',
  });

  // Reflect the reservation on the slot itself so the live grid can show it
  // as reserved, same as the existing frontend's RESERVED slot status.
  if (slot.status === STATUS.AVAILABLE) {
    assertTransition(slot.status, STATUS.RESERVED);
    slot.status = STATUS.RESERVED;
    slot.isReserved = true;
    slot.reservedBy = req.user._id;
    await slot.save();
    domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId: String(slot.mallId), slot });
    const parkingController = require('./parkingController');
    await parkingController.recalculateFloorCounts(slot.floorId);
  }

  domainEvents.emit(EVENTS.RESERVATION_CREATED, { mallId: String(slot.mallId), reservation });

  res.status(201).json({ success: true, data: { reservation }, meta: {} });
});

// GET /api/v1/reservations/my - the logged-in user's own reservations
const getMyReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ userId: req.user._id }).sort({ startTime: -1 });
  res.success({ count: reservations.length, reservations });
});

// GET /api/v1/reservations/:id
const getReservationById = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) throw new AppError('RESERVATION_NOT_FOUND', 'Reservation not found', 404);

  // Owners can view their own; staff can view any.
  const isOwner = reservation.userId.toString() === req.user._id.toString();
  const isStaff = ['employee', 'manager', 'admin', 'organization_admin', 'platform_admin'].includes(req.user.role);
  if (!isOwner && !isStaff) throw new AppError('FORBIDDEN', 'Not authorized to view this reservation', 403);

  res.success({ reservation });
});

// PUT /api/v1/reservations/:id/cancel
const cancelReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) throw new AppError('RESERVATION_NOT_FOUND', 'Reservation not found', 404);

  const isOwner = reservation.userId.toString() === req.user._id.toString();
  const isStaff = ['employee', 'manager', 'admin', 'organization_admin', 'platform_admin'].includes(req.user.role);
  if (!isOwner && !isStaff) throw new AppError('FORBIDDEN', 'Not authorized to cancel this reservation', 403);
  if (reservation.status === 'cancelled') throw new AppError('ALREADY_CANCELLED', 'Reservation is already cancelled', 400);

  reservation.status = 'cancelled';
  await reservation.save();

  // Free the slot back up if nothing else needs it held.
  const slot = await ParkingSlot.findById(reservation.slotId);
  if (slot && slot.status === STATUS.RESERVED) {
    assertTransition(slot.status, STATUS.AVAILABLE);
    slot.status = STATUS.AVAILABLE;
    slot.isReserved = false;
    slot.reservedBy = null;
    await slot.save();
    domainEvents.emit(EVENTS.SLOT_UPDATED, { mallId: String(slot.mallId), slot });
    const parkingController = require('./parkingController');
    await parkingController.recalculateFloorCounts(slot.floorId);
  }

  domainEvents.emit(EVENTS.RESERVATION_CANCELLED, { mallId: slot ? String(slot.mallId) : undefined, reservation });

  res.success({ reservation });
});

module.exports = { createReservation, getMyReservations, getReservationById, cancelReservation };
