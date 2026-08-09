// models/User.js
// ----------------------------------------------------------------------------
// Staff and customer accounts. Has BOTH `username` and `email`: the existing
// MallPark frontend's login form collects a username (see
// src/components/landing/HeroLoginPanel.jsx), so login stays username-based
// to match the UI exactly, while `email` is still stored/unique as a real
// production user model would have (and is available for future use).
// Passwords are hashed with bcrypt in a pre-save hook - never stored plain,
// never returned in API responses (see toJSON below + controllers' .select()).

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Canonical stored roles - kept as the original 4 ('employee'/'manager' the
// existing frontend's login tabs literally send) PLUS two new tiers added
// this phase for cross-mall/cross-organization operators. 'admin' is treated
// as an organization-level admin for this phase (see
// src/domain/permissions.js for the exact permission set each role gets);
// 'platform_admin' is a new top tier for someone operating MallPark itself
// across multiple customer organizations.
const ROLES = ['customer', 'employee', 'manager', 'admin', 'organization_admin', 'platform_admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    username: { type: String, required: [true, 'Username is required'], unique: true, trim: true, lowercase: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
    phone: { type: String, trim: true },
    role: { type: String, enum: ROLES, default: 'customer' },
    avatarColor: { type: String, default: '#3B82F6' },
    // Tenant scoping (§3/§4): null for customer/platform_admin (a customer
    // isn't tied to one mall; a platform_admin operates across all of them).
    // Required in practice for employee/manager/admin/organization_admin -
    // enforced in the controller, not the schema, so seeding/migration
    // scripts aren't blocked by a hard schema constraint.
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
    mallId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mall', default: null },
    // Account-locking (§5): failed login attempts + lock expiry, checked by authController.
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
  },
  { timestamps: true } // adds createdAt/updatedAt automatically
);

// Hash the password whenever it's set/changed - never on every save (e.g. a
// profile edit that doesn't touch the password shouldn't re-hash it).
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method used by authController.login to check a submitted password
// against the stored hash.
userSchema.methods.matchPassword = function matchPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Extra safety net: even if a query forgets `.select('-password')`, this
// strips the password (and Mongo's internal __v) from any JSON response.
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
