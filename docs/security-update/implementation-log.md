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

## Frontend Phase F3 — XSS & Security Hardening (2026-12-18)

### Files touched

- Added `src/utils/helpers/security.js`
  - `sanitizeRichTextHtml()` allowlist DOM sanitizer (drops scripts/embeds/media/forms/styles, removes all attributes) for remote rich text.
  - `sanitizeUrl()` / `sanitizeImageUrl()` restrict links/media to safe protocols (`http:`, `https:`, `mailto:`, `tel:`, local paths, optional `blob:` / `data:image/*`).
  - `validateImageFile()` client-side image type/extension/size validation (JPG/JPEG/PNG/WEBP, max 5 MB).
- Added `src/utils/helpers/logger.js`
  - `getSafeErrorMessage()` and `logSafeError()` log only safe message strings, never full Axios errors/config/headers/payloads.
- Sanitized rich text rendering in `src/pages/global/HadistPage.jsx` and `src/pages/global/ListHadiths.jsx` (`hadith.terjemah`).
- Hardened dynamic URLs in `FooterSection.jsx` (validated social links, skip unknown icon config), `HeroSection.jsx`, `AboutSection.jsx`, `GallerySection.jsx`, `Header.jsx`, `ProfileDetail.jsx`, `ListAdminUsersColumns.jsx`, `ListLeaderUsersColumns.jsx`, `AttendanceAvatar.jsx`, `Step6Review.jsx`, `InputImage.jsx`, `InputFile.jsx`, and `handleDownloadMaterial()` (URL validation, `response.ok` check, `noopener,noreferrer` fallback).
- Replaced raw `console.error`/`console.warn` error-object logging across API clients, hooks, auth/provider, pages, and helpers with safe logging; replaced Cloudinary raw error pass-through in admin/leader create-user, edit-user, landing upload, and identity flows; applied image validation before uploads.
- Updated `src/utils/api/client.js`
  - Refresh serialized across tabs with `navigator.locks` (`simak_token_refresh`) when available, with per-tab single-flight retained.
  - CSRF header prefers fresh `simak_csrf` cookie before in-memory value for refresh/logout.
  - Refresh failure broadcasts logout to other tabs.
- Updated `src/features/auth/authTokenStore.js`
  - Added `BroadcastChannel` (`simak_auth_events`) logout event to clear in-memory tokens/state in other tabs without transferring any tokens; no token storage added.
- Updated `src/features/auth/AuthProvider.jsx`
  - Auth-failure/logout listener clears legacy auth keys, guest draft, in-memory profile, and navigates to `/login`; logout broadcasts to other tabs.

### API / configuration behavior

- All backend calls still go through `src/utils/api/client.js` with `withCredentials: true`; external direct `fetch` calls are limited to Cloudinary uploads, Nominatim search, and file download fallback.
- Backend base URL remains read only from `VITE_API_BASE_URL`; no hardcoded deployment URLs in source.
- Cross-tab logout/auth failure clears in-memory access token and profile in all tabs; refresh rotation is coordinated across tabs to avoid concurrent refresh races.

### Verification

- `npx prettier --write` on changed files.
- `npx eslint` on changed files: 0 errors on new/changed code; the pre-existing baseline `react-hooks/set-state-in-effect` error remains at `src/components/ui/global/ProfileDetail.jsx:284` (line untouched).
- `npm run build` passed with existing warning only.
- No commit created; F4 not started.

## Frontend Phase F4 — Frontend Testing & Verification (2026-12-18)

### Static / code verification

- **Credential storage audit:** `localStorage` writes are limited to `identity_form_draft_*` and `profile_cards_order`; `sessionStorage` writes are limited to `draft_user_id`, `current_step`, and `scrollPosition`. No `IndexedDB` usage. `AuthProvider` only removes legacy keys (`user_data`, `user`, `token`) and never reads profile/tokens from storage. Access/CSRF tokens remain in-memory in `authTokenStore.js`.
- **API client audit:** all backend calls use `src/utils/api/client.js`; both `api` and `refreshClient` use `import.meta.env.VITE_API_BASE_URL` with `withCredentials: true`. External direct `fetch`/Axios calls are only Cloudinary uploads, Nominatim search, equran.id, and material download fallback.
- **SEC-016 (XSS):** ran a temporary headless-Chrome harness against `src/utils/helpers/security.js` (outside repo, removed after test): 21/21 assertions passed. `sanitizeRichTextHtml()` removed `<script>`, `<img onerror>`, `onclick`, `javascript:` hrefs, `<svg>`, `<iframe>`, `<style>`, and `<form>` while preserving safe tags; `sanitizeUrl()` blocked `javascript:` (mixed-case/newline), `data:text/html`, `vbscript:`, and protocol-relative URLs while allowing `https:`, `mailto:`, and local paths; `sanitizeImageUrl()` blocked SVG data URIs and `javascript:` while allowing PNG data URIs; `validateImageFile()` rejected disguised HTML/oversized files and accepted PNG. Only dynamic `dangerouslySetInnerHTML` uses (`HadistPage.jsx`, `ListHadiths.jsx`) are sanitized; `TestimonialSection.jsx` renders a static CSS keyframe string.
- **SEC-017 (Cross-tab coordination):** verified `refreshPromise` single-flight guard, `navigator.locks.request('simak_token_refresh')` serialization, fresh `simak_csrf` cookie preference inside the lock, `BroadcastChannel('simak_auth_events')` logout broadcast only sends `{ type: 'auth-logout' }` (Node stub confirmed no token in payload), `AuthProvider.logout` broadcasts, and auth-failure/logout listener clears memory/profile/legacy keys and redirects. No tokens are transmitted across tabs.
- **SEC-018 (Browser reopen):** verified `AuthProvider` starts in `initializing`, never trusts stored profile/token data, always runs `POST refresh.php` followed by `GET check-auth.php`; any failure clears tokens/user and sets `unauthenticated`. Protected/Public/Identity guards require centralized `authenticated` state and normalize role checks.
- **Manual browser checks pending:** browser execution of login/reload/logout, multi-tab refresh/logout, 429 lockout, browser reopen, role isolation, same-site/cross-site cookie behavior, and live XSS payload still requires the user's Chrome/Edge run against XAMPP (checklist provided in F4 summary). Third-party cookie limitation for cross-site deployment remains documented in `fe-security-documentation.md` §10/§12.

### Verification

- `npm run build`: passed with existing large-chunk warning only (no source changes in F4; docs-only update).
- No commit created; F4 code/static checks complete, manual browser checklist pending.
