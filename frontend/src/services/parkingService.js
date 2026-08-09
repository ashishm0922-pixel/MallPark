// src/services/parkingService.js - wraps /api/parking/*
// Mirrors ParkingContext.jsx's local action names (assignVehicle, markExit,
// etc.) where sensible, so wiring these in later is a close match rather
// than inventing a different vocabulary.
//
// Every response is now nested under `data` (standard envelope, see
// backend/src/controllers/parkingController.js) - getSlotsByFloor used to be
// flat-shaped with no `data` wrapper under the old envelope; it's nested now
// like everything else. vehicleEntry/vehicleExit also used to return extra
// top-level convenience fields (slot/floor/vehicleNumber/duration/fee)
// alongside `data` - those now live under `data`/`data.receipt` and
// `meta.allocation` (entry's smart-allocation score breakdown) instead.
import api from './api';

export const getAllSlots = (query = {}) => api.get(`/parking${toQuery(query)}`).then((r) => r.data.slots);
export const getAvailableSlots = (query = {}) => api.get(`/parking/available${toQuery(query)}`).then((r) => r.data.slots);
export const getSlotsByFloor = (floorNumber) => api.get(`/parking/floor/${floorNumber}`).then((r) => r.data);
export const getSlotById = (slotId) => api.get(`/parking/${slotId}`).then((r) => r.data.slot);

export const vehicleEntry = (payload) => api.post('/parking/entry', payload).then((r) => ({ ...r.data, allocation: r.meta?.allocation }));
export const assignSpecificSlot = (payload) => api.post('/parking/assign', payload).then((r) => r.data);
export const updateSlot = (slotId, payload) => api.put(`/parking/${slotId}`, payload).then((r) => r.data.slot);
export const vehicleExit = (payload) => api.post('/parking/exit', payload).then((r) => r.data);

function toQuery(params) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  if (!entries.length) return '';
  return `?${new URLSearchParams(entries).toString()}`;
}
