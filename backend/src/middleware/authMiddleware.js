// middleware/authMiddleware.js
// ----------------------------------------------------------------------------
// `protect` verifies the Bearer JWT on the request, loads the corresponding
// user (minus password) from MongoDB, and attaches it to req.user so
// downstream controllers/roleMiddleware can use it. Any failure (missing
// header, invalid/expired token, user no longer exists) responds 401.

const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const { resolveTenant } = require('./tenantMiddleware');

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    throw new Error('Not authorized - no token provided');
  }

  const token = authHeader.split(' ')[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    res.status(401);
    throw new Error('Not authorized - invalid or expired token');
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error('Not authorized - user no longer exists');
  }

  req.user = user; // available to every route handler after this middleware
  resolveTenant(req, res, next); // sets req.mallId immediately after req.user, so every protected route gets it for free
});

module.exports = { protect };
