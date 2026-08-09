// src/models/Building.js
// Most malls have exactly one building - modeled anyway so a mall with an
// annex/second tower isn't a special case later (see docs/architecture/overview.md §3).
const mongoose = require('mongoose');

const buildingSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    mallId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mall', required: true },
    name: { type: String, required: true, trim: true, default: 'Main Building' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Building', buildingSchema);
