// src/controllers/userController.js
// ----------------------------------------------------------------------------
// Basic staff/user management for managers/admins - lists users, fetches one,
// updates role/details, deletes. Registration itself lives in
// authController.register (that's the public self-service path); these are
// the "manage other people's accounts" operations. Tenant-scoped: a mall's
// manager only sees/edits users stamped with that mall's mallId; a
// platform_admin (req.mallId === null) sees everyone.

const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../domain/AppError');
const User = require('../models/User');

// GET /api/v1/users (manager/admin)
const getUsers = asyncHandler(async (req, res) => {
  const filter = req.mallId ? { mallId: req.mallId } : {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.success({ count: users.length, users });
});

// GET /api/v1/users/:id (manager/admin)
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);
  res.success({ user });
});

// PUT /api/v1/users/:id (manager/admin)
const updateUser = asyncHandler(async (req, res) => {
  const { name, phone, role, avatarColor } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatarColor !== undefined) user.avatarColor = avatarColor;
  if (role !== undefined) user.role = role;
  await user.save();
  res.success({ user });
});

// DELETE /api/v1/users/:id (admin only)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('USER_NOT_FOUND', 'User not found', 404);
  await user.deleteOne();
  res.success({});
});

module.exports = { getUsers, getUserById, updateUser, deleteUser };
