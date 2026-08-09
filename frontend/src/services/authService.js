// src/services/authService.js
// ----------------------------------------------------------------------------
// Thin wrapper around the backend's /api/auth/* endpoints. Used by
// context/AuthContext.jsx.

import api, { setToken } from './api';

export async function register({ name, username, email, password, phone, role }) {
  const res = await api.post('/auth/register', { name, username, email, password, phone, role });
  setToken(res.data.token);
  return res.data.user;
}

export async function login(username, password) {
  const res = await api.post('/auth/login', { username, password });
  setToken(res.data.token);
  return res.data.user;
}

export async function fetchMe() {
  const res = await api.get('/auth/me');
  return res.data.user;
}

export function logout() {
  setToken(null);
}
