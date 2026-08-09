// src/app.js
// ----------------------------------------------------------------------------
// Express app assembly - middleware, route mounting, error handling. No
// listen()/DB-connect here (that's server.js's job) so this file can be
// required directly by tests later without opening a real port.

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const requestContext = require('./middleware/requestContext');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const floorRoutes = require('./routes/floorRoutes');
const parkingRoutes = require('./routes/parkingRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const simulationRoutes = require('./routes/simulationRoutes');

const app = express();

// ---- Core middleware --------------------------------------------------------
const allowedOrigins = (process.env.CORS_ORIGIN || '*').split(',').map((o) => o.trim());
app.use(
  cors({
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(requestContext);

// Zero-trust baseline rate limit (§ security) - generous enough not to
// interfere with normal demo/dev use, present so the control actually exists.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests, please try again shortly.' } },
});
app.use('/api', apiLimiter);

// ---- Health check ------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'MallPark API is running', requestId: req.requestId });
});

// ---- Routes -------------------------------------------------------------
// Mounted under both /api/v1 (the new standard, §29) and bare /api (kept as
// an alias so the existing frontend src/services/*.js - built against /api
// in the earlier phase - keeps working without a synchronized redeploy).
const router = express.Router();
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/floors', floorRoutes);
router.use('/parking', parkingRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/reservations', reservationRoutes);
router.use('/payments', paymentRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/simulation', simulationRoutes);

app.use('/api/v1', router);
app.use('/api', router);

// ---- Error handling (must be registered last) --------------------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
