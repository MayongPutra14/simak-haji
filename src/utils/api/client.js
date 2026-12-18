import axios from 'axios';
import {
  getAccessToken,
  getCsrfToken,
  readCsrfCookie,
  setAccessToken,
  setCsrfToken,
  clearAuthTokens,
  clearAuthAndNotify,
  notifyRefreshing,
} from '../../features/auth/authTokenStore';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const NO_AUTH_HEADER = new Set([
  'login.php',
  'register.php',
  'refresh.php',
  'logout.php',
]);
const CSRF_ENDPOINTS = new Set(['refresh.php', 'logout.php']);
const NO_REFRESH_ENDPOINTS = new Set([
  'login.php',
  'register.php',
  'refresh.php',
  'logout.php',
  'check-auth.php',
]);

const getEndpointName = (url = '') => {
  const cleanUrl = String(url).split('?')[0].split('#')[0];
  const segments = cleanUrl.split('/').filter(Boolean);
  return (segments[segments.length - 1] || '').toLowerCase();
};

const setHeader = (headers, name, value) => {
  if (!headers) return;
  if (typeof headers.set === 'function') {
    headers.set(name, value);
  } else {
    headers[name] = value;
  }
};

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const refreshClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const REFRESH_LOCK_NAME = 'simak_token_refresh';

// serialize refresh across tabs so rotated cookies are not raced
const withRefreshLock = (task) => {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request(REFRESH_LOCK_NAME, task);
  }
  return task();
};

let refreshPromise = null;

export const refreshAccessToken = ({ notifyOnFailure = true } = {}) => {
  if (refreshPromise) return refreshPromise;

  notifyRefreshing(true);
  refreshPromise = (async () => {
    try {
      const accessToken = await withRefreshLock(async () => {
        // prefer the fresh cookie because another tab may have rotated it
        const csrfToken = readCsrfCookie() || getCsrfToken();
        const headers = {};
        if (csrfToken) headers['X-CSRF-Token'] = csrfToken;

        const response = await refreshClient.post('refresh.php', undefined, {
          headers,
        });
        const data = response.data?.data;

        if (!data?.accessToken) {
          throw new Error('Token refresh failed');
        }

        setAccessToken(data.accessToken);
        setCsrfToken(data.csrfToken || readCsrfCookie());
        return data.accessToken;
      });

      return accessToken;
    } catch (error) {
      if (notifyOnFailure) {
        clearAuthAndNotify({ broadcast: true });
      } else {
        clearAuthTokens();
      }
      throw error;
    } finally {
      refreshPromise = null;
      notifyRefreshing(false);
    }
  })();

  return refreshPromise;
};

api.interceptors.request.use((config) => {
  const endpoint = getEndpointName(config.url);

  if (!NO_AUTH_HEADER.has(endpoint)) {
    const accessToken = getAccessToken();
    if (accessToken) {
      setHeader(config.headers, 'Authorization', `Bearer ${accessToken}`);
    }
  }

  if (CSRF_ENDPOINTS.has(endpoint)) {
    const csrfToken = readCsrfCookie() || getCsrfToken();
    if (csrfToken) {
      setHeader(config.headers, 'X-CSRF-Token', csrfToken);
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const endpoint = getEndpointName(originalRequest?.url);

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.skipAuthRefresh ||
      NO_REFRESH_ENDPOINTS.has(endpoint)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const accessToken = await refreshAccessToken();
      setHeader(
        originalRequest.headers,
        'Authorization',
        `Bearer ${accessToken}`,
      );
      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);
