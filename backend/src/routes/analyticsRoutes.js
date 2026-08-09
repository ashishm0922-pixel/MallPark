const express = require('express');
const { getOverview, getOccupancy, getRevenue, getVehicleDistribution } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Manager/admin dashboard data - employees can also view (useful context on
// shift), customers cannot.
router.use(protect, authorize('employee', 'manager', 'admin'));

router.get('/overview', getOverview);
router.get('/occupancy', getOccupancy);
router.get('/revenue', getRevenue);
router.get('/vehicles', getVehicleDistribution);

module.exports = router;
