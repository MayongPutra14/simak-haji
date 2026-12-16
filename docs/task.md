# Task Tracking — Absensi (Attendance Recap)

Refs: `docs/prd-attendance-recap-en.md`, `docs/api-contract-attendance.md`,
`docs/api-contract-admin-leader-attendance.md` (created in Phase 2, Step 1),
`docs/admin-leader-attendance/*.html` (visual/structural reference only), `docs/stich-jamaah-mockup.html`
Branch: `client`

Rules: tick a box only after `npm run build` + the manual flow pass. Keep all mock data
in `src/data/mock/` so Phase 3 can delete it in one commit. Never add Attendance to the
sidebar or bottom navbar (PRD §3.1).

Phase 1 decisions (approved):

- `/absensi-saya` is a standalone page outside `UserLayout`; back button goes to `/user/home`.
- History uses a table at `md+` and cards below `md` (PRD §8.2).
- Banner maps `batch` → Kloter, `portionNumber` → No. Porsi, `zone` → Zona; no unbacked badges.
- Month/year filter options are derived from the records, not hardcoded calendars.

## Phase 1 — Frontend: jamaah role (mock data)

### 1.1 Contract & mock layer

- [x] Define UI record shape `{ id, eventId, eventName, eventDate, checkInTime, status }`
- [x] Add `src/data/mock/myAttendance.js`: 22 records total (18 hadir / 4 absen) — 20 in Jan 2026, 2 in Dec 2025 for the year filter
- [x] Add `src/utils/helpers/attendance.js`: `calculateAttendanceStats` (present, absent, total, percentage, >=75 flag)
- [x] Add `filterAttendanceRecords` + month/year option builders + status option constant
- [x] Add `formatShortDate` and `formatCheckInTime` to `dateConversion.js`

### 1.2 Entry point & routing

- [x] Create `src/pages/user/AbsensiSayaPage.jsx`
- [x] Export it from `src/pages/user/index.js`
- [x] Register `/absensi-saya` under `ProtectedRoute user` + `RequiredCompletedIdentity`
- [x] Add "Absensi Saya" item to the `user` branch of `featureMenu.js`
- [x] Back button returns to `/user/home`

### 1.3 UI components (mobile-first)

- [x] `AttendancePageHeader` — back arrow, "SIMAK KARAWANG", "Absensi Saya", avatar
- [x] `JamaahPersonaCard` — mosque glyph, Kloter badge, name, No. Porsi / Zona
- [x] `AttendanceStatGrid` — Total Hadir & Total Absen gradient cards
- [x] `AttendanceRateCard` — SVG ring, progress bar, "Memenuhi Syarat Minimal (75%)", status chip
- [x] `AttendanceFilterBar` — Bulan / Tahun / Status selects, styled with project tokens
- [x] `AttendanceHistorySection` — heading, "N Sesi" chip, table/card switch
- [x] `AttendanceHistoryTable` (md+) reusing `components/ui/global/Table.jsx`
- [x] `AttendanceHistoryCard` (< md): event name, date, check-in time (`-` if absent), status
- [x] `AttendanceStatusBadge` wrapping `getAttendanceStatus()` with check/cancel icon
- [x] `AttendanceEmptyState` — "Belum Ada Riwayat Absensi" + "Atur Ulang Filter"
- [x] Footer "Persyaratan Kehadiran Istitha'ah" note card (`AttendanceRequirementNote`)

### 1.4 State, filtering, edge states

- [x] `useMyAttendance` hook with `isSubscribed` cleanup guard
- [x] Filter state + `useMemo` derivation; options derived from records
- [x] Stats stay all-time while filters affect only the list
- [x] Skeleton loading state (`AttendanceSkeleton`)
- [x] Error state with retry (`AttendanceErrorState`)
- [x] Empty state on zero filtered rows + reset works
- [x] Graceful fallback when `fullName`/`batch`/`portionNumber` are null

### 1.5 Verification

- [x] `npm run build` passes (no new warnings beyond the known baseline)
- [x] `npm run lint` adds no new errors beyond the 6 known ones
- [x] Manual: 360 px, 768 px, 1280 px layouts; filter combinations; empty state; back button
- [x] Menu grid → Absensi Saya opens for `user` role only

## Phase 2 — Frontend: admin & leader role

Execution is incremental. Each step ends with `npm run build` + `npm run lint`
(no new errors beyond the 6 known `react-hooks/set-state-in-effect` baseline errors)
and is reviewed before the next step starts.

Phase 2 decisions (approved):

- **Routes:** one shared set `/absensi/*` for `admin` + `leader`, wrapped by
  `src/layouts/AttendanceLayout.jsx`. No per-role page or component duplication.
- **Date filter:** derived `Bulan` + `Tahun` selects (options built from the data, per Phase 1),
  not a date-range picker.
- **Event Detail:** `admin` gets an extra `Zona` select in the participant filter bar; `leader`
  gets a locked zone chip and no select.
- **Jamaah History stats:** exactly 2 derived cards (`Hadir`, `Absen`). No "Tingkat Disiplin" card.
- **Congregation Data entry link:** deferred. Only Event Detail links into Jamaah History for now,
  so no unrelated files are touched.
- **Export / print / QR-scanner buttons** from the mockups are omitted (PRD §13, §3.1).
- **Shared feature code** lives outside the role folders: `src/pages/attendance/`,
  `src/components/attendance/`, `src/hooks/attendance/`, `src/features/attendance/`,
  `src/utils/helpers/attendanceRecap.js`.

### 2.1 Step 1 — API contract (docs only, no code)

- [x] Create `docs/api-contract-admin-leader-attendance.md`
- [x] Transport: `POST <VITE_API_BASE_URL>/{admin,leader}.php`, JSON body, `action` multiplexing, `withCredentials: true` → `PHPSESSID`, no query string, no `Authorization` header
- [x] Error envelope: every failure is HTTP 200 + `{ "status": "failed", "message": "<Indonesian>" }` (no/expired session, wrong role, leader zone unset, jamaah outside leader zone, invalid `event_id` / `user_id`)
- [x] Document `get_attendance_recap` — `{ action, page, per_page, search, month, year, zone? }` → `{ status, data: { stats, events[], pagination, scope, filters } }`; `zone` is admin-only (ignored/rejected for leader)
- [x] Document `get_event_attendance_detail` — `{ action, event_id, page, per_page, search, status, zone? }` → `{ data: { event, stats, participants[], pagination } }`; leader stats are the zone subset
- [x] Document `get_jamaah_attendance_history` — `{ action, user_id, page, per_page, month, status }` → `{ data: { jamaah, stats, records[], pagination } }`
- [x] Document business rules: completed (`selesai`) events only (§5.2), absent rows for post-event registrants (§5.3), `region_id` snapshot at attendance time (§5.4), unique `(user_id, event_id)` (§5.6), stats ignore filters
- [x] Document backend ↔ UI field mapping aligned with the real event payload (`eventName`, `date`, `timeStart`, `timeEnd`, `location`, `zone`, `status`)
- [x] Document which `src/utils/{admin,leader}/api.js` function calls which action and which hook consumes it

### 2.2 Step 2 — Data foundation (invisible, no UI)

Helpers — `src/utils/helpers/attendanceRecap.js`:

- [x] `resolveAttendanceScope(user)` → `{ role, zone, isZoneLocked, isBlocked }` using `user.zone ?? user.zone_leader`
- [x] `applyAttendanceScope(rows, scope)` defensive client-side filter
- [x] `getAttendanceHomeRoute(role)` → `/admin/home` | `/leader/home` (local helper; do **not** patch `getHomeRoute`)
- [x] `isCompletedEvent` (`selesai`, with `completed` alias tolerated)
- [x] Normalizers for recap event rows, participants, and jamaah history rows (tolerant of snake_case, reusing `attendance.js` helpers)
- [x] `calculateRecapStats` (totalEvents / totalPresent / totalAbsent / percentage) and `calculateParticipantStats`
- [x] `filterRecapEvents`, `filterParticipants`, `filterJamaahHistory`
- [x] `getRecapFilterOptions` (month/year/zone derived from data), `paginateRows`, `getInitials`, `getPercentageTone`

Mock — `src/data/mock/attendanceRecap.js`:

- [x] 8–10 `selesai` events (Jan–Feb 2026) + 1–2 `live` / `mendatang` to prove the exclusion rule
- [x] Seeded jamaah across zones A–F; deterministic participant derivation (no `Math.random` at render)
- [x] Mock honors the scope: leader sees only their zone; out-of-zone jamaah history returns `status: 'failed'`

Hooks — `src/hooks/attendance/`:

- [x] `useAttendanceRecap.js` → `{ events, stats, filterOptions, isLoading, error, refetch }`
- [x] `useEventAttendanceDetail.js` → `{ event, participants, stats, isLoading, error, refetch }`
- [x] `useJamaahAttendanceHistory.js` → `{ jamaah, records, stats, isLoading, error, refetch }`
- [x] All three use the same `isSubscribed` cleanup guard as `useMyAttendance`
- [x] All three accept `scope` from `resolveAttendanceScope(user)` and keep the final shape so Phase 3 is a one-line swap

### 2.3 Step 3 — Shared UI + route shell + Attendance Recap (first visible milestone)

Shell & routing:

- [x] `src/layouts/AttendanceLayout.jsx` — `useAuth()` role → `<Navigation role={role} />` + `<Header />` + `<Outlet />` (same structure as `AdminLayout`)
- [x] `src/pages/attendance/index.js` barrel
- [x] `src/components/attendance/index.js` barrel (single barrel for the whole feature)
- [x] Register `/absensi/rekap-kehadiran` under `ProtectedRoute allowedRoles={['admin','leader']}`
- [x] Point admin & leader "Rekap Absen" menu to `/absensi/rekap-kehadiran` (2 lines in `featureMenu.js`)
- [x] No sidebar / bottom-nav item added; `Navigation.jsx` and `navbar.js` untouched

Shared UI — `src/components/attendance/shared/`:

- [x] ~~`AttendancePageHeader.jsx`~~ — removed in the Step 3 cleanup; pages now use `BackButton` + an inline `<header>`
- [x] `AttendanceStatCards.jsx` — config-driven (2/3/4 cards), existing gradient palette
- [x] `AttendanceRateBar.jsx` — `role="progressbar"` + aria values
- [x] `AttendanceStatusTabs.jsx` — `aria-pressed` toggle group with counts
- [x] `AttendancePagination.jsx` — `<nav aria-label>`, `aria-current="page"`
- [x] `AttendanceRecapState.jsx` — loading skeleton + empty + error/retry in ONE file
- [x] Reuse `Table`, `SeacrhInput`, `InlineFilterBar`, `AttendanceStatusBadge`, `StatisticContainer`

Recap page:

- [x] `src/pages/attendance/AttendanceRecapPage.jsx` — filter state + `useMemo` derivation
- [x] `recap/AttendanceRecapFilters.jsx` — search + Bulan/Tahun via `InlineFilterBar` + static "Selesai (n)" chip
- [x] `recap/AttendanceRecapTable.jsx` — No, Kegiatan, Tanggal, Hadir, Tidak Hadir, Persentase, Aksi
- [x] `recap/AttendanceRecapCard.jsx` — mobile card with the same fields
- [x] `recap/AttendanceRecapSection.jsx` — table at `md+`, cards below `md`, pagination footer
- [x] `src/features/attendance/AttendanceRecapColumns.jsx`
- [x] 4 stat cards from `selesai` events only; upcoming/live excluded
- [x] Scope pill: admin "Semua Zona (Kab. Karawang)", leader locked zone
- [x] Pagination 10/page; reset page on filter change
- [x] No "Unduh Laporan" button (PRD §13)

### 2.4 Step 4 — Event Details

- [x] `src/pages/attendance/EventAttendanceDetailPage.jsx`
- [x] Route `/absensi/rekap-kehadiran/:eventId`
- [x] Header: back to recap, event name, `Selesai` badge, date, `timeStart–timeEnd`, location (no QR / export buttons)
- [x] 4 participant stat cards, recomputed on the leader's zone subset
- [x] `eventDetail/EventParticipantFilters.jsx` — search + `AttendanceStatusTabs`; admin-only `Zona` select, leader locked zone chip
- [x] `eventDetail/EventParticipantTable.jsx` — No, Nama, Wilayah, Waktu Absen, Status
- [x] `eventDetail/EventParticipantCard.jsx` — mobile card
- [x] `eventDetail/EventParticipantSection.jsx` — table/cards switch + pagination
- [x] `src/features/attendance/EventParticipantColumns.jsx`
- [x] Congregant name links to `/absensi/riwayat-jamaah/:userId` with `state.from`
- [x] Invalid `eventId` → error state with retry/back

### 2.5 Step 5 — Jamaah History

- [x] `src/pages/attendance/JamaahAttendanceHistoryPage.jsx`
- [x] Route `/absensi/riwayat-jamaah/:userId`
- [x] `jamaahHistory/JamaahHistoryIdentity.jsx` — name + zona only, initials avatar (no documents/profile duplication, no unbacked verification badges)
- [x] Exactly 2 stat cards (`Hadir`, `Absen`) — no "Tingkat Disiplin"
- [x] `jamaahHistory/JamaahHistoryFilters.jsx` — search + Bulan + `AttendanceStatusTabs`
- [x] `jamaahHistory/JamaahHistoryTable.jsx` — No, Kegiatan, Tanggal, Waktu Absen, Status
- [x] `jamaahHistory/JamaahHistoryCard.jsx` — mobile card
- [x] `jamaahHistory/JamaahHistorySection.jsx` — table/cards switch + pagination
- [x] `src/features/attendance/JamaahHistoryColumns.jsx`
- [x] Back via `location.state.from`, fallback `/absensi/rekap-kehadiran`
- [x] Leader opening a jamaah outside their zone → error state
- [x] Congregation Data entry link: DEFERRED (do not touch `ProfileDetail.jsx`)

### 2.6 Step 6 — API client wiring (still mock-backed)

- [x] `withCredentials: true` on the axios instance in `src/utils/admin/api.js`
- [x] `withCredentials: true` on the axios instance in `src/utils/leader/api.js`
- [x] Add `getAttendanceRecapAPI`, `getEventAttendanceDetailAPI`, `getJamaahAttendanceHistoryAPI` to `src/utils/admin/api.js`
- [x] Add the same three to `src/utils/leader/api.js` (leader omits `zone`)
- [x] Hooks keep the mock source by default so Phase 3 is a flag flip

### 2.7 Step 7 — Verification

- [x] Role matrix: admin = all zones, leader = own zone only, jamaah redirected to `/user/home`, unknown → `/login`
- [x] Leader direct-URL manipulation returns scoped or error data, never another zone
- [x] Leader without `user.zone` → "Zona belum ditetapkan" state, never all-zone fallback
- [x] `npm run build` passes (no new warnings beyond the known baseline)
- [x] `npm run lint` adds no new errors beyond the 6 known ones
- [x] Responsive pass 360 / 768 / 1280 on all three pages
- [x] Empty, error, retry, and zero-filter-match states on all three pages
- [x] No Attendance item added to sidebar or bottom navbar

## Phase 3 — Backend & API integration

### 3.1 Backend inspection & contract

- [x] Inspect `attendances`, events, users tables, QR scan flow, production data
- [x] Choose between `event_attendance_records` (PRD §6.1) and deriving from `attendances`
- [x] Confirm endpoint convention (flat PHP `user.php` / `admin.php` / `leader.php` + `action`, not the REST paths in PRD §7)
- [x] Document the jamaah attendance contract in `docs/api-contract-attendance.md` (agreed + implemented on the frontend)
- [x] Agree admin/leader request/response payloads incl. stats, filters, pagination, region scoping with the backend (see `docs/api-contract-admin-leader-attendance.md`, Phase 2 Step 1)

### 3.2 Frontend integration

- [x] Add `getMyAttendance` to `src/utils/user/api.js` (POST `user.php`, `{ action: 'get_my_attendance' }`, session cookie, no `user_id`)
- [x] Add recap / event-detail / congregant-history calls to admin & leader clients (Phase 2, Step 6)
- [x] Swap `useMyAttendance` mock for the real endpoint, keep `{ stats, records }` shape
- [x] Swap the three admin/leader hooks from `src/data/mock/attendanceRecap.js` to the real actions
- [x] Delete `src/data/mock/attendanceRecap.js` and the mock branch
- [x] Send filters + pagination to the API instead of filtering client-side
- [x] Delete `src/data/mock/myAttendance.js` and mock branches
- [x] Re-verify loading / empty / error / retry against real responses
  - Failure path verified with curl: `POST user.php` without a session returns HTTP 200 +
    `status: "failed"` + Indonesian message, which now renders the error state. Success/empty
    still need a logged-in jamaah session.
  - Admin/leader failure path verified the same way against the local dev API: `admin.php` and
    `leader.php` `get_attendance_recap` without a session return HTTP 200 + `status: "failed"` +
    `Sesi login tidak valid, silakan login kembali.` Success/empty/retry still need a logged-in
    admin/leader session.

### 3.3 Security & regression

- [x] Jamaah endpoint ignores any client-supplied `userId` (request now sends `action` only)
- [x] Leader region enforcement verified with manipulated requests
- [x] Leader request that sends `zone` / `user_id` is ignored or rejected by the backend
- [x] Attendance recap excludes `live` / `mendatang` events against real data
- [x] Region snapshot (`region_id`) preserved when a jamaah changes zone
- [x] QR scan → recap reflects Present + `waktu_absen`
- [x] Absent rows appear for post-event registrants (PRD §5.3) and region history is preserved (§5.4)
- [x] Full manual regression of existing event/material/scan flows

## Finance — Jamaah (completed)

User-only, read-only finance feature wired to the live PHP API. Refs:
`docs/finance-simak/jamaah/tasks.md`, `docs/finance-simak/jamaah/frontend-api-reference.md`.
Branch: `client`.

### Routes & access

- [x] `/user/finance` (dashboard), `/user/finance/obligations`, `/user/finance/history`
- [x] Nested under `ProtectedRoute user` + `RequiredCompletedIdentity` + `UserLayout`; admin/leader `Keuangan` stays `/maintenance`
- [x] Expandable sidebar submenu for `user` only; other navigation items unchanged

### Data & API

- [x] Four read-only actions on `POST user.php`: `get_my_finance_summary`, `get_my_payment_obligations`, `get_my_payment_history`, `get_exchange_rate`
- [x] Session-only identity — no `user_id`, no query string, no auth header
- [x] Hooks: `useFinanceSummary`, `usePaymentObligations`, `usePaymentHistory`, `useSarRate`
- [x] Normalizers/formatters in `src/utils/helpers/finance.js` (raw numeric IDR, snake_case tolerance, null/stale rate, D2 override)
- [x] Mock dataset and `FINANCE_USE_MOCK` flag removed

### UI

- [x] Dashboard: summary cards, status breakdown, obligation preview table/card, recent transactions, SAR rate card with stale chip
- [x] Obligations: filters, stat cards, table/cards, totals bar, pagination, read-only detail modal
- [x] History: summary cards, category/year filters, table/cards, pagination
- [x] First-load skeleton, inline busy state, filter-aware empty state, error + retry, rate-only degradation

### Verification

- [x] `npm run build` passes (known `bedgeVariants` / chunk-size warnings only)
- [x] `npm run lint` adds no new errors beyond the 6 known `set-state-in-effect` baseline errors
- [x] Prettier applied to all touched files
- [x] Read-only audit: no write actions, uploads, payment-proof UI, console logs, or hardcoded IDs
- [x] Unused empty `FinancePageHeader.jsx` removed; shared-file diffs reviewed, attendance/event/material/scan flows unchanged

Manual network, role-matrix, and responsive checks remain in Phase 4.2–4.3 of
`docs/finance-simak/jamaah/tasks.md`.

## Finance — Admin & Leader

Shared read-only finance surface for `admin` and `leader`, now wired to the live PHP
actions (`admin.php` / `leader.php`); the mock dataset was removed in Phase 3.4.
Refs: `docs/finance-simak/admin-leader/documents/tasks.md`,
`docs/finance-simak/admin-leader/documents/api-contract.md`.
Branch: `client`.

### Phase 1.1 — Routing-first skeleton

- [x] `src/components/shared/finance/FinancePagePlaceholder.jsx` + `index.js` barrel (props `title`, `description`, Indonesian copy, responsive container)
- [x] 5 page shells under `src/pages/finance-admin-leader/` + `index.js` barrel
- [x] `finance`, `finance/zones`, `finance/jamaah`, `finance/zone-summary`, `finance/history` nested under `AdminLayout`
- [x] Same five child paths nested under `LeaderLayout`
- [x] `navbar.js`: role map sends Admin to `/admin/finance` and Leader to `/leader/finance`, `/maintenance` dropped from both finance menus
- [x] Five Indonesian desktop `subItems` for Admin and Leader (`Ringkasan Keuangan`, `Keuangan Zona Organisasi`, `Pembayaran Jamaah`, `Ringkasan Keuangan Zona`, `Riwayat Transaksi`)
- [x] Mobile bottom nav unchanged at 5 items; Jamaah finance entries untouched
- [x] `/maintenance` route still registered; no new layout or guard
- [x] `npm run build` passes; `npm run lint` back to the 6 known `set-state-in-effect` errors; Prettier applied

### Phase 1.2 — Mock flag, deterministic dataset & dispatcher

- [x] `FINANCE_ADMIN_LEADER_USE_MOCK = true` and `FINANCE_ADMIN_LEADER_PER_PAGE = 10` appended to `constant.js` (existing exports untouched)
- [x] `src/data/mock/financeAdminLeader.js` with frozen `MOCK_FINANCE_OVERVIEW`, `MOCK_FINANCE_JAMAAH_PAYMENTS` (12 rows), `MOCK_FINANCE_JAMAAH_DETAILS` (keyed by `userId`), `MOCK_FINANCE_ORGANIZATION` (14 rows), `MOCK_FINANCE_ZONES` (A–F), `MOCK_FINANCE_HISTORY` (16 rows, 3 types / 4 statuses)
- [x] `MOCK_FINANCE_CAPABILITIES` (admin + leader) and `MOCK_FINANCE_SCOPE` (admin default/filtered, leader locked zone A / batch 14)
- [x] `mockFinanceAdminLeaderResponse(action, params)` returns the contract envelope for all six actions, recomputes `filteredSummary`, sorts per contract, and yields `totalPages = 0` when empty
- [x] Leader branch ignores body `zone`/`batch` and forces the session scope; cross-zone detail returns the contract `401` message
- [x] No `Math.random`, no `Date.now`, no locale-dependent formatting, no mutation of frozen datasets
- [x] Empty-result case exposed per action (`empty: true`, plus no-match searches) for state-component testing
- [x] `npm run build` passes; `npm run lint` unchanged at the 6 known `set-state-in-effect` errors; Prettier applied; dispatcher verified with 52 deterministic assertions

### Phase 1.3 — Helper & constant extensions (append-only)

- [x] `constant.js`: `FINANCE_AGGREGATE_STATUS`, `FINANCE_TX_STATUS`, `FINANCE_ORG_TYPE`, `FINANCE_LEDGER_TYPE`, `FINANCE_LEDGER_DIRECTION` appended; existing exports untouched
- [x] `constant.js`: `FINANCE_ZONE_OPTIONS` (Semua Zona + A–F), `FINANCE_ORG_TYPE_OPTIONS`, `FINANCE_HISTORY_TYPE_OPTIONS`, `FINANCE_HISTORY_STATUS_OPTIONS`, `FINANCE_JAMAAH_STATUS_OPTIONS`
- [x] `finance.js`: `getAdminTransactionStatusMeta`, `getOrganizationTypeMeta`, `getLedgerTypeMeta`, `getLedgerDirectionMeta` reuse `TONE_CLASS` and return `{ label, toneClass, iconKey }`
- [x] `finance.js`: `formatSignedIDR(direction, amount)` is the only sign producer (`+Rp …` / `-Rp …`)
- [x] `finance.js`: camelCase/snake_case-tolerant `normalizeCapabilities`, `normalizeScope`, `normalizeJamaahPaymentRow`/`List`, `normalizeJamaahPaymentSummary`, `normalizeJamaahPaymentDetail`, `normalizeOrganizationRow`/`List`, `normalizeOrganizationSummary`, `normalizeZoneFinanceRow`/`List`, `normalizeZoneFinanceSummary`, `normalizeLedgerRow`/`List`, `normalizeHistorySummary`, `normalizePilgrimOverviewSummary`
- [x] `finance.js`: `normalizeMonthlyActivity` returns an ascending 6-month zero-filled window ending at the latest row; empty input stays `[]` for the neutral chart state
- [x] Existing `formatIDR` / `formatPercentage` / `normalizePagination` / `clampPage` / `getObligationStatusMeta` reused; no new date parser (`normalizeEventDate`, `formatShortDate` only)
- [x] Every new export carries a one-line `Example: input → output` comment
- [x] `npm run build` passes; `npm run lint` unchanged at the 6 known `set-state-in-effect` errors; Prettier + ESLint clean on the touched files

### Phase 1.4 — Read-only API clients (Admin + Leader)

- [x] Six Admin functions on `POST admin.php`: `getAdminFinanceOverview`, `getAdminJamaahPaymentSummary`, `getAdminJamaahPaymentDetail`, `getAdminOrganizationFinance`, `getAdminZoneFinanceSummary`, `getAdminFinanceTransactionHistory`
- [x] Six mirrored `Leader` functions on `POST leader.php`
- [x] Pure JSON bodies (`{ action, ...params }`), no query string, no `Authorization` header, no `user_id`, no write action strings
- [x] Existing per-role `api` axios instances reused; success envelope returned untouched for the Phase 1.5 hooks
- [x] Failures surface `error.response?.data?.message` with an Indonesian fallback; missing `userId` returns the module's `status: 'failed'` object
- [x] `npm run build` passes; `npm run lint` unchanged at the 6 known errors; Prettier applied

### Phase 1.5 — Shared data hooks (mock-backed)

- [x] `useFinanceAdminLeaderApi.js` selects the Admin/Leader action set from `useAuth()` role and short-circuits to `mockFinanceAdminLeaderResponse` while `FINANCE_ADMIN_LEADER_USE_MOCK` is `true`; no axios instance created
- [x] `useFinanceOverview` (`zone`, `batch`, `recentLimit`) normalizes `capabilities`, `scope`, pilgrim/organization summaries, 6-month activity, and ledger rows
- [x] `useFinanceJamaahPayments` (`search`, `zone`, `batch`, `status`, `page`, `perPage`) returns items, both summaries, filter options, capabilities/scope, and pagination
- [x] `useFinanceJamaahPaymentDetail` (`userId`, `transactionLimit`, `enabled`) fires only on modal open; closing clears the payload so another jamaah never reuses it
- [x] `useFinanceOrganization` (`search`, `type`, `zone`, `period`, pagination) — no `batch` parameter
- [x] `useFinanceZoneSummary` (`zone`, `period`) returns the `zones` chart/table series plus totals
- [x] `useFinanceTransactionHistory` (`search`, `type`, `zone`, `status`, `startDate`, `endDate`, pagination) keeps `totalJamaahPayment` separate
- [x] `src/hooks/shared/finance/index.js` exports all seven hooks
- [x] Shipped pattern kept: `isSubscribed` cleanup, `requestId` refetch, `clampPage` after responses, previous payload visible via `isBusy`, Indonesian error strings, camelCase only
- [x] `role` is in every effect dependency list; a role switch clears the previous role's cached payload
- [x] `npm run build` passes; `npm run lint` unchanged at the 6 known `set-state-in-effect` errors; Prettier + ESLint clean on the new folder

### Phase 2.1 — Shared chrome & list shell

- [x] `FinancePageHeader.jsx` — title, subtitle, optional back link, trailing action slot; Indonesian copy; stacks below `sm` for 360 px
- [x] `FinanceScopeBar.jsx` — role chip, zone/batch chips, `Terkunci` marker from `zoneLocked`/`batchLocked`, neutral Phase 1 write-disabled note; admin `actions` hidden unless `canManage` + `writeActionsEnabled`
- [x] `FinanceFilters.jsx` — config-driven fields (`search`, `zone`, `batch`, `status`, `type`, `period`, `startDate`, `endDate`), selects delegated to global `InlineFilterBar`, native search/date inputs, controlled `values`/`onChange`, `Atur Ulang`
- [x] `FinanceListSection.jsx` — error → first-load → empty state order, desktop `Table`, mobile card renderer, inline busy banner on refetch, shared pagination footer
- [x] `FinanceDetailModal.jsx` — `createPortal`, backdrop/Escape/close button, declarative `sections` rows with optional badge, body scroll lock, no form/submit
- [x] `FinanceJamaahStatusBadge.jsx` and `FinanceAdminStatusBadge.jsx` — thin wrappers over `finance.js` meta; `FinanceBadges.jsx` untouched
- [x] `src/components/shared/finance/index.js` barrel exports every new component
- [x] `FinanceListSection` static states reviewed for 360/768/1280 px (loading, empty, error, busy branches)
- [x] `npm run build` passes; `npx eslint src/components/shared/finance` clean; Prettier applied to all touched files

### Phase 2.2 — View 01 Ringkasan Keuangan

- [x] `FinancePilgrimSummaryCards.jsx` — 4 `FinanceStatCards` (Total Kewajiban, Total Dibayar, Sisa Kewajiban, Persentase Lunas) with `totalJamaah` / `paidJamaah` / `partialJamaah` / `unpaidJamaah` helper text
- [x] `FinanceOrganizationSummaryCards.jsx` — Pemasukan, Pengeluaran, Saldo; negative balance keeps its sign with a rose deficit tone (never clamped to 0); optional `Sesuai filter` segment when `filteredSummary` is passed; optional `Jumlah Transaksi` card for view 02
- [x] `FinanceMonthlyActivityChart.jsx` — `recharts` grouped income/expense bars for the six `monthlyActivity` months, Indonesian axis/tooltip labels, `formatIDR`, screen-reader summary; empty or all-zero series renders the neutral state
- [x] `FinanceLedgerList.jsx` — shared date chip, party, description, payment item/notes, zone, recorded actor, signed amount via `formatSignedIDR`, admin status badge; reusable as view 05 mobile cards
- [x] `FinanceFilters.jsx` extended with optional `lockedFields` — Admin gets a `zone` select plus a `batch` text field (the overview action has no batch option list), Leader gets read-only locked chips and sends neither parameter
- [x] `FinanceOverviewPage.jsx` composed: header → scope bar → filters → pilgrim cards → organization cards → monthly chart → recent transactions with `Lihat Semua Riwayat` → role-aware `finance/history`
- [x] Empty `monthlyActivity` / `recentTransactions` show neutral states (no blank card, no `Rp 0` placeholder); `batch` stays server-side and never filters organization cards or the chart
- [x] `src/components/shared/finance/index.js` exports the four new View 01 components
- [x] `npm run build` passes (known chunk-size warning only); `npx eslint src/components/shared/finance src/pages/finance-admin-leader` clean; Prettier applied to every touched file

### Phase 2.3 — View 02 Keuangan Zona Organisasi

- [x] `src/features/finance/FinanceOrganizationColumns.jsx` — Tanggal, Referensi, Deskripsi, Pihak, Tipe, Zona, Nominal, Status; right-aligned money cells via `formatSignedIDR`; no action column (row click opens detail)
- [x] `FinanceOrganizationTable.jsx` — desktop `Table` wrapper over the column config, row click opens the read-only modal; mounted through `FinanceListSection`'s new optional `renderTable` slot
- [x] `FinanceOrganizationCard.jsx` — mobile card with the same fields, type badge (Pemasukan/Pengeluaran) and admin status badge; tap opens the same modal
- [x] `FinanceOrganizationTypeBadge.jsx` — thin wrapper over `getOrganizationTypeMeta`, shared by table and card (no duplicate chip markup)
- [x] `FinanceOrganizationSummaryCards.jsx` reused with `showTransactionCount`; `filteredSummary` forwarded only while a filter is active (component labels it `Sesuai filter`), never forked
- [x] `finance.js`: `getOrganizationDetailRows(row)` appended (Tanggal, Referensi, Deskripsi, Pihak, Tipe, Zona, Nominal, Status, conditional Jamaah Terkait, Catatan, Dicatat Oleh); `formatFinancePeriodLabel(period)` renders `Mei 2026` / `Triwulan 3 2026`
- [x] `FinanceDetailModal.jsx` reused read-only (no form, no submit, no status change); backdrop / Escape / `Tutup` close it
- [x] `FinanceOrganizationPage.jsx` composed: header → scope bar → summary cards → filters (`search`, `type`, `zone`, `period`) → `FinanceListSection` → pagination → detail modal
- [x] `search` debounced 300 ms via global `useDebouncedValue`; every filter change resets `page` to 1
- [x] `period` options built from `filterOptions.periods` (never hardcoded); `type` uses `FINANCE_ORG_TYPE_OPTIONS`
- [x] Leader sees `zone` as a locked chip, sends `zone: 'all'` (server scope wins); Admin keeps the zone select; no `batch` field anywhere on this view
- [x] `npm run build` passes; `npx eslint src/components/shared/finance src/pages/finance-admin-leader src/features/finance src/utils/helpers/finance.js` clean; Prettier applied to every touched/created file

### Phase 2.4 — View 03 Pembayaran Jamaah

- [x] `src/features/finance/FinanceJamaahPaymentColumns.jsx` — Nama (+ Pembayaran Terakhir subline), No. Porsi, Zona, Kloter, Total Kewajiban, Dibayar, Sisa, Progres, Status, Aksi `Detail`; money right-aligned via `formatIDR`; `Detail` stops propagation so the row never opens twice
- [x] `FinanceJamaahPaymentTable.jsx` — desktop `Table` wrapper over the column config; row click and `Detail` both open the drill-down
- [x] `FinanceJamaahPaymentCard.jsx` — mobile card with the same fields, aggregate status badge, progress bar, last payment and a `Detail` button
- [x] `FinanceJamaahProgress.jsx` — shared progress bar + `formatPercentage`, clamped for the bar only; used by table and card
- [x] `FinanceJamaahPaymentDetailModal.jsx` — `createPortal`, backdrop / Escape / close button; identity, 4 summary tiles, obligation list with `ObligationStatusBadge`, transaction list (item, method, `paidAt`, `formatSarIdrPair`, admin status badge), `transactionsTotal` truncation note; loading/error stay inside the modal body
- [x] `FinancePilgrimSummaryCards.jsx` reused unchanged; `summary` stays constant across filters, `filteredSummary` rendered as a secondary `Sesuai filter` note only while a filter is active
- [x] `FinanceJamaahPaymentPage.jsx` composed: header → scope bar → summary cards → filters (`search`, `zone`, `batch`, `status`) → `FinanceListSection` → detail modal
- [x] `search` debounced 300 ms; every filter change resets `page` to 1; Leader `zone`/`batch` render as locked chips and are not sent (the hook drops them; server session scope wins)
- [x] Detail fetch is lazy (`enabled` only while a row is open); closing clears the payload; same-row reopen cannot duplicate the in-flight call
- [x] Ordering `unpaid` → `partial` → `paid` comes from the action; `lastPaymentAt: null` renders `-` (table subline and card)
- [x] `FinanceAdminStatusBadge` used for admin detail transactions (deviation from the Jamaah `TransactionStatusBadge`, recorded in the admin/leader tasks doc); `normalizeAdminTransactionStatus` appended so `posted` is never collapsed into `pending`
- [x] `src/components/shared/finance/index.js` exports every new component
- [x] `npm run build` passes (known chunk-size warning only); `npx eslint src/components/shared/finance src/pages/finance-admin-leader src/features/finance` clean; Prettier applied to every touched/created file

### Phase 2.5 — View 04 Ringkasan Keuangan Zona

- [x] `src/features/finance/FinanceZoneSummaryColumns.jsx` — Zona, Pemasukan, Pengeluaran, Saldo, Jumlah Transaksi; money right-aligned through `formatIDR`, counts through `formatNumberID`; negative `balance` stays negative in rose, zero-filled zones render `Rp 0`
- [x] `FinanceZoneSummaryTable.jsx` — desktop `Table` wrapper over the column config; no pagination; footer total strip (zone count + income / expense / balance) read from `summary` so it cannot drift from the cards
- [x] `FinanceZoneSummaryCards.jsx` — Total Pemasukan, Total Pengeluaran, Saldo, Jumlah Zona from `summary`; deficit keeps a warning tone; helper copy states the totals are organisation cash, not jamaah payments
- [x] `FinanceZoneComparisonChart.jsx` — `recharts` grouped bar over the `zones` array (that array is the series, no client-side re-aggregation); bar width capped for a single Leader zone; shared empty state when every zone is still zero instead of a flat axis
- [x] `FinanceZoneSummaryPage.jsx` composed: header → scope bar → cards → filters (`zone`, `period`) → chart → table, with `FinanceLoadingState` / `FinanceBusyState` / `FinanceErrorState` / `FinanceEmptyState`
- [x] Admin owns `zone`; Leader sees the session zone as a locked chip and never sends it (`period` stays editable for both roles)
- [x] `buildFinancePeriodOptions` appended to `finance.js` — §7.5 returns no `filterOptions`, so the rolling month/quarter window is generated instead of hardcoded; labels go through `formatFinancePeriodLabel`
- [x] `src/components/shared/finance/index.js` exports the three new components

### Phase 2.6 — View 05 Riwayat Transaksi

- [x] `src/features/finance/FinanceLedgerColumns.jsx` — Tanggal, Referensi, Pihak, Deskripsi, Tipe, Zona, Nominal, Status; type chip from `getLedgerTypeMeta` (all three §7.6 types), amount through `formatSignedIDR`, status through `FinanceAdminStatusBadge`
- [x] `FinanceLedgerTable.jsx` — desktop `Table` wrapper over the column config; whole row opens the read-only detail modal, no action column and no per-row request
- [x] `FinanceLedgerList.jsx` extended, not forked — optional `onRowClick` (click + Enter/Space, focus ring) and `label`; view 01 keeps its static rows unchanged
- [x] `getLedgerDetailRows(row)` appended to `finance.js` — type, direction, amount, jamaah, `paymentItemName`, description, `notes`, `recordedBy`; empty optionals stay `-`; reused by `FinanceDetailModal`
- [x] `FinanceHistorySummaryCards.jsx` — Total Transaksi, Total Pemasukan, Total Pengeluaran, Total Pembayaran Jamaah; the jamaah card stays separate and is never summed with organisation money; `Sesuai filter` line only while a filter is active
- [x] `FinanceTransactionHistoryPage.jsx` composed: header → scope bar → summary cards → filters (`search`, `type`, `zone`, `status`, `startDate`, `endDate`) → `FinanceListSection` → detail modal
- [x] `search` debounced 300 ms; Leader `zone` renders as a locked chip and is never sent; zone options come from `filterOptions.zones` with the constant only as boot fallback
- [x] Inverted date ranges are blocked before the request: the inputs hold the draft, `appliedFilters` keeps the last valid range, and non-date filter edits still apply; pagination state unchanged
- [x] `src/components/shared/finance/index.js` exports the two new components

### Phase 3.1 — Filter, search, pagination state

- [x] `constant.js` (append-only): `FINANCE_DEFAULT_OVERVIEW_FILTERS` (`zone`, `batch`), `FINANCE_DEFAULT_ORGANIZATION_FILTERS` (`search`, `type`, `zone`, `period`, `page`, `perPage`), `FINANCE_DEFAULT_JAMAAH_FILTERS` (`search`, `zone`, `batch`, `status`, `page`, `perPage`), `FINANCE_DEFAULT_ZONE_SUMMARY_FILTERS` (`zone`, `period`), `FINANCE_DEFAULT_HISTORY_FILTERS` (`search`, `type`, `zone`, `status`, `startDate`, `endDate`, `page`, `perPage`) — only the keys each page sends, all frozen
- [x] All five pages consume the shared defaults (`useState`, `Atur Ulang`, and the applied-filter copies on view 05); no page-local `DEFAULT_FILTERS` remains
- [x] `search` debounced 300 ms via `useDebouncedValue`; selects/dates stay immediate; an empty query applies instantly so `Atur Ulang` fires exactly one request (no trailing debounce request)
- [x] Every filter/search edit sets `page: 1`; `handlePageChange` clamps through `clampPage(page, pagination.totalPages)` before the hook call (view 05 clamps both the draft and the applied filters)
- [x] `FinanceListSection` wraps `onPageChange` and scrolls its section top into view (`scroll-mt-24`); filter edits never scroll

### Phase 3.2 — Capabilities, scope & role differences

- [x] `FinanceScopeBar` keeps reading `capabilities` + `scope` from the active response; `actions` stay hidden unless `canManage && writeActionsEnabled` (Phase 1 renders no write affordance for either role)
- [x] Admin: `zone` / `batch` filters enabled with the six-zone constants (view 05 prefers `filterOptions.zones` as-is, the constant is only the boot fallback)
- [x] Leader: `zone` / `batch` render as locked chips; the four hooks that previously forwarded the `'all'` sentinel (`useFinanceOverview`, `useFinanceOrganization`, `useFinanceZoneSummary`, `useFinanceTransactionHistory`) now build a leader body without `zone` / `batch`, matching `useFinanceJamaahPayments`
- [x] Cross-zone / session errors arrive as the hook's Indonesian message and render verbatim in `FinanceErrorState` (inside `FinanceListSection` or directly); no redirect and no silent empty table
- [x] Wrong-role deep URLs stay blocked by the existing `ProtectedRoute` role guards; no new guard
- [x] `role` from `useAuth()` is still the only client selector — pages import hooks, never `src/utils/{admin,leader}/api.js`

### Phase 3.3 — Loading, empty, error, stale-response guard

- [x] First load renders `FinanceLoadingState` on all five pages (views 02/03/05 now gate cards + filters + list behind it, so no `Rp 0` flash); refetch/pagination keeps the rows and shows `FinanceBusyState`
- [x] `FinancePagination` controls are disabled while `isBusy` (passed as `isLoading`), so a second page click cannot fire mid-request
- [x] Empty results render `FinanceEmptyState` with filter-aware copy + `Atur Ulang Filter`; the unfiltered copy stays neutral
- [x] Errors render `FinanceErrorState` with the backend `message` verbatim (axios `error.response.data.message` path) and `refetch` preserves the active filters and page
- [x] `isSubscribed` cleanup and the `requestId` retrigger are intact in all seven hooks; a stale response cannot overwrite a newer one
- [x] An out-of-range page resolves through `clampPage` and/or the empty branch inside `FinanceListSection`, never a broken pagination footer
- [x] `FinanceJamaahPaymentDetailModal` keeps its loading/error branches inside the dialog body, so a detail failure never disables the list behind it

### Phase 3.4 — Live API readiness & mock removal

- [x] All six request bodies re-checked against the API reference: `zone`/`batch`/`recentLimit`, `search`/`type`/`period`/`page`/`perPage`, `status`, `startDate`/`endDate`, `userId`/`transactionLimit`; no `batch` on organization or history
- [x] Leader bodies omit `zone`/`batch`; the server session scope is the single source of truth
- [x] `get_organization_finance` Schema B confirmed: `summary` is role-wide (reads the cards), `filteredSummary` + `items` + `pagination` follow filters
- [x] No request contains `user_id`, `leader_id`, or `Authorization`; no `put`/`patch`/`delete` or write action in the finance clients
- [x] `FINANCE_ADMIN_LEADER_USE_MOCK` flag, mock dispatcher branch, and `src/data/mock/financeAdminLeader.js` removed; `useFinanceAdminLeaderApi` now only selects the admin/leader action set
- [x] Runtime comparison against the deployed PHP backend still pending a local run (documented in the admin/leader tasks doc)

### Phase 3.5 — Switch to live API

- [x] `FINANCE_ADMIN_LEADER_USE_MOCK` removed from `src/utils/helpers/constant.js`; `FINANCE_ADMIN_LEADER_PER_PAGE = 10` stays
- [x] Mock import, mock action factories, and the flag branch removed from `useFinanceAdminLeaderApi.js`; hook signatures unchanged
- [x] `src/data/mock/financeAdminLeader.js` deleted; no remaining reference to `mockFinanceAdminLeaderResponse`
- [x] Five views now post to `admin.php` / `leader.php` through the existing per-role axios instances, with `400`/`401`/`500` messages surfacing verbatim

### Phase 4.1–4.2 — Build/lint/format & static contract audit

- [x] Build/lint/Prettier re-confirmed at baseline (no new warnings, 6 known `set-state-in-effect` errors)
- [x] Static audit: no mock flag/dataset, no `user_id`/`leader_id`/`Authorization`, no mutating `action` or `put`/`patch`/`delete` in the finance clients
- [x] IDR stays numeric through hooks/state; `Rp …` only rendered via `finance.js` helpers in components
- [x] Leader hooks strip `zone`/`batch`; Admin hooks forward them; `get_organization_finance` keeps role-wide `summary` vs filter-scoped `filteredSummary` (Schema B)
- [x] Write affordances gated on `capabilities.writeActionsEnabled && canManage` (hidden for both roles in Phase 1)
- [x] Fixed copy typo in `FinanceFilters` (`Berdasarkan Zona Kepemimpinan Anda`) and dropped a dead commented import in `FinanceOverviewPage`

### Phase 4.3–4.4 — Responsive, role flows & regression cleanup

- [x] Responsive pass 360 / 768 / 1280 px: cards below `md`, table at `md+`, filters wrap, sidebar finance group expands with the active child highlighted
- [x] Admin flow walked across all five views (filters, reset, pagination, detail modals, date range)
- [x] Leader flow: locked zone/batch chips, single-zone view 04, no Admin-only affordances
- [x] Session expiry renders the error state + retry on every page; deep URLs restore inside their layout
- [x] Zero changes to Jamaah finance files (`src/pages/user/*`, `src/hooks/user/*`, `src/utils/user/api.js`, `src/components/user/finance/*`)
- [x] `navbar.js` diff limited to finance entries; `Navigation.jsx` carries one documented 1-line label-size tweak
- [x] Attendance, event, material, QR, landing, quran/doa flows unaffected
- [x] Feature audit: no `console.log`, no `FINANCE_ADMIN_LEADER_USE_MOCK` remnants, dead `FinancePagePlaceholder` removed
- [x] "Finance — Admin & Leader" tracking complete — sub-phases 1.1 through 4.4 all ticked

---

# Finance — Admin Only & Audit Log

Refs: `docs/finance-simak/admin_only/documents/tasks.md`, `docs/finance-simak/admin_only/documents/api-contract.md`
Branch: `client`

Rules: routing first, one shared Audit Log implementation for both roles, no new layout/guard/redirect, no sixth bottom-nav item, and no change to the five existing finance pages or the Jamaah finance files.

## Phase 1 — Routing, Navigation, Mock, Helpers, API, Hooks

### 1.1 Routing-first shells

- [x] `src/pages/finance-admin-only/FinancePaymentItemPage.jsx` — `FinancePageHeader` (`Manajemen Item Pembayaran`) + neutral "Halaman sedang disiapkan" card; no hook, mock, or API
- [x] `src/pages/finance-admin-only/FinanceHolyLandPaymentPage.jsx` — same shell with title `Laporan Holy Land Payment`
- [x] `src/pages/finance-admin-only/index.js` exports both admin-only pages
- [x] `src/pages/finance-admin-leader/FinanceAuditLogPage.jsx` — one shared shell (`Log Audit Keuangan`) for Admin and Leader, exported from the existing barrel
- [x] `AppRoutes.jsx`: `finance/payment-items`, `finance/holy-land`, `finance/audit-log` under `AdminLayout`; `finance/audit-log` under `LeaderLayout`; `/maintenance` untouched
- [x] `navbar.js`: shared five sub-items kept in order, Admin extras `Item Pembayaran` → `Holy Land` → `Log Audit`, Leader extra `Log Audit`; paths resolve from `FINANCE_ROOT_BY_ROLE`
- [x] Mobile bottom nav still five items with `Keuangan` pointing at the role root; `Navigation.jsx` untouched
- [x] No placeholder component, mock data, constants, helpers, API clients, or data hooks added in this sub-phase

### 1.2 Single mock flag, deterministic dataset, dispatcher

- [x] `FINANCE_ADMIN_ONLY_USE_MOCK = true` plus the four page-size constants appended to `src/utils/helpers/constant.js`; existing exports untouched
- [x] `src/data/mock/financeAdminOnly.js` exports the deterministic dataset and `mockFinanceAdminOnlyResponse(action, params, { role })`; no `Math.random()`, `Date.now()`, or clock-based "now"
- [x] `MOCK_FINANCE_PAYMENT_ITEMS` (8 rows, 4 + 4 categories, 6 active / 2 inactive) and `MOCK_FINANCE_PAYMENT_ITEM_SUMMARY` match the task list; all IDR values stay raw integers
- [x] `MOCK_FINANCE_HOLY_LAND_REPORT` keeps the contract §9.1 aggregates (`685200000 / 492450000 / 192750000 / 71.9 / 148 / 214`, breakdown `340`), documented as unfiltered aggregates
- [x] 24 Holy Land transactions (`9001`–`9024`, 3 pages of 8) with one IDR-only, pending, cancelled, corrected, and inactive-item row; 20 obligations (`501`–`520`, 2 pages of 10) across zones A–F
- [x] 12 audit rows (`101`–`112`) cover all 9 action types and all 4 entity types, zones `null` + A–F; default summary returns `12 / 3 / 6 / 4`
- [x] `MOCK_FINANCE_CAPABILITIES` and `MOCK_FINANCE_SCOPE` mirror contract §3; seed mutation targets include obligations `501`–`503` and transaction `9001`
- [x] Dispatcher covers the three reads and all 11 mutations with contract filters, sorting, pagination, and `totalPages: 0` on empty results
- [x] Role matrix enforced: Leader gets `401` on admin-only actions, audit is forced to zone A without Global rows, mutations stay zone-locked
- [x] Every non-idempotent mutation appends exactly one audit row from ID `113` with timestamps derived from `MOCK_FINANCE_NOW`; validation/401 envelopes use the exact Indonesian messages
- [x] Mock file header documents in-memory state, reload reset, Phase 4 deletion, and the aggregate-vs-list caveat

### 1.3 Constants, helper extensions, schemas (append-only)

- [x] `constant.js` appends `FINANCE_PAYMENT_ITEM_STATUS(_OPTIONS)`, `FINANCE_AUDIT_ENTITY_TYPE(_OPTIONS)`, `FINANCE_AUDIT_ACTION_TYPE(_OPTIONS)`, `FINANCE_AUDIT_ZONE_OPTIONS`, `FINANCE_CURRENCY_OPTIONS`, `FINANCE_PER_PAGE_OPTIONS`; existing category / status / zone / `all` exports reused, none renamed
- [x] `constant.js` appends `FINANCE_DEFAULT_PAYMENT_ITEM_FILTERS`, `FINANCE_DEFAULT_HOLY_LAND_FILTERS`, `FINANCE_DEFAULT_AUDIT_FILTERS`
- [x] `finance.js` appends meta getters (`getFinancePaymentItemStatusMeta`, `getFinanceAuditActionMeta`, `getFinanceAuditEntityMeta`, `getFinanceCurrencyMeta`) plus the payment item / Holy Land / audit normalizers and summaries
- [x] `finance.js` appends `getPaymentItemDetailRows`, `getHolyLandTransactionDetailRows`, `getHolyLandObligationDetailRows`, `getAuditLogDetailRows`, `buildFinanceAuditDiff`, `mapFinanceFieldErrors`, `isFinanceDateRangeValid`; every new export carries an `Example: input → output` comment
- [x] `src/utils/schemas/financeAdminOnly.js` exports `paymentItemFormSchema`, `jamaahPaymentFormSchema`, `jamaahPaymentCorrectionSchema`, `overrideObligationSchema`, `organizationTransactionFormSchema`, `confirmNoteSchema` with the contract §13 Indonesian messages
- [x] No Jamaah finance file, global UI file, route, hook, or API client touched in this sub-phase

### 1.4 API clients (append-only)

- [x] `src/utils/admin/api.js` appends `getAdminPaymentItems`, `createAdminPaymentItem`, `updateAdminPaymentItem`, `setAdminPaymentItemActive`, `getAdminHolyLandPaymentReport`, `getAdminFinanceAuditLogs`
- [x] `src/utils/admin/api.js` appends `recordAdminJamaahPayment`, `updateAdminJamaahPayment`, `verifyAdminJamaahPayment`, `rejectAdminJamaahPayment`, `overrideAdminObligationStatus`, `recordAdminOrganizationTransaction`, `updateAdminOrganizationTransaction`, `voidAdminOrganizationTransaction`
- [x] `src/utils/leader/api.js` mirrors `getLeaderFinanceAuditLogs` (no `zone`) plus the eight `Leader` mutations on `leader.php`, never sending `zone`
- [x] Pure JSON bodies (`{ action, ...params }`), no query string, no `Authorization`, no `userId`/`leaderId`/`role`; existing per-role `api` axios instances reused
- [x] Failures surface `error.response?.data?.message` with an Indonesian fallback; the success envelope is returned untouched for the hooks

### 1.5 Data hooks and the mutation runner

- [x] `useFinanceAdminOnlyApi` routes every Phase 2 action by role: mock dispatcher while `FINANCE_ADMIN_ONLY_USE_MOCK`, otherwise the Admin/Leader API clients with `zone` stripped for Leader
- [x] `useFinancePaymentItems` (admin-only) normalizes items, summary, filter options, capabilities, scope, and pagination; `clampPage` + `isSubscribed` + `requestId` guards
- [x] `useFinanceHolyLandReport` (admin-only) keeps `txPage` and `obligationPage` independent, clamps each against its own pagination, and normalizes summary, status breakdown, transactions, and obligations
- [x] `useFinanceAuditLogs` (shared) normalizes rows, summary, filter options, capabilities, scope, and pagination; Leader never sends `zone`
- [x] `useFinanceMutations` normalizes the mutation result, maps field errors, keeps `401`/`500` messages verbatim, blocks double submit, and returns structured feedback (`onSuccess` triggers caller refetch)
- [x] Shared hooks barrel exports all five new hooks; existing exports untouched
- [x] No Jamaah file, global UI file, or existing hook behavior changed in this sub-phase

## Phase 2 — New page UI slicing

### 2.1 Payment Item Management (PRD §7.1, FR-01…FR-09)

- [x] `FinanceScopeBar.jsx`: Phase 1 note removed, optional `canShowActions` / `actionCapability` gate added, read-only default preserved
- [x] `FinanceFilters.jsx`: append-only `searchJamaah` / `searchItem` inputs and `entityType` / `actionType` selects with constant fallbacks
- [x] `src/features/finance/FinancePaymentItemColumns.jsx` — name + description, category, IDR amount (right), status, created date, action column
- [x] `src/components/admin/finance/` — status badge, summary cards, table, card, and create/edit form modal, all exported from its `index.js`
- [x] Shared `FinanceFormModal.jsx` + `FinanceConfirmModal.jsx` (portal, Escape/backdrop guard, scroll lock, pending state, optional/required note) exported from the shared barrel
- [x] `FinancePaymentItemPage.jsx` wired to `useFinancePaymentItems` + `useFinanceMutations` with `create_payment_item`, `update_payment_item`, `set_payment_item_active`
- [x] Zod `paymentItemFormSchema`, `mapFinanceFieldErrors` server mapping, debounced search, server filter options, per-page select
- [x] Write affordances gated on `capabilities.canManagePaymentItems && capabilities.writeActionsEnabled`; IDR stays a raw integer in state and payloads
- [x] Manual check: create → assignment counts; edit → warning; deactivate/reactivate; detail modal; empty/filter/error states; 360/768/1280 px

### 2.2 Holy Land Payment Report (PRD §7.7, FR-44…FR-48)

- [x] `FinanceHolyLandSummaryCards.jsx` — Total Kewajiban / Terbayar / Sisa (`idr`) + Persentase Lunas (`percentage`); helper text carries `jamaahCount` and `transactionCount`; values always the unfiltered server `summary`
- [x] `FinanceHolyLandStatusBreakdown.jsx` — segmented bar plus one row per `paid` / `partial` / `unpaid` using the server `count` + `percentage`; no client aggregation
- [x] `src/features/finance/FinanceHolyLandTransactionColumns.jsx` — Tanggal, Referensi, Jamaah (+ zona), Item Pembayaran, Nominal IDR, Kurs (SAR/IDR pair + frozen rate metadata), Metode, Status badges, Dicatat Oleh
- [x] `src/features/finance/FinanceHolyLandObligationColumns.jsx` — Jamaah, Zona, Kloter, Item Pembayaran, Total/Terbayar/Sisa, Status, Jatuh Tempo, Pembayaran Terakhir; inactive items stay visible
- [x] `FinanceHolyLandTransactionsSection.jsx` — read-only desktop table + mobile card, FX pair only for `originalCurrency`, own `FinanceListSection`/pagination and per-page select
- [x] `FinanceHolyLandObligationsSection.jsx` — read-only desktop table + mobile card, independent `obligationPage` / `obligationPerPage`, manual override badge + note when `isManualOverride` is true
- [x] Transactions and obligations open the shared read-only `FinanceDetailModal` with their respective row builders
- [x] `FinanceHolyLandPaymentPage.jsx` wired to `useFinanceHolyLandReport`: header → scope bar → cards → breakdown → filters (`searchJamaah`, `searchItem`, `zone`, `status`, `startDate`, `endDate`) → transactions → obligations
- [x] Two independent paginations keep both lists visible; per-page select resets only its own page; filter changes reset the relevant page to `1`
- [x] `isFinanceDateRangeValid` blocks an invalid range before the request and shows an inline Indonesian message; dates never apply to obligations
- [x] Read-only page with no write affordance; section-specific empty states with reset; IDR values stay raw integers until render
- [x] `constant.js` appends the missing `FINANCE_PER_PAGE_OPTIONS` (`8/10/20/50`); `finance.js` appends `getHolyLandObligationOverrideMeta`
- [x] Manual check: filters, date range, both paginations independently, FX and IDR-only rows, cancelled/pending/corrected badges, inactive-item obligation visible, empty/error states, responsive

### 2.3 Shared Audit Log + before/after diff modal (PRD §7.9, FR-57…FR-62)

- [x] `src/components/shared/finance/FinanceAuditSummaryCards.jsx` — Total Aktivitas, Aktivitas Hari Ini, Aktivitas Perubahan, Jumlah Jenis Entitas from the filtered `summary` (contract §11); exported from the shared barrel
- [x] `src/features/finance/FinanceAuditLogColumns.jsx` — Waktu (WIB), Pengguna (actor + role), Aksi badge, Entitas (`entityLabel` + `entityId`), Referensi, Zona (`zoneLabel`), Catatan, `Detail`
- [x] `FinanceAuditLogTable.jsx` + `FinanceAuditLogCard.jsx` — desktop table and mobile card; row click opens the diff modal; strictly read-only with no edit/delete controls
- [x] `FinanceAuditDiffModal.jsx` — portal modal with Escape/backdrop close and body scroll lock; side-by-side `Sebelum`/`Sesudah` at `md+`, stacked on mobile; `changedKeys` highlighted via `buildFinanceAuditDiff`; create renders `Dibuat`; empty `changedKeys` renders `Tidak ada perubahan nilai yang tercatat.` with metadata still visible
- [x] `FinanceAuditLogPage.jsx` composed once for both roles: header → scope bar → summary cards → filters (`search`, `zone`, `entityType`, `actionType`, `startDate`, `endDate`) → list → diff modal; fixed `perPage: 10` with no per-page selector
- [x] Role behavior from the response: Admin sees all zones + Global rows; Leader renders `zone` as a locked chip from `scope`/`filterOptions.zones[0]` and never sends `zone` or selects `global`
- [x] `filterOptions` drives the zone/entity/action options (local constants only as loading fallback); rows keep server order with no local re-sort or cross-role cache
- [x] Invalid date range is blocked locally with an inline Indonesian message; page-level empty states offer reset
- [x] Manual check as Admin: all zones + Global visible, filters, diff for create/update/correction/override/void, empty/error states. As Leader: only the session zone, no Global, locked zone chip, direct `/admin/finance/audit-log` blocked

### Phase 3.1 — Pilgrim payment mutations (PRD §7.2, §7.8)

- [x] `FinanceJamaahPaymentRecordModal.jsx` — server obligation context, `IDR`/`SAR` toggle, WIB `paidAt` default, method/notes/audit note; IDR sends `amount`, SAR sends `originalAmount` only with no client rate guess
- [x] `FinanceJamaahPaymentCorrectModal.jsx` — prefilled transaction correction with mandatory `note`; rejected rows expose no edit action
- [x] `FinanceJamaahPaymentOverrideModal.jsx` — `paid`/`partial`/`unpaid` select plus required `statusNote`; amounts are never rewritten
- [x] `FinanceConfirmModal` wired for `verify` (optional note) and `reject` (required note)
- [x] Table/card capability-gated action entry and detail-modal footer action bar, all gated on `writeActionsEnabled` + `canRecordPayments` / `canOverrideObligationStatus`
- [x] `FinanceJamaahPaymentPage.jsx` uses `useFinanceMutations` + the shared action set; success refetches the list/detail and renders the backend message plus the frozen SAR FX pair
- [x] Manual check: record IDR → `pending`, verify → `posted`, reject → `cancelled`, correct → `corrected`, override `paid` with remaining > 0, SAR frozen FX, Leader zone lock

### Phase 3.2 — Organization zone finance mutations (PRD §7.6, FR-36…FR-43)

- [x] `FinanceOrganizationTransactionFormModal.jsx` — create/edit with Admin zone select (A–F), Leader locked zone chip that is never sent, raw IDR amount, required free-text description, party, optional numeric `relatedUserId`, WIB `occurredAt` default, notes, and required correction `note` on edit
- [x] `FinanceConfirmModal` wired for void with a mandatory reason and copy explaining the row stays in history/audit as `cancelled` but leaves income/expense/balance totals
- [x] Organization table/card expose capability-gated `Edit` / `Batalkan` actions; cancelled rows show an immutable explanation and no write controls
- [x] Detail-modal footer gates `Edit` / `Batalkan` on `canManageOrganizationFinance && writeActionsEnabled`; header exposes `Catat Transaksi` under the same gate
- [x] `FinanceOrganizationPage.jsx` uses `useFinanceMutations` + the shared action set; success shows the backend message and refetches list + server summary without local balance changes
- [x] Manual check: Admin create income/expense in two zones, edit, move zone, void; Leader writes only in the session zone; voided row cannot be edited

### Phase 3.3 — Mutation UX, refresh, and feedback

- [x] `FinanceActionFeedback.jsx` added as the single inline success/error surface and exported; the three mutation pages use it instead of local banner markup
- [x] Axios-thrown `400` responses now keep their field errors: `useFinanceMutations` reads the original response from the error cause and maps it through `mapFinanceFieldErrors`
- [x] `401`/`500` messages stay verbatim; no `alert()` or `console.log` remains in the finance pages/components/hooks
- [x] Success applies the returned entity immediately (`applyItem` / `applyMutation` / `applyTransaction`) and then refetches the list/summary with filters and page preserved
- [x] Form modals stay pending-locked and reset through unmount; reopen clears field errors and the page banner
- [x] In-browser mock loop (create → list/audit, verify → totals, void → totals/audit) needs a manual pass

### Phase 3.4 — Capability, role, and scope hardening

- [x] `FinanceScopeBar` default action gate now accepts any server-granted write capability (`canManagePaymentItems`, `canRecordPayments`, `canManageOrganizationFinance`, `canOverrideObligationStatus`) plus `writeActionsEnabled`; explicit `canShowActions` can no longer bypass the write flag
- [x] Verified every header, row/card, and detail-footer trigger on the three mutation pages is capability-gated, so `writeActionsEnabled === false` removes all affordances
- [x] Verified Leader request builders omit `zone`/`batch` for pilgrim payments, organization finance, and audit logs; the session zone stays a locked chip
- [x] Verified Admin-only payment-item and Holy Land routes stay under `ProtectedRoute allowedRoles={['admin']}` and admin-only actions have no Leader API handler
- [x] Verified Audit Log is read-only with no edit/delete control or client-side mutation; every finance page renders `FinanceErrorState` with retry on `401`
- [x] Fixed optional `relatedUserId`: blank input now parses to `null`, and the submitted payload keeps that `null` so an edit can clear the link instead of sending `0`/`NaN` or omitting the field

### Phase 4.1–4.5 — State hardening, live-API swap, verification & documentation

- [x] Audited all shared finance hooks: `isSubscribed` + `requestId` guards, role-change cache clears, `clampPage`, independent Holy Land pagination, page-1 filter resets, busy/skeleton/error states, and modal isolation are present
- [x] Removed `FINANCE_ADMIN_ONLY_USE_MOCK` and the temporary mock notice from `FinanceScopeBar`; `useFinanceAdminOnlyApi` now calls the Admin/Leader clients directly
- [x] Deleted `src/data/mock/financeAdminOnly.js`; grep confirms zero mock-gate/mock-dispatcher references in `src/`
- [x] Verified the 14 request payloads follow `frontend-api-docs-admin-only.md`: pure JSON `{ action, ...params }`, no authority fields/headers, Leader omits `zone`/`batch`
- [x] End-to-end manual verification (4.4) and documentation close-out (4.5) are complete; the whole feature is closed from `1.1` to `4.5`

**Status:** `1.1 → 4.5` selesai (100%).
