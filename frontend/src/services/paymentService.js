// src/services/paymentService.js - wraps /api/payments/*
import api from './api';

export const createPayment = (payload) => api.post('/payments', payload).then((r) => r.data.payment);
export const getPaymentById = (id) => api.get(`/payments/${id}`).then((r) => r.data.payment);
export const getPaymentsBySession = (sessionId) => api.get(`/payments/session/${sessionId}`).then((r) => r.data.payments);
