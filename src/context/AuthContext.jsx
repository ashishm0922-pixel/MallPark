import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import usersSeed from '../data/users.json';
import { loadState, saveState, clearState } from '../utils/storage';
import { STORAGE_KEYS } from '../constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadState(STORAGE_KEYS.AUTH, null));

  const login = useCallback((username, password, role) => {
    const match = usersSeed.find(
      (u) => u.role === role && u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );
    if (!match) {
      return { success: false, message: 'Invalid credentials. Try the demo credentials shown below.' };
    }
    const session = { id: match.id, name: match.name, username: match.username, role: match.role, avatarColor: match.avatarColor };
    setUser(session);
    saveState(STORAGE_KEYS.AUTH, session);
    return { success: true };
  }, []);

  const loginAsGuestCustomer = useCallback(() => {
    const guest = usersSeed.find((u) => u.role === 'customer');
    const session = { id: guest.id, name: guest.name, username: guest.username, role: guest.role, avatarColor: guest.avatarColor };
    setUser(session);
    saveState(STORAGE_KEYS.AUTH, session);
    return session;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    clearState(STORAGE_KEYS.AUTH);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, logout, loginAsGuestCustomer }),
    [user, login, logout, loginAsGuestCustomer]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
