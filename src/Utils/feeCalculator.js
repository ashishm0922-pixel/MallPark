// feeCalculator.js
// Handles all parking duration and fee calculations for MallPark.
// Pricing rule: First hour = Rs.40, every additional hour (or part of it) = Rs.30

// Calculate how long a vehicle has been parked (or was parked)
export function calculateDuration(arrivalTime, exitTime) {
  const arrival = new Date(arrivalTime);
  const exit = new Date(exitTime);
  const diffMs = Math.max(exit - arrival, 60000); // minimum 1 minute
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return {
    totalMinutes,
    hours,
    minutes,
    label: `${hours}h ${minutes}m`,
  };
}

// Calculate parking fee based on duration
export function calculateFee(arrivalTime, exitTime) {
  const { totalMinutes } = calculateDuration(arrivalTime, exitTime);
  const billableHours = Math.max(1, Math.ceil(totalMinutes / 60));
  let amount = 40; // first hour
  if (billableHours > 1) {
    amount += (billableHours - 1) * 30; // every additional hour
  }
  return { billableHours, amount };
}
