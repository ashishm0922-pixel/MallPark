// src/controllers/authController.js
// ----------------------------------------------------------------------------
// register / login / me. Login is username-based (not email) to match the
// existing frontend login form exactly (see src/components/landing/
// HeroLoginPanel.jsx) - see models/User.js's comment for why both fields exist.
// Migrated this phase to AppError/res.success() (§29) - response SHAPE under
// `data` is unchanged (`{ token, user }` / `{ user }`), so authService.js on
// the frontend needed no changes.

const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../domain/AppError');
const generateToken = require('../utils/generateToken');
const User = require('../models/User');

// POST /api/v1/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, username, email, password, phone, role } = req.body;

  if (!name || !username || !email || !password) {
    throw new AppError('VALIDATION_ERROR', 'name, username, email and password are all required', 400);
  }

  const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }] });
  if (existing) {
    throw new AppError('USER_EXISTS', 'A user with that email or username already exists', 400);
  }

  // Only allow self-registering as customer/employee - manager/admin accounts
  // should be provisioned deliberately (by the seed script or another admin),
  // not created by anyone who hits this public endpoint.
  const safeRole = ['customer', 'employee'].includes(role) ? role : 'customer';

  const user = await User.create({ name, username, email, password, phone, role: safeRole });

  res.status(201).json({
    success: true,
    data: { token: generateToken(user._id, user.role), user: publicUser(user) },
    meta: {},
  });
});

// POST /api/v1/auth/login
// Body: { username, password }
// Account-locking (§5): 5 failed attempts locks the account for 15 minutes -
// checked before password comparison, reset on success.
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) throw new AppError('VALIDATION_ERROR', 'username and password are required', 400);

  const user = await User.findOne({ username: username.toLowerCase().trim() }).select('+password');
  if (!user) throw new AppError('INVALID_CREDENTIALS', 'Invalid username or password', 401);

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const minutesLeft = Math.ceil((user.lockedUntil - Date.now()) / 60000);
    throw new AppError('ACCOUNT_LOCKED', `Too many failed attempts - try again in ${minutesLeft} minute(s)`, 423);
  }

  const passwordMatches = await user.matchPassword(password);
  if (!passwordMatches) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
      user.failedLoginAttempts = 0;
    }
    await user.save();
    throw new AppError('INVALID_CREDENTIALS', 'Invalid username or password', 401);
  }

  if (user.failedLoginAttempts || user.lockedUntil) {
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    await user.save();
  }

  res.json({ success: true, data: { token: generateToken(user._id, user.role), user: publicUser(user) }, meta: {} });
});

// GET /api/v1/auth/me (protected)
const me = asyncHandler(async (req, res) => {
  res.success({ user: publicUser(req.user) });
});

// Trims a Mongoose User document down to exactly what the frontend's
// AuthContext session object needs - matches the existing shape
// { id, name, username, role, avatarColor } used throughout the app, plus email.
function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    avatarColor: user.avatarColor,
    organizationId: user.organizationId || null,
    mallId: user.mallId || null,
  };
}

module.exports = { register, login, me };
