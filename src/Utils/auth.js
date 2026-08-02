// auth.js
// Very simple username/password auth using localStorage as the session store.
// Users are defined in Data/users.json for this demo.

import usersData from '../Data/users.json';

const SESSION_KEY = 'mallpark_session';

export function loginUser(username, password) {
  const user = usersData.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) return null;

  const session = {
    username: user.username,
    name: user.name,
    role: user.role,
    loginTime: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser() {
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function isAuthenticated() {
  return !!getCurrentUser();
}
