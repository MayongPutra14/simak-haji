let accessToken = null;
let csrfToken = null;
const authFailureListeners = new Set();
const refreshingListeners = new Set();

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

export const subscribeAuthFailure = (listener) => {
  authFailureListeners.add(listener);
  return () => authFailureListeners.delete(listener);
};

export const clearAuthAndNotify = () => {
  clearAuthTokens();
  authFailureListeners.forEach((listener) => {
    try {
      listener();
    } catch (_error) {
      // Ignore listener errors so all subscribers are notified.
    }
  });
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
