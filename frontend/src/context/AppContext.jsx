import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getBackendStatus, subscribeBackendStatus } from '../utils/api';

const AppContext = createContext(null);
const STORAGE_KEY = 'bharatcrs_session_v1';

function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const initial = loadSession();
  const [role, setRole] = useState(initial?.role || null);
  const [user, setUser] = useState(initial?.user || null);
  const [token, setToken] = useState(initial?.token || null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState(getBackendStatus());
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    return subscribeBackendStatus(setBackendStatus);
  }, []);

  const persistSession = (nextRole, nextUser, nextToken) => {
    try {
      if (nextRole && nextUser && nextToken) {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ role: nextRole, user: nextUser, token: nextToken })
        );
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  // Validate stored JWT session against MongoDB on page refresh
  useEffect(() => {
    if (!token) return;
    let active = true;
    authService
      .me()
      .then((data) => {
        if (!active) return;
        const hydratedUser = {
          name: data.username,
          fullName: data.full_name || data.username,
          department: data.department_name || '',
          email: data.email || '',
          phone: data.phone || '',
          ward_id: data.ward_id || null,
          initials: String(data.username || 'U').substring(0, 2).toUpperCase(),
        };
        setUser(hydratedUser);
        setRole(data.role);
        persistSession(data.role, hydratedUser, token);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403) {
          setRole(null);
          setUser(null);
          setToken(null);
          persistSession(null, null, null);
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  const updateUser = (updater) => {
    setUser((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      persistSession(role, next, token);
      return next;
    });
  };

  const login = async (username, password) => {
    const data = await authService.login(username, password);
    const nextUser = {
      name: data.username,
      fullName: data.full_name || data.username,
      department: data.department_name || '',
      initials: String(data.username || 'U').substring(0, 2).toUpperCase(),
    };
    setUser(nextUser);
    setRole(data.role);
    setToken(data.access_token);
    persistSession(data.role, nextUser, data.access_token);
    return data;
  };

  const logout = () => {
    setRole(null);
    setUser(null);
    setToken(null);
    persistSession(null, null, null);
  };

  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  };

  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <AppContext.Provider
      value={{
        role,
        user,
        token,
        setUser: updateUser,
        login,
        logout,
        backendStatus,
        isOffline: backendStatus === 'offline',
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
