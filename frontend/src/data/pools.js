// ============================================================================
// data/pools.js
// ----------------------------------------------------------------------------
// Reference pools used to generate realistic mock data across the app.
// Since Smartpark has no backend/database, "vehicles" and their owners
// are entirely fictional and generated on the fly by randomly combining
// entries from these lists (Indian names, car makes/models by vehicle type,
// state codes for license plates, fake phone numbers).
//
// WHERE IT'S USED: data/parkingSeed.js (seeding the initial mock vehicles)
// and context/ParkingContext.jsx (generating a vehicle when staff assign or
// reserve a slot without manually typing in every field).
// ============================================================================

// Pool of realistic Indian first+last names, randomly assigned to generated vehicle owners.
export const OWNER_NAMES = [
  'Aarav Sharma', 'Vivaan Mehta', 'Aditya Rao', 'Vihaan Gupta', 'Arjun Nair',
  'Sai Reddy', 'Reyansh Kapoor', 'Krishna Iyer', 'Ishaan Bose', 'Rohan Verma',
  'Ananya Singh', 'Diya Patel', 'Saanvi Joshi', 'Myra Chatterjee', 'Aadhya Menon',
  'Kiara Malhotra', 'Anika Desai', 'Riya Kulkarni', 'Priya Bhatt', 'Neha Pillai',
  'Karan Chopra', 'Siddharth Rana', 'Yash Agarwal', 'Devansh Thakur', 'Om Trivedi',
  'Naina Sethi', 'Ira Bansal', 'Zara Khan', 'Aryan Chauhan', 'Kabir Saxena',
];

// Realistic car/bike model names grouped by vehicle type, so a generated
// "SUV" gets an SUV-appropriate model instead of a random mismatch.
export const VEHICLE_MAKES = {
  Sedan: ['Honda City', 'Hyundai Verna', 'Skoda Slavia', 'Maruti Ciaz'],
  SUV: ['Hyundai Creta', 'Kia Seltos', 'Tata Harrier', 'Mahindra XUV700', 'Toyota Fortuner'],
  Hatchback: ['Maruti Swift', 'Hyundai i20', 'Tata Altroz', 'Baleno'],
  Bike: ['Royal Enfield Classic', 'Honda Activa', 'TVS Apache', 'Yamaha R15'],
  Luxury: ['BMW 5 Series', 'Mercedes C-Class', 'Audi A6', 'Jaguar XF'],
  EV: ['Tata Nexon EV', 'MG ZS EV', 'Hyundai Ioniq 5', 'Tata Tiago EV'],
  Cycle: ['Hero Sprint', 'BSA Ladybird', 'Firefox Bikes', 'Btwin Rockrider', 'Mongoose Switchback'],
};

// Indian state codes used as the first two letters of a generated license plate.
const STATE_CODES = ['MH', 'KA', 'DL', 'TN', 'GJ', 'UP', 'RJ', 'WB'];

/**
 * Builds a fake but Indian-format-looking license plate, e.g. "MH12 AB 4521":
 * state code + 2-digit RTO code + 2 random letters + 4 random digits.
 */
export function randomVehicleNumber() {
  const state = STATE_CODES[Math.floor(Math.random() * STATE_CODES.length)];
  const rto = String(Math.floor(Math.random() * 60) + 1).padStart(2, '0');
  const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) +
    String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const digits = Math.floor(Math.random() * 9000) + 1000;
  return `${state}${rto} ${letters} ${digits}`;
}

/** Picks a random owner name from OWNER_NAMES. */
export function randomOwnerName() {
  return OWNER_NAMES[Math.floor(Math.random() * OWNER_NAMES.length)];
}

/** Picks a random model name appropriate for the given vehicle type; defaults to the Sedan list if the type is unrecognized. */
export function randomModelFor(type) {
  const list = VEHICLE_MAKES[type] || VEHICLE_MAKES.Sedan;
  return list[Math.floor(Math.random() * list.length)];
}

/** Generates a fake Indian-format phone number, e.g. "+91 12345 67890". */
export function randomPhone() {
  return `+91 ${Math.floor(Math.random() * 90000 + 10000)}${Math.floor(Math.random() * 90000 + 10000)}`;
}
