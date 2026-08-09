// utils/calculateParkingFee.js
// ----------------------------------------------------------------------------
// Single source of truth for parking fee math, mirroring the same formula
// the existing frontend already uses (src/utils/format.js's calculateFee) so
// numbers agree whether they came from the old local engine or this API:
// first hour (or any part of it) = FIRST_HOUR_RATE, every additional hour
// (or part of it) = ADDITIONAL_HOUR_RATE. Rates are read from env so pricing
// can change without touching controller code. Cycles are free, matching the
// frontend's existing "free cycle parking" rule.

function calculateParkingFee(entryTime, exitTime = new Date(), vehicleType = 'car') {
  if (vehicleType === 'cycle') return { durationMins: minutesBetween(entryTime, exitTime), fee: 0 };

  const durationMins = minutesBetween(entryTime, exitTime);
  const firstHourRate = Number(process.env.FIRST_HOUR_RATE || 40);
  const additionalHourRate = Number(process.env.ADDITIONAL_HOUR_RATE || 30);

  const hours = Math.max(1, Math.ceil(durationMins / 60)); // at least 1 hour is always charged
  const fee = hours <= 1 ? firstHourRate : firstHourRate + (hours - 1) * additionalHourRate;

  return { durationMins, fee };
}

function minutesBetween(start, end) {
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  return Math.max(0, Math.floor((endMs - startMs) / 60000));
}

module.exports = calculateParkingFee;
