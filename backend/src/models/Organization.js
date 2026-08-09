// src/models/Organization.js
// ----------------------------------------------------------------------------
// Top of the multi-tenant hierarchy (see docs/architecture/overview.md §3):
// Organization -> Mall -> Building -> Floor -> Zone -> ParkingSlot. An
// Organization can eventually own multiple malls (the platform's stated
// goal of "operate parking infrastructure for multiple malls"); for the
// current demo, exactly one is seeded.

const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Organization', organizationSchema);
