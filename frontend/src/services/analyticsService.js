// src/services/analyticsService.js - wraps /api/analytics/*
// All four endpoints now nest their payload under `data` (the old flat
// getOverview shape was migrated to the standard envelope - see
// backend/src/controllers/analyticsController.js), so every export here
// unwraps `data` the same way.
import api from './api';

export const getOverview = () => api.get('/analytics/overview').then((r) => r.data);
export const getOccupancy = () => api.get('/analytics/occupancy').then((r) => r.data.occupancy);
export const getRevenue = (days = 7) => api.get(`/analytics/revenue?days=${days}`).then((r) => r.data.revenue);
export const getVehicleDistribution = () => api.get('/analytics/vehicles').then((r) => r.data.distribution);
