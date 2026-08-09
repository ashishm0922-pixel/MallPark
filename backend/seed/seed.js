// seed/seed.js
// ----------------------------------------------------------------------------
// Populates (or wipes, with --destroy) the database for demo/dev purposes.
// Run with: npm run seed   (or: npm run seed:destroy)
//
// Generates everything through loops rather than 400 hand-written objects:
//   - 4 floors x 100 slots (car/bike/EV mix)
//   - demo users - SAME username/password/role as the existing frontend's
//     hard-coded src/data/users.json, so the demo credentials shown on the
//     login screen keep working once the frontend is wired to this API
//   - a batch of active sessions (occupying some slots "right now")
//   - a batch of completed sessions (today + a few previous days, so
//     analytics revenue/occupancy-trend endpoints have real numbers)
//   - a few sample reservations

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');

const Organization = require('../src/models/Organization');
const Mall = require('../src/models/Mall');
const Building = require('../src/models/Building');
const User = require('../src/models/User');
const ParkingFloor = require('../src/models/ParkingFloor');
const ParkingSlot = require('../src/models/ParkingSlot');
const Vehicle = require('../src/models/Vehicle');
const ParkingSession = require('../src/models/ParkingSession');
const Reservation = require('../src/models/Reservation');
const Payment = require('../src/models/Payment');

const FLOORS = [
  { floorNumber: 0, name: 'Ground Floor' },
  { floorNumber: 1, name: 'Level P1' },
  { floorNumber: 2, name: 'Level P2' },
  { floorNumber: 3, name: 'Level P3' },
];
const SLOTS_PER_FLOOR = 100;
const ROWS = ['A', 'B', 'C', 'D'];

// Same demo accounts the existing frontend already advertises on its login
// screen (src/components/landing/HeroLoginPanel.jsx's ROLE_TABS hints) -
// keeping username/password identical means the frontend's visible hints
// stay true once auth is wired to this real backend.
const DEMO_USERS = [
  { name: 'Vikram Singh', username: 'manager', email: 'manager@mallpark.com', password: 'manager123', role: 'manager', avatarColor: '#EF4444' },
  { name: 'Rahul Deshmukh', username: 'rahul', email: 'rahul@mallpark.com', password: 'rahul1234', role: 'employee', avatarColor: '#3B82F6' },
  { name: 'Priya Kulkarni', username: 'priya', email: 'priya@mallpark.com', password: 'priya1234', role: 'employee', avatarColor: '#10B981' },
  { name: 'Guest Customer', username: 'customer', email: 'customer@mallpark.com', password: 'customer123', role: 'customer', avatarColor: '#10B981' },
  { name: 'System Admin', username: 'admin', email: 'admin@mallpark.com', password: 'admin1234', role: 'admin', avatarColor: '#A855F7' },
];

const SAMPLE_OWNERS = ['Aarav Sharma', 'Ishita Patel', 'Rohan Mehta', 'Ananya Iyer', 'Kabir Nair', 'Diya Reddy', 'Vivaan Rao', 'Myra Joshi'];
function randomVehicleNumber() {
  const states = ['MH', 'DL', 'KA', 'TN'];
  const state = states[Math.floor(Math.random() * states.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(65 + Math.floor(Math.random() * 26));
  return `${state}${Math.floor(10 + Math.random() * 89)}${letters}${num}`;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function destroy() {
  await Promise.all([
    Organization.deleteMany({}),
    Mall.deleteMany({}),
    Building.deleteMany({}),
    User.deleteMany({}),
    ParkingFloor.deleteMany({}),
    ParkingSlot.deleteMany({}),
    Vehicle.deleteMany({}),
    ParkingSession.deleteMany({}),
    Reservation.deleteMany({}),
    Payment.deleteMany({}),
  ]);
  console.log('All MallPark collections cleared.');
}

async function seed() {
  await destroy(); // idempotent: always start from a clean slate

  // ---- Tenant hierarchy (§3) ------------------------------------------------
  // Exactly one Organization -> one Mall -> one Building for the demo; every
  // floor/slot/staff-user below is stamped with these ids so tenant-scoped
  // queries (tenantMiddleware.resolveTenant) work immediately after seeding.
  const organization = await Organization.create({ name: 'MallPark Demo Group', slug: 'mallpark-demo' });
  const mall = await Mall.create({
    organizationId: organization._id,
    name: 'MallPark Central',
    slug: 'mallpark-central',
    address: '1 Central Avenue',
  });
  const building = await Building.create({ organizationId: organization._id, mallId: mall._id, name: 'Main Building' });
  console.log(`Seeded organization "${organization.name}" > mall "${mall.name}" > building "${building.name}".`);

  // ---- Users --------------------------------------------------------------
  // Created one at a time (not insertMany) so each document's pre('save')
  // password-hashing hook actually runs. Staff roles (employee/manager/admin)
  // get organizationId+mallId stamped so req.mallId resolves for them.
  const STAFF_ROLES = ['employee', 'manager', 'admin', 'organization_admin'];
  const users = [];
  for (const u of DEMO_USERS) {
    const tenantFields = STAFF_ROLES.includes(u.role)
      ? { organizationId: organization._id, mallId: mall._id }
      : {};
    users.push(await User.create({ ...u, ...tenantFields }));
  }
  const employees = users.filter((u) => u.role === 'employee' || u.role === 'manager');
  const customer = users.find((u) => u.role === 'customer');
  console.log(`Seeded ${users.length} users.`);

  // ---- Floors + slots -------------------------------------------------------
  let totalSlotsCreated = 0;
  for (const floorDef of FLOORS) {
    const floor = await ParkingFloor.create({
      organizationId: organization._id,
      mallId: mall._id,
      buildingId: building._id,
      floorNumber: floorDef.floorNumber,
      name: floorDef.name,
      totalSlots: SLOTS_PER_FLOOR,
      availableSlots: SLOTS_PER_FLOOR,
      occupiedSlots: 0,
      reservedSlots: 0,
    });

    const perRow = SLOTS_PER_FLOOR / ROWS.length; // 25
    const slotDocs = [];
    let n = 0;
    for (const row of ROWS) {
      for (let i = 1; i <= perRow; i += 1) {
        n += 1;
        // Realistic mix generated by position, not randomness: every 12th
        // slot is EV, every 9th is a bike bay, everything else is a car slot -
        // same approach floorController.createFloor uses for consistency.
        const vehicleType = n % 12 === 0 ? 'EV' : n % 9 === 0 ? 'bike' : 'car';
        slotDocs.push({
          organizationId: organization._id,
          mallId: mall._id,
          slotNumber: `${row}${i}`,
          floorId: floor._id,
          floorNumber: floor.floorNumber,
          row,
          number: i,
          vehicleType,
        });
      }
    }
    await ParkingSlot.insertMany(slotDocs);
    totalSlotsCreated += slotDocs.length;
    console.log(`Floor ${floor.floorNumber} (${floor.name}): ${slotDocs.length} slots created.`);
  }
  console.log(`Total slots created: ${totalSlotsCreated}.`);

  // ---- Occupy a realistic ~35% of slots with active sessions -----------------
  const allSlots = await ParkingSlot.find();
  const shuffled = [...allSlots].sort(() => Math.random() - 0.5);
  const occupyCount = Math.round(allSlots.length * 0.35);
  const reserveCount = Math.round(allSlots.length * 0.06);

  const toOccupy = shuffled.slice(0, occupyCount);
  const toReserve = shuffled.slice(occupyCount, occupyCount + reserveCount);

  for (const slot of toOccupy) {
    const vehicleNumber = randomVehicleNumber();
    const owner = pick(SAMPLE_OWNERS);
    const hoursAgo = Math.random() * 5; // parked sometime in the last 5 hours
    const entryTime = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

    await Vehicle.create({ vehicleNumber, vehicleType: slot.vehicleType, owner, phone: `9${Math.floor(100000000 + Math.random() * 899999999)}` });
    await ParkingSession.create({ vehicleNumber, slotId: slot._id, floorId: slot.floorId, entryTime, status: 'active' });
    slot.status = 'occupied';
    slot.vehicleNumber = vehicleNumber;
    slot.occupiedAt = entryTime;
    await slot.save();
  }

  for (const slot of toReserve) {
    const vehicleNumber = randomVehicleNumber();
    const start = new Date(Date.now() + Math.random() * 4 * 60 * 60 * 1000); // starts within next 4h
    const end = new Date(start.getTime() + (1 + Math.random() * 3) * 60 * 60 * 1000); // 1-4h window
    await Reservation.create({
      userId: customer._id,
      vehicleNumber,
      slotId: slot._id,
      floorId: slot.floorId,
      startTime: start,
      endTime: end,
      status: 'confirmed',
    });
    slot.status = 'reserved';
    slot.isReserved = true;
    slot.reservedBy = customer._id;
    await slot.save();
  }
  console.log(`Occupied ${toOccupy.length} slots, reserved ${toReserve.length} slots.`);

  // ---- Completed sessions (history) for the last few days, so analytics
  // (revenue/vehiclesToday/avg duration) has real numbers immediately ----------
  const calculateParkingFee = require('../src/utils/calculateParkingFee');
  let completedCount = 0;
  for (let dayOffset = 0; dayOffset < 4; dayOffset += 1) {
    const sessionsThatDay = dayOffset === 0 ? 18 : 12; // more activity "today"
    for (let i = 0; i < sessionsThatDay; i += 1) {
      const slot = pick(allSlots);
      const vehicleNumber = randomVehicleNumber();
      const owner = pick(SAMPLE_OWNERS);
      const dayStart = new Date();
      dayStart.setDate(dayStart.getDate() - dayOffset);
      dayStart.setHours(8 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60), 0, 0);
      const durationMins = 30 + Math.floor(Math.random() * 220);
      const exitTime = new Date(dayStart.getTime() + durationMins * 60000);
      const { fee } = calculateParkingFee(dayStart, exitTime, slot.vehicleType.toLowerCase());

      await Vehicle.findOneAndUpdate(
        { vehicleNumber },
        { $setOnInsert: { vehicleType: slot.vehicleType, owner } },
        { upsert: true }
      );
      await ParkingSession.create({
        vehicleNumber,
        slotId: slot._id,
        floorId: slot.floorId,
        entryTime: dayStart,
        exitTime,
        duration: durationMins,
        fee,
        status: 'completed',
      });
      completedCount += 1;
    }
  }
  console.log(`Seeded ${completedCount} completed (historical) parking sessions.`);

  // ---- Recalculate floor counters from the real slot statuses ----------------
  for (const floorDef of FLOORS) {
    const floor = await ParkingFloor.findOne({ floorNumber: floorDef.floorNumber });
    const [total, occupied, reserved] = await Promise.all([
      ParkingSlot.countDocuments({ floorId: floor._id }),
      ParkingSlot.countDocuments({ floorId: floor._id, status: 'occupied' }),
      ParkingSlot.countDocuments({ floorId: floor._id, status: 'reserved' }),
    ]);
    floor.totalSlots = total;
    floor.occupiedSlots = occupied;
    floor.reservedSlots = reserved;
    floor.availableSlots = total - occupied - reserved;
    await floor.save();
  }

  console.log('\nSeed complete. Demo accounts (username / password / role):');
  DEMO_USERS.forEach((u) => console.log(`  ${u.username} / ${u.password} / ${u.role}`));
}

async function run() {
  await connectDB();
  try {
    if (process.argv.includes('--destroy')) {
      await destroy();
    } else {
      await seed();
    }
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
