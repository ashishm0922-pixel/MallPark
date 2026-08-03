// Reference pools used to generate realistic mock data across the app.

export const OWNER_NAMES = [
  'Aarav Sharma', 'Vivaan Mehta', 'Aditya Rao', 'Vihaan Gupta', 'Arjun Nair',
  'Sai Reddy', 'Reyansh Kapoor', 'Krishna Iyer', 'Ishaan Bose', 'Rohan Verma',
  'Ananya Singh', 'Diya Patel', 'Saanvi Joshi', 'Myra Chatterjee', 'Aadhya Menon',
  'Kiara Malhotra', 'Anika Desai', 'Riya Kulkarni', 'Priya Bhatt', 'Neha Pillai',
  'Karan Chopra', 'Siddharth Rana', 'Yash Agarwal', 'Devansh Thakur', 'Om Trivedi',
  'Naina Sethi', 'Ira Bansal', 'Zara Khan', 'Aryan Chauhan', 'Kabir Saxena',
];

export const VEHICLE_MAKES = {
  Sedan: ['Honda City', 'Hyundai Verna', 'Skoda Slavia', 'Maruti Ciaz'],
  SUV: ['Hyundai Creta', 'Kia Seltos', 'Tata Harrier', 'Mahindra XUV700', 'Toyota Fortuner'],
  Hatchback: ['Maruti Swift', 'Hyundai i20', 'Tata Altroz', 'Baleno'],
  Bike: ['Royal Enfield Classic', 'Honda Activa', 'TVS Apache', 'Yamaha R15'],
  Luxury: ['BMW 5 Series', 'Mercedes C-Class', 'Audi A6', 'Jaguar XF'],
  EV: ['Tata Nexon EV', 'MG ZS EV', 'Hyundai Ioniq 5', 'Tata Tiago EV'],
};

const STATE_CODES = ['MH', 'KA', 'DL', 'TN', 'GJ', 'UP', 'RJ', 'WB'];

export function randomVehicleNumber() {
  const state = STATE_CODES[Math.floor(Math.random() * STATE_CODES.length)];
  const rto = String(Math.floor(Math.random() * 60) + 1).padStart(2, '0');
  const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) +
    String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const digits = Math.floor(Math.random() * 9000) + 1000;
  return `${state}${rto} ${letters} ${digits}`;
}

export function randomOwnerName() {
  return OWNER_NAMES[Math.floor(Math.random() * OWNER_NAMES.length)];
}

export function randomModelFor(type) {
  const list = VEHICLE_MAKES[type] || VEHICLE_MAKES.Sedan;
  return list[Math.floor(Math.random() * list.length)];
}

export function randomPhone() {
  return `+91 ${Math.floor(Math.random() * 90000 + 10000)}${Math.floor(Math.random() * 90000 + 10000)}`;
}
