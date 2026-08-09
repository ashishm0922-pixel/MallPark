// src/services/vehicleService.js - wraps /api/vehicles/*
import api from './api';

export const searchVehicles = (search) => api.get(`/vehicles${search ? `?search=${encodeURIComponent(search)}` : ''}`).then((r) => r.data.vehicles);
export const getVehicleByNumber = (vehicleNumber) => api.get(`/vehicles/${vehicleNumber}`).then((r) => r.data);
