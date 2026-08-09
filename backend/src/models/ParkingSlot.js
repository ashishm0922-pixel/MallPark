// src/models/ParkingSlot.js
// ----------------------------------------------------------------------------
// One document per physical parking bay. `floorNumber`/`mallId` are
// intentionally duplicated alongside `floorId` (a deliberate denormalization
// - see docs/architecture/overview.md §3) so the very common "give me all
// slots on floor 2 of this mall" query and tenant-isolation checks don't
// need a populate()/join.
//
// `status` now uses the full six-value set from
// src/domain/parkingSlotStateMachine.js (added: maintenance, blocked,
// out_of_service - previously only available/occupied/reserved/maintenance
// existed). Every write to `status` should go through
// parkingSlotStateMachine.assertTransition() first.

const mongoose = require('mongoose');
const { STATUS } = require('../domain/parkingSlotStateMachine');

const parkingSlotSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    mallId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mall', required: true },
    zoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone', default: null },
    slotNumber: { type: String, required: true }, // e.g. "A1", "B17" - unique per floor, not globally
    floorId: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingFloor', required: true },
    floorNumber: { type: Number, required: true },
    row: { type: String, default: null }, // e.g. "A" - used by the allocation engine's distance scoring
    number: { type: Number, default: null }, // position within the row - same purpose
    vehicleType: { type: String, enum: ['car', 'bike', 'EV', 'cycle', 'accessible'], default: 'car' },
    status: { type: String, enum: Object.values(STATUS), default: STATUS.AVAILABLE },
    vehicleNumber: { type: String, default: null, trim: true, uppercase: true },
    isReserved: { type: Boolean, default: false },
    reservedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    occupiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// A slot number only needs to be unique within its own floor (every floor
// has an "A1"), so the unique index is compound, not on slotNumber alone.
parkingSlotSchema.index({ floorId: 1, slotNumber: 1 }, { unique: true });
// Speeds up the two most common list queries: "every slot in this mall" and
// "every slot in this mall with this status" (§27).
parkingSlotSchema.index({ mallId: 1, status: 1 });

module.exports = mongoose.model('ParkingSlot', parkingSlotSchema);
