const express = require('express');
const { body, param } = require('express-validator');
const {
  getAllSlots, getAvailableSlots, getSlotsByFloor, getSlotById,
  vehicleEntry, assignSpecificSlot, updateSlot, vehicleExit,
} = require('../controllers/parkingController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

// Reads: any logged-in role (customers see live availability too).
router.get('/', protect, getAllSlots);
router.get('/available', protect, getAvailableSlots);
router.get('/floor/:floorNumber', protect, getSlotsByFloor);
router.get('/:slotId', protect, [param('slotId').isMongoId().withMessage('Invalid slot id')], validate, getSlotById);

// Writes: only staff actually operating the parking (employee/manager/admin) -
// customers browse and reserve (see reservationRoutes.js), they don't
// directly check vehicles in/out.
router.post(
  '/entry',
  protect,
  authorize('employee', 'manager', 'admin'),
  [body('vehicleNumber').trim().notEmpty().withMessage('vehicleNumber is required')],
  validate,
  vehicleEntry
);
router.post(
  '/assign',
  protect,
  authorize('employee', 'manager', 'admin'),
  [
    body('slotId').isMongoId().withMessage('slotId must be a valid id'),
    body('vehicleNumber').trim().notEmpty().withMessage('vehicleNumber is required'),
  ],
  validate,
  assignSpecificSlot
);
router.post('/exit', protect, authorize('employee', 'manager', 'admin'), vehicleExit);
router.put(
  '/:slotId',
  protect,
  authorize('employee', 'manager', 'admin'),
  [param('slotId').isMongoId().withMessage('Invalid slot id')],
  validate,
  updateSlot
);

module.exports = router;
