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

## Frontend Phase F2 — Authentication State & Routes (2026-12-18)

### Files touched

- Updated `src/features/auth/authTokenStore.js`
  - Added refresh-state listeners (`subscribeRefreshing`, `notifyRefreshing`).
- Updated `src/utils/api/client.js`
  - `refreshAccessToken({ notifyOnFailure })` emits refresh start/end; bootstrap refresh failure clears tokens without triggering auth-failure redirect.
  - Mid-session refresh failure clears tokens and notifies auth-failure subscribers.
- Updated `src/features/auth/AuthProvider.jsx`
  - Central auth state: `initializing`, `authenticated`, `refreshing`, `unauthenticated`.
  - App start: ignores localStorage profile; calls `POST refresh.php` (CSRF from memory/cookie), stores `accessToken` + `csrfToken` in memory, calls `GET check-auth.php` with Bearer token, maps only `{ id, fullName, portionNumber, role, zone, photoUrl, isCompleted }` into profile state. 401/failure clears tokens/profile and sets `unauthenticated`.
  - Subscribes to auth-failure events: clears profile/tokens, sets `unauthenticated`, navigates to `/login`.
  - `login` accepts `{ accessToken, csrfToken, user }` from `POST login.php`, stores tokens in memory only, normalizes role, exposes limited profile fields.
  - `logout` calls `POST logout.php` (CSRF via interceptor), always clears tokens/profile/legacy auth keys and navigates to `/login`.
  - Removes legacy localStorage keys `user_data`, `user`, `token` on start and logout; no auth persistence added.
  - Removed legacy localStorage writes from `completeIdentity` (updates in-memory profile only).
- Updated `src/App.jsx`
  - `AuthProvider` now wraps inside `BrowserRouter` so logout/auth-failure redirects can use router navigation.
- Added `src/components/ui/global/AuthLoadingScreen.jsx`
  - Loading UI for `initializing` / `refreshing` auth states.
- Updated `src/routes/ProtectedRoute.jsx`, `PublicRoute.jsx`, `IdentityGuard.jsx`
  - Guards wait during `initializing`/`refreshing`; unauthenticated users redirect to `/login`; role redirects preserved with normalized lowercase roles; identity completion checks preserve boolean/0/1 handling.
- Updated `src/utils/user/api.js`
  - `loginApi` now returns `response.data` directly and exposes `statusCode` plus numeric `retryAfter` (`Retry-After`, fallback 30s on 429); no token persistence in the API helper.
  - Removed unused legacy `getUserGlobalProfile` localStorage reader.
- Updated `src/pages/global/LoginPage.jsx`, `src/fragments/LoginFormFragment.jsx`, `src/components/ui/form/LoginForm.jsx`
  - Login uses `data.accessToken`, `data.csrfToken`, `data.user`.
  - On 429, disables submit and shows countdown from `Retry-After`; no auto-retry; submit handler also ignores input while countdown is active.
  - Replaced legacy profile persistence with in-memory `AuthProvider.login`.
- Updated `src/pages/user/IdentityPage.jsx`
  - Reads auth user id from `useAuth()`; removed direct localStorage `user_data` read.
- Updated `src/components/ui/global/Navigation.jsx`, `MobileNavDrawer.jsx`, `src/components/ui/inputs/UpdatePasswordCard.jsx`
  - Logout delegates navigation to `AuthProvider.logout`; password update awaits logout before continuing.

### API behavior

- App start/reload: `POST refresh.php` (cookies + `X-CSRF-Token`) → `GET check-auth.php` (Bearer access token). Refresh failure does not retry and lands on unauthenticated state.
- Login: `POST login.php` with `{ nomor_porsi, password }`; success stores tokens in memory and profile from `data.user`; 400 shows generic error; 429 disables submit with countdown.
- Logout: `POST logout.php` with cookies + `X-CSRF-Token`; in-memory tokens/profile/state cleared regardless of response, then redirects to `/login`.
- Preserved non-auth storage: `identity_form_draft_*`, `profile_cards_order`, `scrollPosition`, admin/leader create-user draft session keys.

### Verification

- `npx prettier --write` on changed files: completed.
- `npx eslint` on all F2 changed files: passed (0 errors, 0 warnings).
- `npm run build`: passed; only existing chunk-size warning.
- No F3/F4 changes made.
