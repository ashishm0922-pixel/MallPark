const express = require('express');
const { body, param } = require('express-validator');
const {
  createReservation, getMyReservations, getReservationById, cancelReservation,
} = require('../controllers/reservationController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

// Every reservation route needs a logged-in user (customer, staff, whoever) -
// ownership/staff checks happen inside the controllers themselves.
router.use(protect);

router.post(
  '/',
  [
    body('slotId').isMongoId().withMessage('slotId must be a valid id'),
    body('vehicleNumber').trim().notEmpty().withMessage('vehicleNumber is required'),
    body('startTime').isISO8601().withMessage('startTime must be a valid date'),
    body('endTime').isISO8601().withMessage('endTime must be a valid date'),
  ],
  validate,
  createReservation
);
router.get('/my', getMyReservations);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid reservation id')], validate, getReservationById);
router.put('/:id/cancel', [param('id').isMongoId().withMessage('Invalid reservation id')], validate, cancelReservation);

module.exports = router;
