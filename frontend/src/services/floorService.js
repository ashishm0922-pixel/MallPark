// src/services/floorService.js - wraps /api/floors/*
import api from './api';

export const getFloors = () => api.get('/floors').then((r) => r.data.floors);
export const getFloorById = (id) => api.get(`/floors/${id}`).then((r) => r.data.floor);
export const createFloor = (payload) => api.post('/floors', payload).then((r) => r.data.floor);
export const updateFloor = (id, payload) => api.put(`/floors/${id}`, payload).then((r) => r.data.floor);
export const deleteFloor = (id) => api.delete(`/floors/${id}`);
