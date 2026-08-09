// src/models/Mall.js
const mongoose = require('mongoose');

const mallSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    address: { type: String, trim: true },
    timezone: { type: String, default: 'Asia/Kolkata' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

mallSchema.index({ organizationId: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model('Mall', mallSchema);
