// storage.js
// Simple localStorage-based data layer for MallPark (demo data persistence).
// On first run it loads the seed data from Data/parkingData.json, then all
// reads/writes happen against localStorage so changes persist on refresh.

import parkingDataSeed from '../Data/parkingData.json';

const SLOTS_KEY = 'mallpark_slots';
const HISTORY_KEY = 'mallpark_history';
const BILL_COUNTER_KEY = 'mallpark_bill_counter';

// Load seed data into localStorage if it isn't there yet
export function initStorage() {
  if (!localStorage.getItem(SLOTS_KEY)) {
    localStorage.setItem(SLOTS_KEY, JSON.stringify(parkingDataSeed.slots));
  }
  if (!localStorage.getItem(HISTORY_KEY)) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(parkingDataSeed.history));
  }
  if (!localStorage.getItem(BILL_COUNTER_KEY)) {
    localStorage.setItem(BILL_COUNTER_KEY, String(parkingDataSeed.billCounterStart));
  }
}

export function getSlots() {
  return JSON.parse(localStorage.getItem(SLOTS_KEY) || '[]');
}

export function saveSlots(slots) {
  localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
}

export function getHistory() {
  return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
}

export function addHistoryRecord(record) {
  const history = getHistory();
  history.push(record);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function getNextBillNumber() {
  let counter = parseInt(localStorage.getItem(BILL_COUNTER_KEY) || '1000', 10);
  counter += 1;
  localStorage.setItem(BILL_COUNTER_KEY, String(counter));
  return `MP-${counter}`;
}

// Reset all demo data back to the original seed (handy for testing)
export function resetAllData() {
  localStorage.removeItem(SLOTS_KEY);
  localStorage.removeItem(HISTORY_KEY);
  localStorage.removeItem(BILL_COUNTER_KEY);
  initStorage();
}
