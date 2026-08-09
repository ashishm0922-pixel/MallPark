// src/services/reservationService.js - wraps /api/reservations/*
import api from './api';

export const createReservation = (payload) => api.post('/reservations', payload).then((r) => r.data.reservation);
export const getMyReservations = () => api.get('/reservations/my').then((r) => r.data.reservations);
export const getReservationById = (id) => api.get(`/reservations/${id}`).then((r) => r.data.reservation);
export const cancelReservation = (id) => api.put(`/reservations/${id}/cancel`).then((r) => r.data.reservation);
