// src/services/userService.js - wraps /api/users/* (manager/admin only)
import api from './api';

export const getUsers = (role) => api.get(`/users${role ? `?role=${role}` : ''}`).then((r) => r.data.users);
export const getUserById = (id) => api.get(`/users/${id}`).then((r) => r.data.user);
export const updateUser = (id, payload) => api.put(`/users/${id}`, payload).then((r) => r.data.user);
export const deleteUser = (id) => api.delete(`/users/${id}`);
