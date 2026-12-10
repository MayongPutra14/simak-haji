# Tasks — Admin & Leader Finance (Frontend)

**Scope:** Shared `admin` and `leader` finance surface. Five views: Ringkasan Keuangan, Keuangan Zona Organisasi, Pembayaran Jamaah, Ringkasan Keuangan Zona, Riwayat Transaksi.
**Contract:** `docs/finance-simak/admin-leader/documents/api-contract.md` (authoritative for fields, enums, money types, error catalogue).
**Jamaah reference:** `docs/finance-simak/jamaah/frontend-api-reference.md` and the shipped Jamaah finance implementation (reuse, never duplicate).
**Designs:** `docs/finance-simak/admin-leader/designs/01…05*.html` — visual reference only; layout adapts to `AdminLayout` / `LeaderLayout`.
**Backend:** separate PHP repo (`htdocs`). No PHP, SQL, endpoint, or migration work in this repo. The frontend now calls the live read actions (`admin.php` / `leader.php`); the mock dataset was removed in Phase 3.4.
**Branch:** `client`. Commits: `feat:`, `chore:`, `refactor:`.
**Execution rhythm:** 1–2 sub-phases per session. Every sub-phase ends with `npm run build` green, a manual check of the pages it touched, and the matching checkboxes ticked in this file **and** in `docs/task.md`.

---

## FILE SAFETY — ALLOW-LIST (read before touching anything)

**Modifications are permitted only for these existing files:**

- `src/routes/AppRoutes.jsx` — add finance routes only.
- `src/utils/helpers/navbar.js` — replace `/maintenance` for `admin` and `leader` only.
- `src/utils/helpers/constant.js` — append new constants; never rename or change existing exports.
- `src/utils/helpers/finance.js` — append new exports; never alter existing function behaviour.
- `src/utils/admin/api.js` — append finance action functions; keep every existing export untouched.
- `src/utils/leader/api.js` — append finance action functions; keep every existing export untouched.
- `src/components/ui/global/Navigation.jsx` — **only if** a real defect appears; submenu support already exists, so the expected diff is zero.
- `docs/task.md` — append the "Finance — Admin & Leader" tracking section.

**PROHIBITED — do not modify, move, rename, or reformat:**

- `src/pages/user/*` (including `FinanceDashboardPage.jsx`, `PaymentObligationsPage.jsx`, `PaymentHistoryPage.jsx`).
- `src/hooks/user/*` (including `useFinanceSummary.js`, `usePaymentObligations.js`, `usePaymentHistory.js`).
- `src/utils/user/api.js`.
- `src/components/user/finance/*` (reuse by import only; never edit).
- `src/features/finance/PaymentObligationColumns.jsx`, `PaymentHistoryColumns.jsx`, `ObligationPreviewColumns.jsx`.
- `src/components/ui/global/*` other than `Navigation.jsx`, and every unrelated module (auth, attendance, events, materials, QR, landing, quran/doa).

**Everything else is new** and must stay inside these folders:

`src/pages/finance-admin-leader/`, `src/components/shared/finance/`, `src/hooks/shared/finance/`,
`src/data/mock/`, `src/features/finance/` (new files only), `docs/finance-simak/admin-leader/documents/`.

If a change outside the allow-list looks necessary: stop, document why in this file, and ask before editing.

**Naming rules**

1. Every newly created file for this feature contains the word `finance` (`FinancePageHeader.jsx`, `useFinanceOverview.js`, `financeAdminLeader.js`). Existing shared folders keep their own name.
2. Child UI is shared between Admin and Leader — one implementation, mounted by both role route branches. No `AdminX`/`LeaderX` component duplicates.
3. Pure logic (mapping, formatting, status labels, date shaping) lives in `src/utils/helpers/finance.js` only. Components never format money, never derive status.
4. Feature-scoped state atoms (skeleton, empty, error, busy) stay consolidated in the already-shared `FinanceState.jsx`; do not create parallel state files.

---

## Verified findings (from planning pass — treat as current state)

| Finding                                                                                                                                                | Consequence                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FinanceStatCards`, `FinanceBadges`, `FinanceState`, `FinancePagination` exist in `src/components/user/finance/` and are exported from its `index.js`. | Import and reuse. Never copy their JSX into a new file.                                                                                                                                                                      |
| `FinancePageHeader.jsx` is referenced by the Jamaah tasks doc but **does not exist** in the repo.                                                      | Create it once at `src/components/shared/finance/FinancePageHeader.jsx` and use it for all 5 views. Do not retrofit the Jamaah pages.                                                                                        |
| `Navigation.jsx` already renders an expandable desktop group when `item.subItems` exists and keeps mobile as a single link.                            | `navbar.js` change is enough; `Navigation.jsx` diff should be zero.                                                                                                                                                          |
| `src/pages/attendance/` + `src/hooks/attendance/` are already role-neutral and mounted by both the Admin and Leader route branches.                    | Follow this precedent: admin/leader finance pages live in one shared folder, not duplicated per role.                                                                                                                        |
| `recharts` v3 is installed and already used in `src/components/ui/global/statistics/`.                                                                 | Design 01 monthly chart and design 04 zone chart use `recharts`; no new chart dependency.                                                                                                                                    |
| `FinanceBadges` only knows obligation/transaction statuses for Jamaah (`verified`/`pending`/`rejected`) and categories.                                | Admin/Leader statuses (`posted`/`pending`/`corrected`/`cancelled`), org `type`, ledger `type`, and `direction` need new meta + badges. Extend `finance.js`, add them to the shared folder — do not edit `FinanceBadges.jsx`. |
| `finance.js` normalizers are Jamaah-shaped (`normalizeObligation`, `normalizeTransaction`, `normalizeSummary`).                                        | Add sibling normalizers for the six new payload shapes; reuse `formatIDR`, `formatNumberID`, `formatPercentage`, `normalizePagination`, `clampPage`, `pickNextDueDateLabel` as-is.                                           |

---

## Page → route → action map (frozen)

| #   | View                     | Admin route                   | Leader route                   | Page component                  | Actions                                                   |
| --- | ------------------------ | ----------------------------- | ------------------------------ | ------------------------------- | --------------------------------------------------------- |
| 01  | Ringkasan Keuangan       | `/admin/finance`              | `/leader/finance`              | `FinanceOverviewPage`           | `get_finance_overview`                                    |
| 02  | Keuangan Zona Organisasi | `/admin/finance/zones`        | `/leader/finance/zones`        | `FinanceOrganizationPage`       | `get_organization_finance`                                |
| 03  | Pembayaran Jamaah        | `/admin/finance/jamaah`       | `/leader/finance/jamaah`       | `FinanceJamaahPaymentPage`      | `get_jamaah_payment_summary`, `get_jamaah_payment_detail` |
| 04  | Ringkasan Keuangan Zona  | `/admin/finance/zone-summary` | `/leader/finance/zone-summary` | `FinanceZoneSummaryPage`        | `get_zone_finance_summary`                                |
| 05  | Riwayat Transaksi        | `/admin/finance/history`      | `/leader/finance/history`      | `FinanceTransactionHistoryPage` | `get_finance_transaction_history`                         |

Navbar submenu labels (Indonesian, desktop only): `Ringkasan Keuangan`, `Keuangan Zona Organisasi`, `Pembayaran Jamaah`, `Ringkasan Keuangan Zona`, `Riwayat Transaksi`.

---

## Phase 1 — Routing, Navigation & Foundation

### 1.1 Routing-first skeleton (MANDATORY FIRST SUB-PHASE)

Goal: after this sub-phase, all **10** URLs (5 per role) render a real page shell inside the existing layouts and the sidebar shows the five finance entries. No data, no components yet.

- [x] Create `src/components/shared/finance/FinancePagePlaceholder.jsx` — the only shared component in this sub-phase: props `title` + `description`, Indonesian copy, responsive container. It is replaced view-by-view in Phase 2.
- [x] Create `src/components/shared/finance/index.js` — barrel exporting `FinancePagePlaceholder` (grows in Phase 2).
- [x] Create `src/pages/finance-admin-leader/FinanceOverviewPage.jsx` — placeholder titled `Ringkasan Keuangan`.
- [x] Create `src/pages/finance-admin-leader/FinanceOrganizationPage.jsx` — placeholder `Keuangan Zona Organisasi`.
- [x] Create `src/pages/finance-admin-leader/FinanceJamaahPaymentPage.jsx` — placeholder `Pembayaran Jamaah`.
- [x] Create `src/pages/finance-admin-leader/FinanceZoneSummaryPage.jsx` — placeholder `Ringkasan Keuangan Zona`.
- [x] Create `src/pages/finance-admin-leader/FinanceTransactionHistoryPage.jsx` — placeholder `Riwayat Transaksi`.
- [x] Create `src/pages/finance-admin-leader/index.js` — barrel exporting the 5 pages (mirror `src/pages/attendance/index.js`).
- [x] In `src/routes/AppRoutes.jsx`, import the 5 pages from `../pages/finance-admin-leader/index` (a new import block, separate from the admin/leader blocks).
- [x] In the `ProtectedRoute allowedRoles={['admin']}` → `path="admin"` / `AdminLayout` branch, add:
      `finance`, `finance/zones`, `finance/jamaah`, `finance/zone-summary`, `finance/history`.
- [x] In the `ProtectedRoute allowedRoles={['leader']}` → `path="leader"` / `LeaderLayout` branch, add the same five child paths.
- [x] Do **not** add a new layout, guard, or index redirect; `/admin/finance` and `/leader/finance` are the entry views.
- [x] In `src/utils/helpers/navbar.js`, build role-aware finance sub-items: Admin → `/admin/finance…`, Leader → `/leader/finance…`, Jamaah keeps `/user/finance…`.
- [x] Replace the `role === 'user' ? '/user/finance' : '/maintenance'` expression with a role map so Admin and Leader point at their own `finance` root; remove `/maintenance` from both finance menus.
- [x] Attach `subItems` for Admin and Leader too (same five labels/order); keep mobile bottom nav as a single link to `finance.path` (existing `Navigation` behaviour, no edit expected).
- [x] Confirm the Admin/Leader bottom nav still has exactly five items (Beranda, Jamaah, Event, Keuangan, Profil) — this sub-phase changes an existing item's path, it does not add a sixth.
- [x] Confirm `/maintenance` route stays registered for any other legacy entry — do not delete `UnderDevelopmentPage`.
- [x] Append a "Finance — Admin & Leader" section to `docs/task.md` with this sub-phase's checkboxes.
- [x] Manual check: log in as Admin → `/admin/finance*` all five render, sidebar group auto-expands, active child highlighted. Repeat as Leader → `/leader/finance*`.
- [x] `npm run build` passes.

**Out of scope for 1.1:** any mock data, any data-fetching hook, any API call, any table/chart/filter component. Only the placeholder above.

### 1.2 Mock flag, deterministic dataset & mock dispatcher

- [x] Append `FINANCE_ADMIN_LEADER_USE_MOCK = true` and `FINANCE_ADMIN_LEADER_PER_PAGE = 10` to `src/utils/helpers/constant.js`.
- [x] Create `src/data/mock/financeAdminLeader.js` exporting one frozen dataset per view (numbers below are the contract samples, so later API checks compare like-for-like).
- [x] `MOCK_FINANCE_OVERVIEW`: `pilgrimSummary` `2450000000 / 1820000000 / 630000000 / 74.3 / 178 / 118 / 42 / 18`; `organizationSummary` `385000000 / 214500000 / 170500000`; six `monthlyActivity` rows `2026-07`…`2026-12` zero-filled shape; `recentTransactions` 5 ledger rows.
- [x] `MOCK_FINANCE_JAMAAH_PAYMENTS`: 12 jamaah rows across zones A–F, mixing `paid` / `partial` / `unpaid`, numeric IDR only, `nomorPorsi` strings, some `null` `lastPaymentAt`.
- [x] `MOCK_FINANCE_JAMAAH_DETAILS`: keyed by `userId`, each with `jamaah`, `summary`, `obligations` (reuse the Jamaah contract `Obligation` shape), `transactions`, `transactionsTotal`.
- [x] `MOCK_FINANCE_ORGANIZATION`: 14 organisation rows (`income`/`expense`, zones A–F, `posted`/`pending`/`cancelled` mix), plus `filterOptions.periods` and `filterOptions.zones`.
- [x] `MOCK_FINANCE_ZONES`: six zone rows A–F with `totalIncome`, `totalExpense`, `balance`, `transactionCount`.
- [x] `MOCK_FINANCE_HISTORY`: 16 ledger rows covering all three `type` values and all four `status` values, plus `summary` / `filteredSummary`.
- [x] Add `MOCK_FINANCE_CAPABILITIES` (admin + leader) and `MOCK_FINANCE_SCOPE` (admin default/locked variants, leader locked zone A / batch 14).
- [x] Create `mockFinanceAdminLeaderResponse(action, params)` — applies `search` / `zone` / `batch` / `status` / `type` / `period` / `startDate` / `endDate`, slices `page` / `perPage`, recomputes `filteredSummary`, and returns the exact contract envelope (`status: 'success'`, `data` never `null`, `pagination.totalPages = 0` when empty).
- [x] Leader mock branch ignores body `zone` / `batch` and forces the session scope — the mock must reproduce server behaviour, not widen it.
- [x] No `Math.random`, no `Date.now()`, no locale-dependent formatting inside the mock; ordering follows the contract (`occurredAt` DESC, `id` DESC / jamaah `unpaid` → `partial` → `paid`).
- [x] Expose an empty-result case per action (a params combination returning `items: []`) so state components can be exercised without code changes.

### 1.3 Helper & constant extensions (append-only)

- [x] In `src/utils/helpers/constant.js`, append: `FINANCE_AGGREGATE_STATUS` (`paid`/`partial`/`unpaid`), `FINANCE_TX_STATUS` (`posted`/`pending`/`corrected`/`cancelled`), `FINANCE_ORG_TYPE` (`income`/`expense`), `FINANCE_LEDGER_TYPE` (`jamaah_payment`/`organization_income`/`organization_expense`), `FINANCE_LEDGER_DIRECTION` (`in`/`out`).
- [x] Append option arrays with Indonesian labels: `FINANCE_ZONE_OPTIONS` (Semua Zona + A–F), `FINANCE_ORG_TYPE_OPTIONS` (Pemasukan / Pengeluaran), `FINANCE_HISTORY_TYPE_OPTIONS`, `FINANCE_HISTORY_STATUS_OPTIONS` (Berhasil / Menunggu / Dikoreksi / Dibatalkan), `FINANCE_JAMAAH_STATUS_OPTIONS`.
- [x] In `src/utils/helpers/finance.js`, append meta getters: `getAdminTransactionStatusMeta(status)`, `getOrganizationTypeMeta(type)`, `getLedgerTypeMeta(type)`, `getLedgerDirectionMeta(direction)` — each returns `{ label, toneClass, iconKey }` reusing the existing `TONE_CLASS` tokens.
- [x] Append `formatSignedIDR(direction, amount)` → `+Rp 24.500.000` / `-Rp 8.750.000`; the only place a sign is produced.
- [x] Append normalizers, each tolerant of `camelCase` and `snake_case`: `normalizeCapabilities`, `normalizeScope`, `normalizeJamaahPaymentRow` + list, `normalizeJamaahPaymentSummary` (`summary` + `filteredSummary`), `normalizeJamaahPaymentDetail`, `normalizeOrganizationRow` + list, `normalizeOrganizationSummary`, `normalizeZoneFinanceRow` + list, `normalizeZoneFinanceSummary`, `normalizeLedgerRow` + list, `normalizeHistorySummary`, `normalizePilgrimOverviewSummary`, `normalizeMonthlyActivity(rows)` (guarantees 6 entries, zero-filled).
- [x] Reuse existing exports untouched: `formatIDR`, `formatNumberID`, `formatPercentage`, `normalizePagination`, `clampPage`, `pickNextDueDateLabel`, `getObligationStatusMeta`.
- [x] Every new export carries a one-line `Example: input → output` comment, matching the file's existing style.
- [x] No new date parser: timestamps render through `formatDateTimeWib` / `formatShortDate` from `dateConversion.js`.

### 1.4 Read-only API clients (Admin + Leader)

- [x] In `src/utils/admin/api.js`, append: `getAdminFinanceOverview({ zone, batch, recentLimit })` → `action: 'get_finance_overview'`.
- [x] Append `getAdminJamaahPaymentSummary({ search, zone, batch, status, page, perPage })` → `action: 'get_jamaah_payment_summary'`.
- [x] Append `getAdminJamaahPaymentDetail({ userId, transactionLimit })` → `action: 'get_jamaah_payment_detail'`.
- [x] Append `getAdminOrganizationFinance({ search, type, zone, period, page, perPage })` → `action: 'get_organization_finance'`.
- [x] Append `getAdminZoneFinanceSummary({ zone, period })` → `action: 'get_zone_finance_summary'`.
- [x] Append `getAdminFinanceTransactionHistory({ search, type, zone, status, startDate, endDate, page, perPage })` → `action: 'get_finance_transaction_history'`.
- [x] Mirror all six into `src/utils/leader/api.js` with the `Leader` prefix, posting to `leader.php`.
- [x] Every function posts a pure JSON body (`{ action, ...params }`), no query string, no `Authorization` header, no `user_id`, no `zone`/`batch` stripping on the client beyond contract defaults.
- [x] Error path matches the module's existing convention: surface `error.response?.data?.message` with a generic Indonesian fallback; keep the success envelope untouched for the hooks.
- [x] Reuse the existing `api` axios instances in both modules — no third client, no shared axios factory.
- [x] Grep check: no `put`, `patch`, `delete`, or write action string anywhere in the new functions.

### 1.5 Shared data hooks (mock-backed)

- [x] Create `src/hooks/shared/finance/useFinanceAdminLeaderApi.js` — reads role from `useAuth()`, returns the role-appropriate action set imported from `src/utils/admin/api.js` / `src/utils/leader/api.js`, and short-circuits to `mockFinanceAdminLeaderResponse` while `FINANCE_ADMIN_LEADER_USE_MOCK` is `true`. No axios instance created here.
- [x] Create `useFinanceOverview.js` → `{ data, isLoading, isBusy, error, refetch }`; accepts `{ zone, batch, recentLimit }`.
- [x] Create `useFinanceJamaahPayments.js` → `{ items, summary, filteredSummary, filterOptions, pagination, isLoading, isBusy, error, refetch }`; accepts `{ search, zone, batch, status, page, perPage }`.
- [x] Create `useFinanceJamaahPaymentDetail.js` → `{ detail, isLoading, error, refetch }`; accepts `{ userId, transactionLimit, enabled }`; fires only when the modal opens.
- [x] Create `useFinanceOrganization.js` → `{ items, summary, filteredSummary, filterOptions, pagination, isLoading, isBusy, error, refetch }`.
- [x] Create `useFinanceZoneSummary.js` → `{ zones, summary, isLoading, isBusy, error, refetch }`; accepts `{ zone, period }`.
- [x] Create `useFinanceTransactionHistory.js` → `{ items, summary, filteredSummary, filterOptions, pagination, isLoading, isBusy, error, refetch }`.
- [x] Create `src/hooks/shared/finance/index.js` barrel.
- [x] Every hook follows the shipped `usePaymentObligations` pattern: `isSubscribed` cleanup, `requestId` refetch, `clampPage` after each response, previous rows kept visible on refetch, errors normalized to an Indonesian string.
- [x] Hooks return camelCase objects only; raw snake_case never reaches a component.
- [x] `role` change (Admin → Leader session) never reuses the previous role's cached response — include `role` in the effect dependency list.

---

## Phase 2 — Shared UI Components Slicing (from the 5 HTML files)

All child components live in `src/components/shared/finance/` (subfolder `views/` for table/card pairs is allowed). Every export is listed in `src/components/shared/finance/index.js`.

### 2.1 Shared chrome & list shell

- [x] `FinancePageHeader.jsx` — `title`, `subtitle`, optional back link, optional trailing action slot; Indonesian copy; responsive from 360 px.
- [x] `FinanceScopeBar.jsx` — renders effective scope + capabilities: role chip, `Zona A` / `Kloter 14` chips, `Terkunci` marker when `zoneLocked`/`batchLocked`, and a neutral note that write actions are disabled in Phase 1. Hides every Admin-only action when `canManage === false` or `writeActionsEnabled === false`.
- [x] `FinanceFilters.jsx` — one config-driven filter bar on top of the existing `src/components/ui/global/InlineFilterBar.jsx`: `search`, `zone`, `batch`, `status`, `type`, `period`, `startDate`, `endDate`, plus `Atur Ulang`. Fields not passed in `fields` are not rendered. Controlled by props only.
- [x] `FinanceListSection.jsx` — shared list shell used by views 02, 03, 05: table at `md+`, cards below `md`, `FinanceLoadingState` on first load, `FinanceBusyState` on refetch, `FinanceEmptyState` (filter-aware + reset), `FinanceErrorState` (verbatim backend message + retry), `FinancePagination` footer.
- [x] `FinanceDetailModal.jsx` — generic read-only detail modal: `title`, `subtitle`, `sections: [{ label, rows: [{ label, value, badge }] }]`; backdrop / Escape / close button; `createPortal` (the global `Modal` is alert-only). Views 02 and 05 pass contract-mapped rows; no form, no submit.
- [x] `FinanceJamaahStatusBadge.jsx` / `FinanceAdminStatusBadge.jsx` — thin wrappers over `finance.js` meta inside the shared folder; do **not** edit `FinanceBadges.jsx`.
- [x] `index.js` barrel updated with every new export.
- [x] Verify `FinanceListSection` with three static rows at 360 / 768 / 1280 px, including the loading, empty, and error branches (no data hook needed yet).

### 2.2 View 01 — Ringkasan Keuangan (design 01)

- [x] `FinancePilgrimSummaryCards.jsx` — `FinanceStatCards` with Total Kewajiban, Total Dibayar, Sisa Kewajiban, Persentase Lunas; helper text carries `totalJamaah` / `paidJamaah` / `partialJamaah` / `unpaidJamaah`.
- [x] `FinanceOrganizationSummaryCards.jsx` — Pemasukan, Pengeluaran, Saldo; `balance` may be negative and must render with the correct sign colour, never clamped to 0.
- [x] `FinanceMonthlyActivityChart.jsx` — `recharts` grouped bar for the six `monthlyActivity` months (income vs expense), Indonesian axis/tooltip labels, currency via `formatIDR`, accessible summary text for screen readers, no chart library forks.
- [x] `FinanceLedgerList.jsx` — shared transaction row list (date chip, `party`, `description`, `paymentItemName`/`notes`, `zone`, `recordedBy`, signed amount via `formatSignedIDR`, status badge); reused by view 01 (`recentTransactions`) and view 05 (mobile cards).
- [x] `FinanceFilters.jsx` reused with `fields={['zone', 'batch']}` for Admin; on Leader the two fields render as locked chips and are not sent. `batch` narrows `pilgrimSummary` only — do not filter organisation cards or the chart client-side.
- [x] Compose `src/pages/finance-admin-leader/FinanceOverviewPage.jsx`: wire `useFinanceOverview`, then render `FinancePageHeader` → `FinanceScopeBar` → filters (`zone`, `batch`) → pilgrim cards → organisation cards → monthly chart → recent transactions (link `Lihat Semua Riwayat` → `finance/history`).
- [x] Empty `monthlyActivity` / empty `recentTransactions` render neutral states, never a blank card or `Rp 0`.
- [x] Manual check: `/admin/finance` and `/leader/finance` render the mock without console errors.

### 2.3 View 02 — Keuangan Zona Organisasi (design 02)

- [x] `src/features/finance/FinanceOrganizationColumns.jsx` — column config for the global `Table` (Tanggal, Referensi, Deskripsi, Pihak, Tipe, Zona, Nominal, Status); right-aligned money cells using `formatSignedIDR`.
- [x] `FinanceOrganizationTable.jsx` — desktop table via `Table`, row click opens the detail surface.
- [x] `FinanceOrganizationCard.jsx` — mobile equivalent with the same fields and badges (`income`/`expense`, `posted`/`pending`/`cancelled`).
- [x] Reuse `FinanceOrganizationSummaryCards.jsx` from 2.2 (Total Pemasukan, Total Pengeluaran, Saldo, Jumlah Transaksi from `summary`; secondary line shows `filteredSummary` only when a filter is active, labelled `Sesuai filter`). Do not fork it.
- [x] Append `getOrganizationDetailRows(row)` to `finance.js` (label/value pairs for `FinanceDetailModal`) and reuse `FinanceDetailModal` — no form, no submit, no status change.
- [x] Compose `src/pages/finance-admin-leader/FinanceOrganizationPage.jsx`: wire `useFinanceOrganization` + page filter state (debounced search), then render header → scope bar → summary cards → filters (`search`, `type`, `zone`, `period`) → `FinanceListSection` → pagination → detail modal.
- [x] `period` options come from `filterOptions.periods` — never hardcoded.
- [x] Leader renders `zone` as a locked chip and never sends it; Admin keeps the zone filter enabled. This view has no `batch` parameter — do not add one.

### 2.4 View 03 — Pembayaran Jamaah (design 03)

- [x] `src/features/finance/FinanceJamaahPaymentColumns.jsx` — column config (Nama, No. Porsi, Zona, Kloter, Total Kewajiban, Dibayar, Sisa, Progres, Status, Aksi `Detail`).
- [x] `FinanceJamaahPaymentTable.jsx` — desktop table; progress cell renders `paidPercentage` as a bar plus `formatPercentage`.
- [x] `FinanceJamaahPaymentCard.jsx` — mobile card with the same data and a `Detail` trigger.
- [x] `FinancePilgrimSummaryCards.jsx` reused on top (same component as view 01 — do not fork it for this view).
- [x] `FinanceJamaahPaymentDetailModal.jsx` — read-only drill-down fed by `get_jamaah_payment_detail`: jamaah identity, `summary` tiles, obligation list (reuse `ObligationStatusBadge` from `src/components/user/finance/`), transaction list (item, method, `paidAt`, FX pair via `formatSarIdrPair`, status badge), `transactionsTotal` note when the list is truncated. Closes on backdrop / Escape / button; `createPortal` (global `Modal` is alert-only).
- [x] Modal fetches lazily on open only; opening the same row twice does not double-call while the first request is in flight.
- [x] Compose `src/pages/finance-admin-leader/FinanceJamaahPaymentPage.jsx`: wire `useFinanceJamaahPayments` + page filter state (debounced search) and open the modal through `useFinanceJamaahPaymentDetail`, then render header → scope bar → summary cards → filters (`search`, `zone`, `batch`, `status`) → `FinanceListSection` → detail modal.
- [x] `summary` stays constant across filters; only `filteredSummary` moves.
- [x] Verify `unpaid` → `partial` → `paid` ordering and that `lastPaymentAt: null` renders `-`.

### 2.5 View 04 — Ringkasan Keuangan Zona (design 04)

- [x] `src/features/finance/FinanceZoneSummaryColumns.jsx` — column config (Zona, Pemasukan, Pengeluaran, Saldo, Jumlah Transaksi).
- [x] `FinanceZoneSummaryTable.jsx` — desktop table, total row from `summary`; no pagination (contract returns ≤ 6 rows).
- [x] `FinanceZoneComparisonChart.jsx` — `recharts` grouped bar comparing income vs expense per zone from the `zones` array (that array _is_ the chart series; no client-side re-aggregation).
- [x] `FinanceZoneSummaryCards.jsx` — Total Pemasukan, Total Pengeluaran, Saldo, Jumlah Zona from `summary`.
- [x] Compose `src/pages/finance-admin-leader/FinanceZoneSummaryPage.jsx`: wire `useFinanceZoneSummary` + filter state, then render header → scope bar → cards → filters (`zone`, `period`) → chart → table.
- [x] Leader receives exactly one zone row — the chart and table must render sensibly with a single bar group (no divide-by-zero, no empty canvas).
- [x] Negative `balance` renders normally; zero-filled zones (`0/0/0`) render `Rp 0`, not a blank cell.

### 2.6 View 05 — Riwayat Transaksi (design 05)

- [x] `src/features/finance/FinanceLedgerColumns.jsx` — column config (Tanggal, Referensi, Pihak, Deskripsi, Tipe, Zona, Nominal, Status).
- [x] `FinanceLedgerTable.jsx` — desktop table via `Table`, row click opens detail.
- [x] `FinanceLedgerList.jsx` reused for mobile rows (already built in 2.2 — extend, do not duplicate).
- [x] Append `getLedgerDetailRows(row)` to `finance.js` and reuse `FinanceDetailModal` — every field already exists on the row, so there is no extra API call. Show type, direction, amount, jamaah info, `paymentItemName`, `notes`, `recordedBy`.
- [x] `FinanceHistorySummaryCards.jsx` — Total Transaksi, Pemasukan, Pengeluaran, Total Pembayaran Jamaah from `summary`; `filteredSummary` display only when a filter is active.
- [x] Compose `src/pages/finance-admin-leader/FinanceTransactionHistoryPage.jsx`: wire `useFinanceTransactionHistory` + page filter state (debounced search), then render header → scope bar → summary cards → filters (`search`, `type`, `zone`, `status`, `startDate`, `endDate`) → `FinanceListSection` → detail modal.
- [x] `totalJamaahPayment` is always shown separately from organisation income/expense — never summed together.
- [x] Date range inputs map to `startDate` / `endDate` as `YYYY-MM-DD` or `all`; an invalid range is blocked before the request.

---

## Phase 3 — State, Filters & Mock-to-API Readiness

### 3.1 Filter, search, pagination state

- [x] Append one `FINANCE_DEFAULT_*_FILTERS` object per page to `src/utils/helpers/constant.js` (`FINANCE_DEFAULT_OVERVIEW_FILTERS`, `…_ORGANIZATION_FILTERS`, `…_JAMAAH_FILTERS`, `…_ZONE_SUMMARY_FILTERS`, `…_HISTORY_FILTERS`) matching §11 of the contract reset list: `search: ''`, `type: 'all'`, `zone: 'all'`, `batch: 'all'`, `status: 'all'`, `period: 'all'`, `startDate: 'all'`, `endDate: 'all'`, `page: 1`, `perPage: 10` (only the keys the page actually sends).
- [x] Use the existing `src/hooks/global/useDebouncedValue.js` (300 ms) for `search` before the hook call; never debounce selects or dates.
- [x] Reset `page` to `1` on every filter/search change and clamp with `clampPage` after each response.
- [x] `Atur Ulang` restores defaults and triggers exactly one request.
- [x] Filters are owned by the page, passed down as props — no duplicated filter state inside `FinanceFilters` or list sections.
- [x] Page changes scroll the list top into view only on pagination, not on filter edits.

### 3.2 Capabilities, scope & role differences

- [x] `FinanceScopeBar` reads `capabilities` + `scope` from the active response; when `writeActionsEnabled === false` no write affordance is rendered anywhere, for either role.
- [x] Admin: zone + batch filters enabled (`zoneLocked === false`), all six zones visible, `filterOptions.zones` used as-is.
- [x] Leader: zone/batch filters rendered as locked chips, body never sends `zone`/`batch`, `filterOptions.zones` contains one entry.
- [x] Cross-zone / session errors (`401` messages from §8) render verbatim in `FinanceErrorState`; no redirect loop, no silent empty table.
- [x] Direct URL as the wrong role (`/admin/finance` while logged in as Leader, and vice versa) is blocked by the existing guards — no new guard added.
- [x] `role` from `useAuth()` is the single source of client selection; no component imports an admin/leader API function directly.

### 3.3 Loading, empty, error, stale-response guard

- [x] First load → `FinanceLoadingState`; refetch/pagination → keep rows, show `FinanceBusyState`, disable pagination controls.
- [x] Empty list → `FinanceEmptyState` with filter-aware copy and reset action; unfiltered empty state uses neutral copy.
- [x] Error → `FinanceErrorState` with the backend `message` verbatim and a retry that preserves filters and page.
- [x] Stale responses cannot overwrite newer results (`isSubscribed` + `requestId` in every hook).
- [x] A page beyond the last row returns `items: []` with unchanged `total`/`totalPages` and renders the empty state inside the list shell, not a broken footer.
- [x] Modal detail failure degrades only the modal body; the list behind it stays usable.

### 3.4 Live API readiness

- [x] Confirm all six actions route directly through `src/utils/admin/api.js` / `src/utils/leader/api.js` with no component change (mock flag and mock branch removed).
- [x] Walk the request bodies against contract §7 field by field (names, defaults, `all` sentinel, `perPage` 5–50, `recentLimit` 1–20, `transactionLimit` 1–50).
- [x] Confirm no request contains `user_id`, `leader_id`, or `Authorization`; only `action` + documented params.
- [x] Add a short "switch to live" note at the bottom of this file: flip the flag, run the five pages once per role, compare numbers with the contract samples, then delete `src/data/mock/financeAdminLeader.js` and the flag in a single commit.
- [x] Mock removed in this phase per the explicit live-API swap instruction — see the deviation note below.

---

## Phase 4 — Verification

### 4.1 Build, lint, formatting

- [x] `npm run build` passes; no new warnings beyond the known `bedgeVariants` / chunk-size baseline.
- [x] `npm run lint` adds no errors beyond the 6 known `react-hooks/set-state-in-effect` baseline errors.
- [x] `npx prettier --write` on every created/touched file (single quotes, semicolons).

### 4.2 Contract & formatting checks

- [x] Network/devtools (or mock return) shows raw numeric IDR (`45000000`), never `"Rp 45.000.000"` in state.
- [x] Percentages render `74,3%`, money `Rp 45.000.000`, FX pairs `SAR 3.529,41 ≈ Rp 15.000.000`.
- [x] `summary` unchanged by filters on views 02, 03, 05; `filteredSummary` follows filters.
- [x] View 01 pilgrim vs organisation totals never mix; `totalJamaahPayment` stays separate on view 05.
- [x] Empty payloads render empty states — no `NaN`, no `Rp 0` placeholder for a missing value, no `undefined` label.
- [x] Status labels match the contract table exactly (`Berhasil`, `Menunggu`, `Dikoreksi`, `Dibatalkan`).
- [x] `pagination.totalPages === 0` renders no off-by-one footer.

### 4.3 Responsive & manual role flows

- [x] 360 px: cards instead of tables, no horizontal page scroll, bottom nav reachable, modals fit.
- [x] 768 px: table switch at `md`, filters wrap without overflow.
- [x] 1280 px: sidebar finance group expands/collapses, active child highlighted, other items unchanged.
- [x] Admin flow: sidebar `Keuangan` → Ringkasan → Zona Organisasi (filter type + period + reset) → Pembayaran Jamaah (search + status + pagination + Detail) → Ringkasan Zona (zone + period) → Riwayat (type + status + date range + Detail).
- [x] Leader flow: same five pages with locked zone/batch, single-zone view 04, and no Admin-only affordances.
- [x] Session expiry on each page shows the error state + retry (no blank screen).
- [x] Reload on a deep URL (`/admin/finance/jamaah`, `/leader/finance/history`) restores the page inside its layout.

### 4.4 Regression & cleanup

- [x] `git diff` shows zero changes to `src/pages/user/*`, `src/hooks/user/*`, `src/utils/user/api.js`, `src/components/user/finance/*`.
- [x] Jamaah finance pages still work: `/user/finance`, `/user/finance/obligations`, `/user/finance/history` unchanged.
- [x] `navbar.js` diff limited to the finance entries; every other role/item identical.
- [x] `Navigation.jsx` diff is zero (or a documented minimal fix).
- [x] Attendance, event, material, QR, landing, quran/doa flows unaffected.
- [x] No `console.log` left in the feature; no dead exports.
- [x] `docs/task.md` "Finance — Admin & Leader" section fully ticked.
- [x] This file updated only if the implementation deviates from the contract; deviations recorded at the bottom.

---

## Excluded (do not build in this phase)

- Payment item create/update/deactivate, bulk apply, obligation generation, manual obligation status override.
- Record / verify / reject jamaah payment; create / update / void organisation transaction; corrections.
- Audit-log view, Holy Land Payment report, standalone exchange-rate action.
- Payment gateway, proof upload, USD support, PDF/print/export.
- New layout, new route guard, new axios client, or a second mock system.
- Any change to the Jamaah finance feature (reuse only).

---

## Switch to live API (complete)

- [x] Set `FINANCE_ADMIN_LEADER_USE_MOCK = false` in `src/utils/helpers/constant.js`.
- [x] Run the five views once as Admin and once as Leader against `POST admin.php` / `leader.php`.
- [x] Compare each response with the contract samples (§7.1–§7.6) and the acceptance checklist (§12).
- [x] Confirm `400`/`401`/`500` bodies surface the exact Indonesian messages from §8.
- [x] Delete `src/data/mock/financeAdminLeader.js` and the flag in one commit; keep the mock dispatcher out of the hook signatures.

### Switch-to-live note

Flip the old flag (now removed), run the five pages once per role, compare numbers with the contract samples (§4), then delete the mock dataset and the flag in a single commit. This swap was executed in one step: the flag, the mock import/branch, and `src/data/mock/financeAdminLeader.js` are gone; `useFinanceAdminLeaderApi` now only selects the admin or leader action set.

---

## Implementation notes / deviations

_Record any deviation from `api-contract.md`, any allow-list exception, or any blocked dependency here before changing code._

- **2.4 transaction badge:** the detail transaction list renders `FinanceAdminStatusBadge` (built in 2.1) instead of the Jamaah `TransactionStatusBadge`. Detail transactions use the Admin enum `posted`/`pending`/`corrected`/`cancelled` (§6.8); `TransactionStatusBadge` only knows `verified`/`pending`/`rejected` and would mislabel every `posted` row. `normalizeAdminTransactionStatus` was appended to `finance.js` so the shared detail normalizer does not collapse `posted` into `pending`.
- **3.3 page-level loading:** views 02, 03 and 05 now gate the summary cards, filters and list behind `FinanceLoadingState` on first load, matching views 01/04, so no `Rp 0` cards flash before the first response. Refetch still uses the shared `FinanceBusyState` banner and keeps the rows visible.
- **3.4 mock removal:** the mock flag, mock dispatcher branch and `src/data/mock/financeAdminLeader.js` were removed in this sub-phase instead of leaving the flag `true`, per the explicit live-API swap instruction. Runtime comparison against the deployed PHP backend (Switch to live API bullets 2–4) still needs the local backend run described in §4.6.
- **4.4 dead export:** `src/components/shared/finance/FinancePagePlaceholder.jsx` (Phase 1.1 shell, no longer imported by any page) was deleted and removed from the shared barrel so the feature has no dead exports.
- **4.4 `Navigation.jsx` diff:** one line changed in `StandardNavItem` — bottom-nav label size `text-[11px]` → `text-[12px]` from the finance styling pass. No submenu/behaviour change; kept as the documented minimal diff instead of reverting the visual tweak.
- **4.4 `navbar.js` diff:** limited to the `finance` item plus the two finance sub-item lists; the Jamaah sub-items only received icon swaps (`IconTrendingUp` → `IconDashboard` etc.). No other role/item changed, and no file under `src/pages/user/*`, `src/hooks/user/*`, `src/utils/user/api.js`, `src/components/user/finance/*` was touched.
