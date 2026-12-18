# SIMAK Security Update — Implementation Log

## Frontend Phase F1 — Centralized API Client (2026-12-18)

### Files touched

- Added `src/features/auth/authTokenStore.js`
  - In-memory `accessToken` and `csrfToken` state (no localStorage/sessionStorage).
  - `readCsrfCookie()` fallback for `simak_csrf`.
  - `clearAuthTokens()`, `clearAuthAndNotify()`, `subscribeAuthFailure()` for frontend auth-failure handling.
- Added `src/utils/api/client.js`
  - Shared Axios instance: base URL from `VITE_API_BASE_URL`, `withCredentials: true`, JSON content type.
  - Request interceptor attaches `Authorization: Bearer <accessToken>` from memory for protected endpoints and `X-CSRF-Token` for `refresh.php` / `logout.php`.
  - Separate interceptor-free refresh client for `POST refresh.php`.
  - Response interceptor handles HTTP 401 only: single-flight refresh, retries original request once, skips `403`, `429`, and auth endpoints; clears tokens and notifies auth-failure subscribers on refresh failure.
- Updated `src/utils/user/api.js`
  - Uses centralized client; login stores `accessToken` / `csrfToken` in memory from `data.accessToken` / `data.csrfToken`.
  - `loginApi` failure result exposes `statusCode` and numeric `retryAfter` from `Retry-After` without auto-retry.
- Updated `src/utils/admin/api.js`, `src/utils/leader/api.js`, `src/utils/helpers/islamicAPI.js`
  - Replaced separate Axios instances targeting the backend API with the centralized client.
- Updated `src/features/auth/AuthProvider.jsx`
  - Logout clears in-memory auth tokens in `finally`; logout request now carries `X-CSRF-Token` via interceptor.
- Updated `src/pages/global/LoginPage.jsx`
  - Strips `accessToken` / `csrfToken` from login response before passing profile data to existing auth login helper, preventing token persistence in legacy localStorage during F1 (legacy cleanup remains F2).

### API behavior

- `POST login.php`: 200 stores tokens in memory; 400/429/500 returned as failure with `statusCode`; `Retry-After` surfaced as `retryAfter`.
- `POST refresh.php`: no body, cookies via `withCredentials`, `X-CSRF-Token` from memory/fallback cookie; 200 updates memory tokens; failure clears tokens and notifies subscribers.
- `POST logout.php`: `X-CSRF-Token` attached; 401 does not trigger refresh.
- Protected calls (`user.php`, `admin.php`, `leader.php`): Bearer token attached; one coordinated refresh + one retry on 401; no refresh on 403/429.

### Verification

- `npx eslint` on all changed files: passed (0 errors, 0 warnings).
- `npm run build`: passed; only existing chunk-size warning.
