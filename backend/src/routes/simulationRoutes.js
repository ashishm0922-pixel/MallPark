// src/routes/simulationRoutes.js
const express = require('express');
const { startSimulation, stopSimulation, resetSimulation, getSimulationStatus } = require('../controllers/simulationController');
const { protect } = require('../middleware/authMiddleware');
const { requirePermission } = require('../middleware/permissionMiddleware');
const { PERMISSIONS } = require('../domain/permissions');

const router = express.Router();

// All simulation control is a SYSTEM_MANAGE action (manager/admin/org_admin/platform_admin - see domain/permissions.js).
router.get('/status', protect, requirePermission(PERMISSIONS.SYSTEM_MANAGE), getSimulationStatus);
router.post('/start', protect, requirePermission(PERMISSIONS.SYSTEM_MANAGE), startSimulation);
router.post('/stop', protect, requirePermission(PERMISSIONS.SYSTEM_MANAGE), stopSimulation);
router.post('/reset', protect, requirePermission(PERMISSIONS.SYSTEM_MANAGE), resetSimulation);

module.exports = router;
