import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ec_token'));
  const [role, setRole] = useState(() => localStorage.getItem('ec_role'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('ec_user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(token && role === 'ROLE_ORG'));

  useEffect(() => {
    let active = true;
    async function hydrateOrg() {
      if (!token || role !== 'ROLE_ORG') {
        setLoading(false);
        return;
      }
      try {
        const profile = await authService.getProfile();
        if (active) {
          setUser(profile);
          localStorage.setItem('ec_user', JSON.stringify(profile));
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrateOrg();
    return () => {
      active = false;
    };
  }, [token, role]);

  const setSession = (authResponse) => {
    const nextUser = authResponse.organization || authResponse.admin || null;
    localStorage.setItem('ec_token', authResponse.token);
    localStorage.setItem('ec_role', authResponse.role);
    localStorage.setItem('ec_user', JSON.stringify(nextUser));
    setToken(authResponse.token);
    setRole(authResponse.role);
    setUser(nextUser);
  };

  const clearSession = () => {
    localStorage.removeItem('ec_token');
    localStorage.removeItem('ec_role');
    localStorage.removeItem('ec_user');
    setToken(null);
    setRole(null);
    setUser(null);
  };

  const logout = async () => {
    await authService.logout();
    clearSession();
  };

  const refreshProfile = async () => {
    if (role !== 'ROLE_ORG') return null;
    const profile = await authService.getProfile();
    setUser(profile);
    localStorage.setItem('ec_user', JSON.stringify(profile));
    return profile;
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        role,
        user,
        loading,
        isAuthenticated: Boolean(token),
        isOrganization: Boolean(token && role === 'ROLE_ORG'),
        isAdmin: Boolean(token && role === 'ROLE_ADMIN'),
        setSession,
        clearSession,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
