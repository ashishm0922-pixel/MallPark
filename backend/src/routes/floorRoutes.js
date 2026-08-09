const express = require('express');
const { getFloors, getFloorById, createFloor, updateFloor, deleteFloor } = require('../controllers/floorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Reading floor data is open to any logged-in role (customers see availability too).
router.get('/', protect, getFloors);
router.get('/:id', protect, getFloorById);

// Structural changes are manager/admin only.
router.post('/', protect, authorize('manager', 'admin'), createFloor);
router.put('/:id', protect, authorize('manager', 'admin'), updateFloor);
router.delete('/:id', protect, authorize('manager', 'admin'), deleteFloor);

module.exports = router;
