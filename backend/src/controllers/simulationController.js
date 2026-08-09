// src/controllers/simulationController.js
// ----------------------------------------------------------------------------
// Thin HTTP wrapper around simulation/sensorSimulator.js. Every action is
// scoped to the caller's own mall (req.mallId, set by tenantMiddleware) - a
// manager can only start/stop/reset their own mall's demo simulation, never
// another tenant's.

const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../domain/AppError');
const sensorSimulator = require('../simulation/sensorSimulator');

function requireMallId(req) {
  if (!req.mallId) {
    throw new AppError('MALL_NOT_RESOLVED', 'This account is not associated with a mall', 400);
  }
  return req.mallId;
}

// POST /api/v1/simulation/start  Body: { intervalMs? }
const startSimulation = asyncHandler(async (req, res) => {
  const mallId = requireMallId(req);
  const { intervalMs } = req.body || {};
  const status = sensorSimulator.start(mallId, intervalMs ? { intervalMs: Number(intervalMs) } : undefined);
  res.success({ simulation: status });
});

// POST /api/v1/simulation/stop
const stopSimulation = asyncHandler(async (req, res) => {
  const mallId = requireMallId(req);
  const status = sensorSimulator.stop(mallId);
  res.success({ simulation: status });
});

// POST /api/v1/simulation/reset
const resetSimulation = asyncHandler(async (req, res) => {
  const mallId = requireMallId(req);
  const result = await sensorSimulator.reset(mallId);
  res.success({ simulation: result });
});

// GET /api/v1/simulation/status
const getSimulationStatus = asyncHandler(async (req, res) => {
  const mallId = requireMallId(req);
  const status = sensorSimulator.getStatus(mallId);
  res.success({ simulation: status });
});

module.exports = { startSimulation, stopSimulation, resetSimulation, getSimulationStatus };
