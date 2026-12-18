let accessToken = null;
let csrfToken = null;
const authFailureListeners = new Set();
const refreshingListeners = new Set();

const AUTH_CHANNEL_NAME = 'simak_auth_events';
const AUTH_LOGOUT_EVENT = 'auth-logout';

let authChannel = null;

export const getAccessToken = () => accessToken;

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getCsrfToken = () => csrfToken;

export const setCsrfToken = (token) => {
  csrfToken = token || null;
};

export const readCsrfCookie = () => {
  if (typeof document === 'undefined') return null;

  const prefix = 'simak_csrf=';
  const cookie = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(prefix));

  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
};

export const clearAuthTokens = () => {
  accessToken = null;
  csrfToken = null;
};

const notifyAuthFailureListeners = () => {
  authFailureListeners.forEach((listener) => {
    try {
      listener();
    } catch (_error) {
      // Ignore listener errors so all subscribers are notified.
    }
  });
};

const getAuthChannel = () => {
  if (
    typeof window === 'undefined' ||
    typeof BroadcastChannel === 'undefined'
  ) {
    return null;
  }

  if (!authChannel) {
    authChannel = new BroadcastChannel(AUTH_CHANNEL_NAME);
    authChannel.addEventListener('message', (event) => {
      if (event.data?.type !== AUTH_LOGOUT_EVENT) return;
      clearAuthTokens();
      notifyAuthFailureListeners();
    });
  }

  return authChannel;
};

// notify other tabs to drop in-memory auth state (no tokens are sent)
export const broadcastLogout = () => {
  getAuthChannel()?.postMessage({ type: AUTH_LOGOUT_EVENT });
};

export const subscribeAuthFailure = (listener) => {
  getAuthChannel();
  authFailureListeners.add(listener);
  return () => authFailureListeners.delete(listener);
};

export const clearAuthAndNotify = ({ broadcast = false } = {}) => {
  clearAuthTokens();
  notifyAuthFailureListeners();
  if (broadcast) broadcastLogout();
};

export const subscribeRefreshing = (listener) => {
  refreshingListeners.add(listener);
  return () => refreshingListeners.delete(listener);
};

export const notifyRefreshing = (isRefreshing) => {
  refreshingListeners.forEach((listener) => {
    try {
      listener(isRefreshing);
    } catch (_error) {
      // Ignore listener errors so all subscribers are notified.
    }
  });
};
