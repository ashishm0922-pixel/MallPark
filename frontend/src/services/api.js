// src/services/api.js
// ----------------------------------------------------------------------------
// Thin fetch wrapper for the MallPark backend (see /backend). Uses the
// browser's built-in fetch (no axios) since the rest of this project has no
// HTTP client dependency at all - adding one just for this would violate the
// "don't introduce unnecessary libraries" rule.
//
// Every backend response now follows the standard envelope (§29 of the
// enterprise architecture pass - see backend/src/middleware/requestContext.js
// and errorMiddleware.js): success is `{ success: true, data, meta }`,
// failure is `{ success: false, error: { code, message }, requestId }`. This
// wrapper resolves with the WHOLE parsed body on success (most services then
// do `.then(r => r.data.thing)`) and throws a plain Error with the backend's
// message on failure, so callers can use a normal try/catch. A couple of
// endpoints (/parking/floor/:n) used to return flat top-level fields
// alongside `data` under the old envelope - those are now nested under
// `data` too, so callers read `r.data.slots` etc. consistently everywhere.
//
// The token is stored under its own localStorage key (STORAGE_KEYS.API_TOKEN)
// - deliberately separate from STORAGE_KEYS.AUTH, which is the existing local
// "session" object AuthContext already persisted before this backend existed.

import { STORAGE_KEYS } from '../constants';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function getToken() {
  try {
    return localStorage.getItem(STORAGE_KEYS.API_TOKEN);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(STORAGE_KEYS.API_TOKEN, token);
    else localStorage.removeItem(STORAGE_KEYS.API_TOKEN);
  } catch {
    // localStorage can throw in private-browsing/storage-full edge cases -
    // the app still works, it just won't persist the token across reloads.
  }
}

/**
 * Core request helper. `path` is relative to BASE_URL (e.g. '/auth/login').
 * Automatically attaches the JWT (if any) and JSON-encodes a plain object
 * body. Throws on network failure, non-2xx status, or `{ success: false }`.
 */
async function request(path, { method = 'GET', body, headers, ...rest } = {}) {
  const token = getToken();

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
      ...rest,
    });
  } catch (err) {
    // fetch itself rejects on network-level failures (backend not running,
    // no internet, CORS block before a response is even received).
    throw new Error('Could not reach the MallPark API. Is the backend running?');
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON response (e.g. a proxy error page) - fall through, payload stays null.
  }

  if (!response.ok || payload?.success === false) {
    // New envelope nests the message under error.message; payload?.message
    // is kept as a fallback in case an older/unmigrated endpoint responds
    // before backend/src's rollout is fully complete.
    throw new Error(payload?.error?.message || payload?.message || `Request failed with status ${response.status}`);
  }

  return payload;
}

const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export default api;
