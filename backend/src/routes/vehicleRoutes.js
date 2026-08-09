const express = require('express');
const { getVehicles, getVehicleByNumber } = require('../controllers/vehicleController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getVehicles);
router.get('/:vehicleNumber', protect, getVehicleByNumber);

module.exports = router;
