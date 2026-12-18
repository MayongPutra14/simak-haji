import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { api, refreshAccessToken } from '../../utils/api/client';
import { logSafeError } from '../../utils/helpers/logger';
import {
  broadcastLogout,
  clearAuthTokens,
  readCsrfCookie,
  setAccessToken,
  setCsrfToken,
  subscribeAuthFailure,
  subscribeRefreshing,
} from './authTokenStore';
import { AuthContext } from './AuthContext';

const PROFILE_FIELDS = [
  'id',
  'fullName',
  'portionNumber',
  'role',
  'zone',
  'photoUrl',
  'isCompleted',
];

const pickProfile = (profile) => {
  if (!profile) return null;
  const picked = {};
  PROFILE_FIELDS.forEach((field) => {
    picked[field] = profile[field] ?? null;
  });
  picked.role = String(picked.role || '').toLowerCase();
  if (picked.isCompleted === null) picked.isCompleted = false;
  return picked;
};

const clearLegacyAuthStorage = () => {
  if (typeof localStorage === 'undefined') return;
  ['user_data', 'user', 'token'].forEach((key) => localStorage.removeItem(key));
};

export default function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('initializing');

  useEffect(() => {
    let active = true;
    clearLegacyAuthStorage();

    const bootstrap = async () => {
      try {
        await refreshAccessToken({ notifyOnFailure: false });
        const response = await api.get('check-auth.php');
        const payload = response.data;

        if (!active) return;

        if (
          payload?.status === 'success' &&
          payload?.authenticated &&
          payload?.data
        ) {
          setUser(pickProfile(payload.data));
          setStatus('authenticated');
        } else {
          clearAuthTokens();
          setUser(null);
          setStatus('unauthenticated');
        }
      } catch (_error) {
        if (!active) return;
        clearAuthTokens();
        setUser(null);
        setStatus('unauthenticated');
      }
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return subscribeAuthFailure(() => {
      clearAuthTokens();
      clearLegacyAuthStorage();
      localStorage.removeItem('identity_form_draft_guest');
      setUser(null);
      setStatus('unauthenticated');
      navigate('/login', { replace: true });
    });
  }, [navigate]);

  useEffect(() => {
    return subscribeRefreshing((isRefreshing) => {
      if (isRefreshing) {
        setStatus((prev) => (prev === 'authenticated' ? 'refreshing' : prev));
      } else {
        setStatus((prev) => (prev === 'refreshing' ? 'authenticated' : prev));
      }
    });
  }, []);

  const login = useCallback((authData) => {
    const { accessToken, csrfToken, user: profile } = authData || {};
    if (!accessToken || !profile) return null;

    setAccessToken(accessToken);
    setCsrfToken(csrfToken || readCsrfCookie());
    const nextUser = pickProfile(profile);
    setUser(nextUser);
    setStatus('authenticated');
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('logout.php');
    } catch (error) {
      logSafeError('Failed to logout', error);
    } finally {
      clearAuthTokens();
      clearLegacyAuthStorage();
      localStorage.removeItem('identity_form_draft_guest');
      broadcastLogout();
      setUser(null);
      setStatus('unauthenticated');
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const completeIdentity = useCallback(() => {
    setUser((prevUser) =>
      prevUser ? { ...prevUser, isCompleted: true } : prevUser,
    );
  }, []);

  const contextValue = useMemo(
    () => ({ user, status, login, logout, completeIdentity }),
    [user, status, login, logout, completeIdentity],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}
