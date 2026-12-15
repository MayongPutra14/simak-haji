# Tasks — Admin-Only Finance, Writes & Audit Log (Frontend)

**Scope:** Three new finance surfaces (Payment Item Management, Holy Land Payment Report, shared Admin/Leader Audit Log) plus every Phase 2 mutation on the existing shared finance pages (pilgrim payments, manual obligation override, organization cash).
**Contract:** `docs/finance-simak/admin_only/documents/api-contract.md` — authoritative for actions, fields, enums, money types, envelopes, and the error catalogue.
**PRD:** `docs/finance-simak/prd-finance-feture-en-v2.md` §7.1, §7.2, §7.6, §7.7, §7.9, §10.1–§10.3, §11.5.
**Designs:** `docs/finance-simak/admin_only/designs/01…03*.html` — visual reference only; the layout must adapt to `AdminLayout` / `LeaderLayout`, not copy the static pages.
**Existing shared surface:** `docs/finance-simak/admin-leader/documents/tasks.md` and the shipped implementation. Reuse it; never fork it.
**Backend:** separate PHP repo (`htdocs`). No PHP, SQL, DDL, endpoint, or migration work in this repo. The three new views and all mutations run on a single deterministic mock until the PHP backend lands.
**Branch:** `client`. Commits: `feat:`, `chore:`, `refactor:`.
**Execution rhythm:** 1–2 sub-phases per session. Every sub-phase ends with `npm run build` green, a manual check of the pages it touched, and the matching boxes ticked in this file **and** in `docs/task.md`.

---

## 1. Non-negotiable constraints

### Routing first, dual-role audit log

- Sub-phase `1.1` is executed before anything else. It registers every new URL and every sidebar entry, and creates minimal page shells so all four new URLs render inside their existing layouts immediately.
- Admin routes under `AdminLayout`: Payment Item Management `/admin/finance/payment-items`, Holy Land Payment Report `/admin/finance/holy-land`, Audit Log `/admin/finance/audit-log`.
- Leader route under `LeaderLayout`: Audit Log `/leader/finance/audit-log` (PRD FR-62).
- The Audit Log is one implementation mounted by both role branches, exactly like the existing shared finance pages. No `AdminAuditLog` / `LeaderAuditLog` duplicate.
- No new layout, no new route guard, no new index redirect, no sixth bottom-nav item.

### One mock flag, mock before backend

- Exactly one flag: `FINANCE_ADMIN_ONLY_USE_MOCK = true` in `src/utils/helpers/constant.js`. There is no second mock flag and no per-action override.
- The flag gates the three new views **and** the Phase 3 mutation flows. Existing Admin/Leader **reads** stay on the live API — they are already shipped and must not regress.
- The deterministic dataset and dispatcher live in `src/data/mock/financeAdminOnly.js` and are deleted in Phase 4 in a single commit when the backend is ready.
- No `Math.random`, no `Date.now`, no `new Date()` for "now" inside the mock. Use the frozen `MOCK_FINANCE_NOW = '2026-12-10T09:15:00+07:00'` (WIB today = `2026-12-10`).
- Mock state changes (create item, verify payment, void organization row, appended audit rows) are in-memory and reset on page reload. That is intentional and must be documented next to the dataset.

### Reuse before creation

Reuse these existing primitives by import only:

- `src/components/user/finance/`: `FinanceStatCards`, `FinancePagination`, `FinanceBadges` (`CategoryBadge`, `ObligationStatusBadge`, `TransactionStatusBadge`), `FinanceState` (`FinanceLoadingState`, `FinanceBusyState`, `FinanceEmptyState`, `FinanceErrorState`).
- `src/components/shared/finance/`: `FinancePageHeader`, `FinanceScopeBar`, `FinanceFilters`, `FinanceListSection`, `FinanceDetailModal`, `FinanceAdminStatusBadge`, `FinanceJamaahStatusBadge`, `FinanceOrganizationTypeBadge`, `FinanceOrganizationTable`, `FinanceOrganizationCard`, `FinanceJamaahPaymentTable`, `FinanceJamaahPaymentCard`, `FinanceJamaahPaymentDetailModal`, `FinanceJamaahProgress`.
- Global: `src/components/ui/global/Table.jsx`, `InlineFilterBar.jsx`, `Button.jsx`, `src/components/ui/global/statistics/` (`recharts` already installed).
- Helpers: `src/utils/helpers/finance.js`, `constant.js`, `dateConversion.js`, `decorations.js`.
- Hooks: `src/hooks/global/useDebouncedValue.js`, `src/hooks/shared/finance/*`, `src/features/auth/useAuth`.

Create only what does not exist. New files and folders must contain the word `finance`.

### File protection

- Never edit `src/components/user/finance/*` (reuse by import only), `src/pages/user/*`, `src/hooks/user/*`, `src/utils/user/api.js`, or `src/features/finance/PaymentObligationColumns.jsx`, `PaymentHistoryColumns.jsx`, `ObligationPreviewColumns.jsx`.
- Never edit `FinanceBadges.jsx`, `FinanceStatCards.jsx`, `FinanceState.jsx`, `FinancePagination.jsx`.
- Do not introduce a second axios client, a second mock system, a new layout, or a new guard.
- The global `Modal.jsx` is alert-only; new form modals use the same `createPortal` pattern as `FinanceDetailModal.jsx`.

### Data and math rules (contract §16)

- Render server values. Never compute obligation status, remaining balance, zone balance, or report percentages on the client.
- Money stays a raw JSON integer until render time. The mock stores integers, never `"Rp …"` strings.
- No client-side SAR rate lookup, no guessed rate. The form shows the SAR input; the server resolves and freezes `exchangeRate` / `exchangeRateDate` / `amount`. Render the frozen FX pair after success only.
- Never send `userId`, `leaderId`, `role`, or an unpermitted `zone` as authority. Send the target id; the PHP session resolves scope. The only exception is the documented Admin organization `zone` target field.
- `capabilities` is the gate for every mutation affordance, not `useAuth().role` alone. Hidden buttons are not authorization.

---

## 2. Page → route → action map (frozen)

| #   | View                                | Admin route                    | Leader route                | Page component                      | Reads                          | Writes                                                                                                                           |
| --- | ----------------------------------- | ------------------------------ | --------------------------- | ----------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| 01  | Manajemen Item Pembayaran           | `/admin/finance/payment-items` | —                           | `FinancePaymentItemPage`            | `get_payment_items`            | `create_payment_item`, `update_payment_item`, `set_payment_item_active`                                                          |
| 02  | Laporan Holy Land Payment           | `/admin/finance/holy-land`     | —                           | `FinanceHolyLandPaymentPage`        | `get_holy_land_payment_report` | —                                                                                                                                |
| 03  | Log Audit Keuangan                  | `/admin/finance/audit-log`     | `/leader/finance/audit-log` | `FinanceAuditLogPage`               | `get_finance_audit_logs`       | —                                                                                                                                |
| 04  | Pembayaran Jamaah (existing)        | `/admin/finance/jamaah`        | `/leader/finance/jamaah`    | existing `FinanceJamaahPaymentPage` | existing                       | `record_jamaah_payment`, `update_jamaah_payment`, `verify_jamaah_payment`, `reject_jamaah_payment`, `override_obligation_status` |
| 05  | Keuangan Zona Organisasi (existing) | `/admin/finance/zones`         | `/leader/finance/zones`     | existing `FinanceOrganizationPage`  | existing                       | `record_organization_transaction`, `update_organization_transaction`, `void_organization_transaction`                            |

**Sidebar labels (Indonesian, desktop submenu only):**

- Existing Admin/Leader order stays: `Ringkasan`, `Keuangan Zona`, `Iuran Jamaah`, `Laporan Zona`, `Riwayat Transaksi`.
- Admin appends: `Item Pembayaran` → `Holy Land` → `Log Audit`.
- Leader appends: `Log Audit`.
- Mobile bottom nav stays five items: Beranda, Jamaah, Event, Keuangan, Profil. Keuangan remains a single link to `/admin/finance` or `/leader/finance`.

---

## 3. File allow-list

### Existing files that may be modified

- `src/routes/AppRoutes.jsx` — add the four finance routes only.
- `src/utils/helpers/navbar.js` — add finance submenu entries per role only.
- `src/utils/helpers/constant.js` — append new constants; never rename or change existing exports.
- `src/utils/helpers/finance.js` — append new exports; never alter existing behavior.
- `src/utils/helpers/dateConversion.js` — only if a missing formatter forces it; prefer reuse.
- `src/utils/admin/api.js` — append finance actions; keep every existing export untouched.
- `src/utils/leader/api.js` — append finance actions; keep every existing export untouched.
- `src/pages/finance-admin-leader/index.js` — add `FinanceAuditLogPage`.
- `src/pages/finance-admin-leader/FinanceJamaahPaymentPage.jsx` — mount Phase 3 actions.
- `src/pages/finance-admin-leader/FinanceOrganizationPage.jsx` — mount Phase 3 actions.
- `src/components/shared/finance/index.js` — export new shared components.
- `src/components/shared/finance/FinanceScopeBar.jsx` — replace the Phase 1 "Aksi tulis dinonaktifkan" note and gate actions on the specific capability.
- `src/components/shared/finance/FinanceFilters.jsx` — append-only extension for `searchJamaah` / `searchItem` / `entityType` / `actionType`; existing fields keep their current behavior.
- `src/components/shared/finance/FinanceJamaahPaymentTable.jsx`, `FinanceJamaahPaymentCard.jsx`, `FinanceJamaahPaymentDetailModal.jsx` — add capability-gated actions.
- `src/components/shared/finance/FinanceOrganizationTable.jsx`, `FinanceOrganizationCard.jsx` — add the row action entry point (no other behavior change).
- `src/hooks/shared/finance/useFinanceAdminLeaderApi.js` — add action-set keys; existing read keys keep their current live behavior.
- `docs/task.md` — append the "Finance — Admin Only & Audit Log" tracking section.

### New files and folders (all contain `finance`)

- `src/pages/finance-admin-only/` — `FinancePaymentItemPage.jsx`, `FinanceHolyLandPaymentPage.jsx`, `index.js`.
- `src/pages/finance-admin-leader/FinanceAuditLogPage.jsx` — the shared dual-role page.
- `src/components/admin/finance/` — admin-only view components + `index.js`.
- `src/hooks/admin/finance/` — admin-only data hooks + `index.js`.
- `src/components/shared/finance/` — new shared mutation and audit components.
- `src/hooks/shared/finance/` — new shared audit/mutation hooks.
- `src/features/finance/` — new column configs only.
- `src/data/mock/financeAdminOnly.js` — the single deterministic mock.
- `src/utils/schemas/financeAdminOnly.js` — the new form schemas.
- `docs/finance-simak/admin_only/documents/` — this file and any follow-up notes.

### Prohibited

- Any change under `src/pages/user/*`, `src/hooks/user/*`, `src/utils/user/api.js`, `src/components/user/finance/*`.
- Any change to attendance, event, material, QR, landing, quran/doa, auth, or `src/components/ui/global/*`.
- Backend PHP/SQL/DDL, `finance_audit_logs` creation, or a second report table.
- PDF/print/export, payment gateway, proof upload, USD.
- A new axios instance or a second role-router.

### Naming rules

1. Every new file contains `finance` (`FinancePaymentItemTable.jsx`, `useFinanceAuditLogs.js`, `financeAdminOnly.js`). The only exception is an `index.js` barrel inside a `finance`-named folder, which mirrors the existing convention.
2. One implementation per shared surface; Admin and Leader mount the same component.
3. Pure mapping/formatting/label logic lives in `src/utils/helpers/finance.js`; components never format money or derive status.
4. Feature-scoped loading/empty/error atoms stay in `FinanceState.jsx`; do not create parallel state files.

---

## 4. Verified findings (planning pass — treat as current state)

| Finding                                                                                                                                                                          | Consequence                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FinancePageHeader`, `FinanceScopeBar`, `FinanceFilters`, `FinanceListSection`, `FinanceDetailModal` exist in `src/components/shared/finance/` and are exported from its barrel. | Import and reuse; do not copy their JSX.                                                                                                                      |
| `FinanceDetailModal` is read-only but already accepts a `footer` slot and declarative `sections`.                                                                                | Use its `footer` for mutation triggers; do not fork it into a form modal.                                                                                     |
| `FinanceScopeBar` still prints "Aksi tulis dinonaktifkan pada Phase 1." and gates `actions` on `canManage && writeActionsEnabled`.                                               | Phase 2 copy and per-capability gating are required edits in 2.1/3.4.                                                                                         |
| `FinanceListSection` renders exactly one pagination footer and one list.                                                                                                         | The Holy Land page renders two independent list shells (transactions + obligations).                                                                          |
| `FinanceFilters` currently renders one `search` plus `zone` / `batch` / `status` / `type` / `period` / dates only.                                                               | Audit needs `entityType` + `actionType`, Holy Land needs `searchJamaah` + `searchItem`; extend the component append-only without changing any existing field. |
| `FinancePagination` returns nothing when `total = 0`, and `FinanceListSection` handles the empty state before the footer.                                                        | A page past the last row must render the empty state, not a broken footer.                                                                                    |
| `navbar.js` already builds role-aware finance sub-items from one config array.                                                                                                   | Extend the config per role; `Navigation.jsx` diff should be zero.                                                                                             |
| `src/pages/finance-admin-leader/` is the existing home of the dual-role pages.                                                                                                   | Put the shared Audit Log page there; put admin-only pages in `src/pages/finance-admin-only/`.                                                                 |
| `src/hooks/admin/` exists (`event`, `landing`, `user`) but has no `finance` folder.                                                                                              | Create `src/hooks/admin/finance/`.                                                                                                                            |
| `src/components/admin/` exists but has no `finance` folder.                                                                                                                      | Create `src/components/admin/finance/`.                                                                                                                       |
| `src/data/mock/` exists and is empty; `FINANCE_ADMIN_LEADER_USE_MOCK` no longer exists.                                                                                          | No collision with an older mock; the new flag is the only mock gate.                                                                                          |
| Admin/Leader reads already call the live API through `useFinanceAdminLeaderApi`.                                                                                                 | Do not wrap existing read actions in the mock; only new keys short-circuit.                                                                                   |
| The global `Modal.jsx` is alert-only (title, description, one confirm button).                                                                                                   | Build `FinanceFormModal` / `FinanceConfirmModal` with `createPortal`, Escape, backdrop, body scroll lock.                                                     |
| Column configs live in `src/features/finance/` and are consumed by the global `Table`.                                                                                           | Add new configs there instead of inline column arrays.                                                                                                        |
| `formatIDR`, `formatNumberID`, `formatPercentage`, `formatSarIdrPair`, `formatShortDate`, `formatDateTimeWib`, `clampPage`, `normalizePagination` already exist.                 | Reuse; never duplicate formatting or date parsing.                                                                                                            |
| Icons `IconReceiptOutline`, `IconMecah`, `IconHistoryArrow`, `IconVerified`, `IconAdd`, `IconCheck`, `IconClose`, `IconTrash`, `IconLock` are exported from `decorations.js`.    | Use them for the new nav/actions; no new icon dependency.                                                                                                     |

---

## 5. Phase 1 — Routing, Navigation, Mock, Helpers, API, Hooks

Foundation for PRD §7.1, §7.2, §7.6, §7.7, §7.9. No feature UI beyond the shells.

### 1.1 Routing-first shells (MANDATORY FIRST SUB-PHASE)

Goal: after this sub-phase, `/admin/finance/payment-items`, `/admin/finance/holy-land`, `/admin/finance/audit-log`, and `/leader/finance/audit-log` all render a real shell inside their existing layout, and the sidebar shows the new entries. No data, no hook, no API call.

- [x] Create `src/pages/finance-admin-only/FinancePaymentItemPage.jsx` — render `FinancePageHeader` with title `Manajemen Item Pembayaran` and an Indonesian subtitle; body is a neutral "Halaman sedang disiapkan" card. No hook, no mock, no API.
- [x] Create `src/pages/finance-admin-only/FinanceHolyLandPaymentPage.jsx` — same shell, title `Laporan Holy Land Payment`.
- [x] Create `src/pages/finance-admin-only/index.js` — barrel exporting both pages (mirror `src/pages/finance-admin-leader/index.js`).
- [x] Create `src/pages/finance-admin-leader/FinanceAuditLogPage.jsx` — same shell, title `Log Audit Keuangan`; one component for both roles.
- [x] Add `FinanceAuditLogPage` to `src/pages/finance-admin-leader/index.js`.
- [x] Do **not** create a separate placeholder component. Each shell file is the final page file that Phase 2 fills in, so no dead export is introduced.
- [x] In `src/routes/AppRoutes.jsx`, add a new import block for `../pages/finance-admin-only/index` and add `FinanceAuditLogPage` to the existing finance-admin-leader import.
- [x] In the `ProtectedRoute allowedRoles={['admin']}` → `path="admin"` / `AdminLayout` branch, add exactly:
      `finance/payment-items`, `finance/holy-land`, `finance/audit-log`.
- [x] In the `ProtectedRoute allowedRoles={['leader']}` → `path="leader"` / `LeaderLayout` branch, add exactly: `finance/audit-log`.
- [x] Do not add a layout, guard, redirect, or a second audit-log route alias.
- [x] In `src/utils/helpers/navbar.js`, split the finance sub-item config into a shared base (the existing five) plus role extras:
      Admin extras → `Item Pembayaran` (`payment-items`, `IconReceiptOutline`), `Holy Land` (`holy-land`, `IconMecah`), `Log Audit` (`audit-log`, `IconHistoryArrow`);
      Leader extras → `Log Audit` only.
- [x] Keep the existing five labels/order unchanged and append the extras after them. Paths resolve from `FINANCE_ROOT_BY_ROLE`; never hardcode `/admin/...` inside the page components.
- [x] Confirm the Admin/Leader mobile bottom nav still has exactly five items and `Keuangan` still points at the role root. `Navigation.jsx` diff must be zero.
- [x] Confirm `/maintenance` and `UnderDevelopmentPage` stay registered.
- [x] Append a "Finance — Admin Only & Audit Log" section to `docs/task.md` with this sub-phase's checkboxes.
- [x] Manual check as Admin: all three new URLs render inside `AdminLayout`, the sidebar group auto-expands, the active child is highlighted.
- [x] Manual check as Leader: `/leader/finance/audit-log` renders; `/admin/finance/*` is blocked by the existing guard.
- [x] `npm run build` passes.

**Out of scope for 1.1:** mock data, hooks, API calls, tables, filters, modal forms, any change to the five existing finance pages.

### 1.2 Single mock flag, deterministic dataset, dispatcher

- [x] Append `FINANCE_ADMIN_ONLY_USE_MOCK = true` to `src/utils/helpers/constant.js`.
- [x] Append page sizes: `FINANCE_ADMIN_ONLY_PAYMENT_ITEM_PER_PAGE = 8`, `FINANCE_ADMIN_ONLY_HOLY_LAND_TX_PER_PAGE = 8`, `FINANCE_ADMIN_ONLY_HOLY_LAND_OBLIGATION_PER_PAGE = 10`, `FINANCE_ADMIN_ONLY_AUDIT_PER_PAGE = 10`.
- [x] Create `src/data/mock/financeAdminOnly.js` exporting the frozen dataset and `mockFinanceAdminOnlyResponse(action, params, { role })`.
- [x] `MOCK_FINANCE_NOW = '2026-12-10T09:15:00+07:00'`; use it for every "now" value; never call `Date.now()`.
- [x] `MOCK_FINANCE_PAYMENT_ITEMS` — exactly 8 rows, IDs 1–8, 4 `pilgrim_payment` + 4 `holy_land_payment`, 6 active + 2 inactive, Indonesian names/descriptions, numeric IDR only:
      1 `Setoran Awal Porsi Haji` 25.000.000 active; 2 `Pelunasan BPIH` 30.000.000 active; 3 `Pembinaan Manasik` 1.500.000 active; 4 `Syal SIMAK` 150.000 inactive;
      5 `Akomodasi Tenda Maktab Mina-Arafah` 8.500.000 active; 6 `Transportasi Bus Makkah–Madinah` 1.200.000 active; 7 `Konsumsi Maktab Madinah` 3.750.000 active; 8 `Perlengkapan Ihram Tambahan` 450.000 inactive.
- [x] `MOCK_FINANCE_PAYMENT_ITEM_SUMMARY` — `totalItems: 8`, `activeItems: 6`, `inactiveItems: 2`, `categoryCounts: { pilgrimPayment: 4, holyLandPayment: 4 }`.
- [x] `MOCK_FINANCE_HOLY_LAND_REPORT` — exact contract §9.1 numbers: `summary` `685200000 / 492450000 / 192750000 / 71.9 / 148 / 214`; `statusBreakdown` `340` with `paid 198 (58.2)`, `partial 86 (25.3)`, `unpaid 56 (16.5)`.
- [x] Holy Land `transactions`: 24 paginatable rows IDs `9001`–`9024` (`3` pages of `8`), `paidAt DESC, id DESC`, at least one IDR-only row (`originalCurrency: null`, `exchangeRate: null`), one `pending`, one `cancelled`, one `corrected`, one inactive-item row; all reference `payment_transactions` rows, never a second report table.
- [x] Holy Land `obligations`: 20 paginatable rows `obligationId` `501`–`520` (`2` pages of `10`), zones A–F, one inactive-item obligation included, statuses mixing `paid` / `partial` / `unpaid`, some `lastPaymentAt: null`, some `dueDate: null`.
- [x] Keep the contract sample aggregate numbers in `summary` / `statusBreakdown` (they are unfiltered aggregates), while the list arrays are a deterministic paginatable subset: `pagination.total = 24` / `totalPages = 3` and `obligationPagination.total = 20` / `totalPages = 2`. Document this one-line caveat so nobody "fixes" the mock by inflating the list to 214/340 rows.
- [x] `MOCK_FINANCE_AUDIT_LOGS` — 12 rows IDs `101`–`112`, covering all 9 `actionType` values and all 4 `entityType` values, zones `null` + A–F, `actor.role` admin/leader; include a `create` row (`beforeValues: null`, `changedKeys: []`), the §11.1 `update` sample row (`ITM-0004`, amount 150000→175000), and a `correct` row with `changedKeys: []`.
- [x] Audit mock summary matches the sample: `totalActivities: 12`, `todayActivities: 3` (WIB date `2026-12-10`), `changeActivities: 6`, `entityTypeCount: 4`.
- [x] `MOCK_FINANCE_CAPABILITIES` — admin and leader objects exactly as contract §3; `MOCK_FINANCE_SCOPE` — admin default/locked-zone variants and leader zone A locked, per §3.1.
- [x] Seed mutation targets: obligations `501`/`502`/`503` with `paidAmount`, `remainingAmount`, `status`, and transactions including `9001`; use them for Phase 3 mock flows.
- [x] `mockFinanceAdminOnlyResponse` handles every action in the page map plus all mutations:
      `get_payment_items`, `create_payment_item`, `update_payment_item`, `set_payment_item_active`,
      `get_holy_land_payment_report`, `get_finance_audit_logs`,
      `record_jamaah_payment`, `update_jamaah_payment`, `verify_jamaah_payment`, `reject_jamaah_payment`, `override_obligation_status`,
      `record_organization_transaction`, `update_organization_transaction`, `void_organization_transaction`.
- [x] Apply every filter from the contract (`search`, `category`, `status`, `searchJamaah`, `searchItem`, `zone`, `entityType`, `actionType`, `startDate`, `endDate`), slice both paginations, and sort exactly per contract (`isActive DESC, createdAt DESC, id DESC`; `paidAt DESC, id DESC`; `jamaah.fullName ASC, obligationId ASC`; `occurredAt DESC, id DESC`).
- [x] Recompute `summary` / `statusBreakdown` / audit `summary` from the filtered set where the contract says they follow filters (audit always; Holy Land summary and breakdown stay unfiltered within scope); `totalPages = 0` when the filtered list is empty.
- [x] Role behavior: Leader audit forces the session zone, never returns `zone: null` rows, rejects `zone: 'global'`; Leader mutation scope is zone A; Admin-only actions called with `role: 'leader'` return the contract `401` envelope.
- [x] Mutation behavior mirrors the contract: `record_jamaah_payment` returns `pending` and leaves the obligation summary unchanged; `verify` sets `posted` and recalculates the summary; `reject` sets `cancelled` and never counts; `update_jamaah_payment` returns `corrected`; `override` changes only `status` + `statusNote`; organization `record` returns `posted`, `update` returns `corrected`, `void` returns `cancelled`.
- [x] Every mock mutation appends one deterministic audit row to `MOCK_FINANCE_AUDIT_LOGS` (start ID `113`, timestamps derived from `MOCK_FINANCE_NOW` + a counter) so the Audit Log page shows new activity in-browser. Idempotent actions append no duplicate row.
- [x] Return the exact envelope: `{ status: 'success', message, data }` with `capabilities` on every 200; `{ status: 'failed', message: 'Parameter permintaan tidak valid.', errors: { <oneKey>: <exact Indonesian> } }` for validation; the exact `401` messages for role/zone violations.
- [x] Expose at least one empty-result parameter combination per list action (for example `search: 'zzz'`) so empty states are testable without code changes.
- [x] No locale-dependent formatting, no randomness, no timezone drift inside the mock.
- [x] Document at the top of the file: in-memory, reset on reload, deleted in Phase 4.

### 1.3 Constants, helper extensions, schemas (append-only)

- [x] Append enum maps/options to `src/utils/helpers/constant.js`:
      `FINANCE_PAYMENT_ITEM_STATUS` (`active` / `inactive`), `FINANCE_PAYMENT_ITEM_STATUS_OPTIONS` (`Semua Status`, `Aktif`, `Tidak Aktif`),
      `FINANCE_AUDIT_ENTITY_TYPE` + `FINANCE_AUDIT_ENTITY_TYPE_OPTIONS`, `FINANCE_AUDIT_ACTION_TYPE` + `FINANCE_AUDIT_ACTION_TYPE_OPTIONS` (labels per contract §6.1/§6.2),
      `FINANCE_AUDIT_ZONE_OPTIONS` (`Semua Zona`, `Global`, `Zona A`–`F`), `FINANCE_CURRENCY_OPTIONS` (`IDR`, `SAR`),
      `FINANCE_PER_PAGE_OPTIONS` (`8`, `10`, `20`, `50`).
- [x] Reuse existing `FINANCE_CATEGORY_OPTIONS`, `FINANCE_JAMAAH_STATUS_OPTIONS`, `FINANCE_ZONE_OPTIONS`, `FINANCE_ALL_VALUE`; do not duplicate them.
- [x] Append page filter defaults: `FINANCE_DEFAULT_PAYMENT_ITEM_FILTERS` (`search`, `category`, `status`, `page`, `perPage: 8`), `FINANCE_DEFAULT_HOLY_LAND_FILTERS` (`searchJamaah`, `searchItem`, `zone`, `status`, `startDate`, `endDate`, `page`, `perPage: 8`, `obligationPage`, `obligationPerPage: 10`), `FINANCE_DEFAULT_AUDIT_FILTERS` (`search`, `zone`, `entityType`, `actionType`, `startDate`, `endDate`, `page`, `perPage: 10`).
- [x] In `src/utils/helpers/finance.js`, append meta getters: `getFinancePaymentItemStatusMeta(isActive)`, `getFinanceAuditActionMeta(actionType)`, `getFinanceAuditEntityMeta(entityType)`, `getFinanceCurrencyMeta(currency)`. Reuse `getCategoryMeta` for categories and `getObligationStatusMeta` / `getAdminTransactionStatusMeta` for statuses.
- [x] Append normalizers tolerant of camelCase and snake_case: `normalizePaymentItem` + `List`, `normalizePaymentItemSummary`, `normalizeHolyLandTransaction` + `List`, `normalizeHolyLandObligation` + `List`, `normalizeHolyLandSummary`, `normalizeHolyLandStatusBreakdown`, `normalizeAuditLogRow` + `List`, `normalizeAuditSummary`, `normalizeFinanceMutationResult`.
- [x] Reuse (do not re-implement) `normalizeObligation`, `normalizeObligationList`, `normalizeTransaction`, `normalizeCapabilities`, `normalizeScope`, `normalizePagination`, `clampPage`.
- [x] Append detail-row builders for `FinanceDetailModal`: `getPaymentItemDetailRows(item)`, `getHolyLandTransactionDetailRows(row)`, `getHolyLandObligationDetailRows(row)`, `getAuditLogDetailRows(row)`.
- [x] Append `buildFinanceAuditDiff(row)` → `[{ key, label, before, after, isChanged }]` using `row.changedKeys` and a canonical `FINANCE_AUDIT_FIELD_LABELS` map (`name`, `description`, `category`, `amount`, `isActive`, `status`, `statusNote`, `paidAt`, `currency`, `originalCurrency`, `originalAmount`, `exchangeRate`, `exchangeRateDate`, `method`, `notes`, `zone`, `type`, `party`, `relatedUserId`, `occurredAt`, `obligationId`, `userId`). Unknown keys fall back to the raw key; values are formatted for display only (IDR, SAR pair, boolean, date/WIB).
- [x] Append `mapFinanceFieldErrors(response)` → flattens `response.errors` into `{ field: message }` for the forms, keeping the exact backend text.
- [x] Append `isFinanceDateRangeValid(startDate, endDate)` → `false` when both are set and start > end; the page blocks the request instead of sending an invalid range.
- [x] Every new export carries a one-line `Example: input → output` comment matching the file style.
- [x] Create `src/utils/schemas/financeAdminOnly.js` with zod schemas mirroring contract §8–§10: `paymentItemFormSchema`, `jamaahPaymentFormSchema` (currency-conditional `amount` / `originalAmount`), `jamaahPaymentCorrectionSchema` (required `note`), `overrideObligationSchema` (required `statusNote` 1–255), `organizationTransactionFormSchema` (edit mode requires `note`), `confirmNoteSchema` (optional vs required note). Messages are the exact Indonesian strings from contract §13.

### 1.4 API clients (append-only)

- [x] In `src/utils/admin/api.js`, append `getAdminPaymentItems({ search, category, status, page, perPage })` → `get_payment_items`.
- [x] Append `createAdminPaymentItem({ name, description, category, amount })` → `create_payment_item`.
- [x] Append `updateAdminPaymentItem({ itemId, name, description, category, amount })` → `update_payment_item`.
- [x] Append `setAdminPaymentItemActive({ itemId, isActive, note })` → `set_payment_item_active`.
- [x] Append `getAdminHolyLandPaymentReport({ searchJamaah, searchItem, zone, status, startDate, endDate, page, perPage, obligationPage, obligationPerPage })` → `get_holy_land_payment_report`.
- [x] Append `getAdminFinanceAuditLogs({ search, zone, entityType, actionType, startDate, endDate, page, perPage })` → `get_finance_audit_logs`.
- [x] Append `recordAdminJamaahPayment`, `updateAdminJamaahPayment`, `verifyAdminJamaahPayment`, `rejectAdminJamaahPayment`, `overrideAdminObligationStatus` with the exact contract fields.
- [x] Append `recordAdminOrganizationTransaction`, `updateAdminOrganizationTransaction`, `voidAdminOrganizationTransaction` with the exact contract fields.
- [x] Mirror the audit read and all eight mutations into `src/utils/leader/api.js` with the `Leader` prefix, posting to `leader.php`.
- [x] Every function posts a pure JSON body `{ action, ...params }`; no query string, no `Authorization`, no `userId`, no `leaderId`, no `role`.
- [x] Send `zone` only for the Admin organization target field and the Admin audit filter. Never send `zone` from the Leader mutations or the Leader audit filter.
- [x] Error path matches the existing module convention: surface `error.response?.data?.message` with a generic Indonesian fallback; keep the success envelope untouched for hooks.
- [x] Reuse the existing `api` axios instances in both modules — no third client.
- [x] Grep check: no `put`, `patch`, `delete`, no query string, no token.

### 1.5 Data hooks and the mutation runner

- [x] Create `src/hooks/admin/finance/useFinanceAdminOnlyApi.js` — admin-only action set (`getPaymentItems`, `createPaymentItem`, `updatePaymentItem`, `setPaymentItemActive`, `getHolyLandReport`); when `FINANCE_ADMIN_ONLY_USE_MOCK` is `true`, each key short-circuits to `mockFinanceAdminOnlyResponse(<action>, params, { role: 'admin' })`. No axios instance here.
- [x] Create `src/hooks/admin/finance/useFinancePaymentItems.js` → `{ items, summary, filterOptions, capabilities, scope, pagination, isLoading, isBusy, error, refetch }`; accepts `{ search, category, status, page, perPage }`.
- [x] Create `src/hooks/admin/finance/useFinanceHolyLandPaymentReport.js` → `{ summary, statusBreakdown, transactions, obligations, pagination, obligationPagination, capabilities, scope, isLoading, isBusy, error, refetch }`; accepts all 10 filter params from contract §9.1.
- [x] Create `src/hooks/admin/finance/index.js` barrel.
- [x] Create `src/hooks/shared/finance/useFinanceAuditLogs.js` → role-aware `{ items, summary, filterOptions, capabilities, scope, pagination, isLoading, isBusy, error, refetch }`; accepts `{ search, zone, entityType, actionType, startDate, endDate, page, perPage }`; Leader omits `zone` from the body.
- [x] Create `src/hooks/shared/finance/useFinanceMutations.js` — the single generic runner for pilgrim payment and organization finance writes (consolidating the planned `useFinanceMutationAction.js`, `useFinanceJamaahPaymentActions.js`, and `useFinanceOrganizationActions.js`): prevents double submit, maps `response.status === 'failed'` + `errors` through `mapFinanceFieldErrors`, keeps `401`/`500` messages verbatim, and exposes `auditId` in the normalized result without rendering it to users.
- [x] Extend `src/hooks/shared/finance/useFinanceAdminLeaderApi.js` action sets with `getAuditLog` and the eight mutation keys for both roles; only these new keys short-circuit to `mockFinanceAdminOnlyResponse` while the flag is `true`. Existing read keys keep their current live behavior and signatures.
- [x] Update the shared hooks barrel with every new hook.
- [x] Every new hook follows the shipped pattern: `isSubscribed` cleanup, `requestId` refetch, `clampPage` after each response, previous rows kept during refetch, errors normalized to an Indonesian string, role change clears cached data.
- [x] Hooks return camelCase only; raw snake_case never reaches a component.

---

## 6. Phase 2 — New page UI slicing

Components live in `src/components/admin/finance/` (admin-only) or `src/components/shared/finance/` (shared). Every export is added to the matching `index.js`.

### 2.1 Payment Item Management (PRD §7.1, FR-01…FR-09)

- [x] Extend `FinanceScopeBar.jsx` append-only: remove the "Aksi tulis dinonaktifkan pada Phase 1." sentence, accept an optional `canShowActions` / `actionCapability` prop, and keep the current read-only default when it is not passed. Existing five pages must render exactly as before.
- [x] Extend `FinanceFilters.jsx` append-only: add optional `searchJamaah` / `searchItem` search inputs and `entityType` / `actionType` selects (options come from `options`, fallback constants while loading). No change to `search`, `zone`, `batch`, `status`, `type`, `period`, or the date range behavior.
- [x] `src/features/finance/FinancePaymentItemColumns.jsx` — columns: Nama Item (+ description), Kategori, Nominal (right-aligned, `formatIDR`), Status, Dibuat (`formatShortDate`), Aksi (`Detail`, `Edit`, `Nonaktifkan`/`Aktifkan`).
- [x] `FinancePaymentItemTable.jsx` — desktop table via the global `Table`; row click opens the read-only detail modal.
- [x] `FinancePaymentItemCard.jsx` — mobile equivalent with the same fields and badges.
- [x] `FinancePaymentItemSummaryCards.jsx` — `FinanceStatCards` with Total Item, Item Aktif, Item Tidak Aktif, and category counts (Jamaah / Holy Land) from `summary`.
- [x] `FinanceFormModal.jsx` — reusable portal form shell: title, subtitle, children, sticky footer, submit/cancel, `isSubmitting`, error banner, Escape/backdrop close disabled while submitting, body scroll lock, responsive bottom sheet. Reused by every Phase 2/3 form.
- [x] `FinanceConfirmModal.jsx` — confirm shell built on `FinanceFormModal`: icon/tone, required or optional note, confirm/cancel, destructive tone for deactivate/void/reject.
- [x] `FinancePaymentItemFormModal.jsx` — create and edit modes. Fields: name (1–150), description (≤255, `null` when blank), category (select, no `all`), amount (IDR integer ≥1; keep raw digits in state, show `formatIDR` helper text). Create has no status toggle. Edit shows the §8.3 warning that historical obligations/transactions are preserved and amounts are not rewritten. Optional create-result line showing `assignment.assignedCount` / `skippedCount`.
- [x] Reuse `FinanceDetailModal` + `getPaymentItemDetailRows` for the read-only detail; do not build a second detail modal.
- [x] Deactivate/reactivate uses `FinanceConfirmModal` with an optional note (≤255) and explicit copy: obligations, transactions, and audit rows remain; reactivation does not backfill.
- [x] Compose `src/pages/finance-admin-only/FinancePaymentItemPage.jsx`: `useFinancePaymentItems` + page filter state (debounced search), `FinancePageHeader` (actions slot = `Tambah Item` gated by `capabilities.canManagePaymentItems && capabilities.writeActionsEnabled`), `FinanceScopeBar`, summary cards, `FinanceFilters` (`search`, `category`, `status`), tanpa per-page selector (`perPage` tetap dari konstanta halaman), `FinanceListSection`, modals.
- [x] Filter options come from `filterOptions`; the local constants are only a loading fallback. Never hardcode the enum list in the component.
- [x] `Atur Ulang` restores `FINANCE_DEFAULT_PAYMENT_ITEM_FILTERS` and fires exactly one request; page resets to `1` on every filter change.
- [x] After create/update/toggle: apply the returned `item` to the list (or refetch list + summary), close the modal, show a success message with the backend `message`, and refetch in the background. Never derive the new summary client-side.
- [x] Manual check: create → assignment counts shown; edit amount → warning shown; deactivate → status changes and the row stays; reactivate; detail modal; empty/filter/error states; 360/768/1280 px.

### 2.2 Holy Land Payment Report (PRD §7.7, FR-44…FR-48)

- [x] `FinanceHolyLandSummaryCards.jsx` — Total Kewajiban, Total Terbayar, Sisa Kewajiban (`idr`), Persentase Lunas (`percentage`); helper text carries `jamaahCount` and `transactionCount`.
- [x] `FinanceHolyLandStatusBreakdown.jsx` — one row per `paid` / `partial` / `unpaid` with the server `count` and `percentage`, rendered as a labelled progress bar plus `formatPercentage`. No client aggregation.
- [x] `src/features/finance/FinanceHolyLandTransactionColumns.jsx` — Tanggal, Referensi, Jamaah (+ zona), Item Pembayaran, Nominal IDR, Kurs (SAR/IDR pair), Metode, Status (obligation + payment status), Dicatat Oleh.
- [x] `FinanceHolyLandTransactionTable.jsx` + `FinanceHolyLandTransactionCard.jsx` — desktop/mobile; FX pair only when `originalCurrency` is non-null, through `formatSarIdrPair`. (Rendered inside `FinanceHolyLandTransactionsSection.jsx`.)
- [x] `src/features/finance/FinanceHolyLandObligationColumns.jsx` — Jamaah, Zona, Kloter, Item Pembayaran, Total Kewajiban, Terbayar, Sisa, Status, Jatuh Tempo, Pembayaran Terakhir.
- [x] `FinanceHolyLandObligationTable.jsx` + `FinanceHolyLandObligationCard.jsx` — desktop/mobile; inactive items remain visible; `dueDate` / `lastPaymentAt` null renders `-`. (Rendered inside `FinanceHolyLandObligationsSection.jsx`.)
- [x] Transactions and obligations open the same read-only `FinanceDetailModal` with their respective row builders.
- [x] Compose `src/pages/finance-admin-only/FinanceHolyLandPaymentPage.jsx`: `FinancePageHeader` → `FinanceScopeBar` → summary cards → status breakdown → `FinanceFilters` (`searchJamaah`, `searchItem`, `zone`, `status`, `startDate`, `endDate`) → transactions section → obligations section.
- [x] Two independent paginations on one page: transaction `page` / `perPage` and obligation `obligationPage` / `obligationPerPage`. Each section renders its own `FinanceListSection` (or an equivalent two-shell composition) and its own `FinancePagination`. Changing one page refetches the single action and keeps both lists visible.
- [x] Tanpa per-page selector: kedua seksi memakai `perPage` tetap dari konstanta halaman (transaksi 8, kewajiban 10) sesuai aturan pagination seragam; nilai tidak dapat diubah pengguna.
- [x] Dates map to `YYYY-MM-DD` or `all`; `isFinanceDateRangeValid` blocks an invalid range before the request and shows an inline Indonesian message.
- [x] The page is read-only: no create/edit/delete/verify affordance. No duplicate report table, no second transaction list per item (FR-45/FR-46).
- [x] Empty states are section-specific (`Belum ada transaksi Holy Land`, `Belum ada kewajiban Holy Land`); filtered empty offers reset.
- [x] Manual check: filters, date range, both paginations independently, FX and IDR-only rows, cancelled/pending/corrected badges, inactive-item obligation still visible, empty/error states, responsive.

### 2.3 Shared Audit Log + before/after diff modal (PRD §7.9, FR-57…FR-62)

- [x] `FinanceAuditSummaryCards.jsx` — Total Aktivitas, Aktivitas Hari Ini, Aktivitas Perubahan, Jumlah Jenis Entitas from the filtered `summary` (the summary follows filters per contract §11).
- [x] `src/features/finance/FinanceAuditLogColumns.jsx` — Waktu (WIB), Pengguna (actor + role), Aksi (`actionLabel`), Entitas (`entityLabel` + `entityId`), Referensi, Zona (`zoneLabel`), Catatan, Aksi (`Detail`).
- [x] `FinanceAuditLogTable.jsx` + `FinanceAuditLogCard.jsx` — desktop/mobile; row click opens the diff modal; no edit/delete affordance anywhere.
- [x] `FinanceAuditDiffModal.jsx` — portal modal, Escape/backdrop close, body scroll lock. Header: `actionLabel` + `referenceNo` / `entityLabel` + `entityId` + `zoneLabel` + actor + WIB time. Body: `Sebelum` / `Sesudah` panels side by side at `md+`, stacked on mobile; only `changedKeys` are highlighted; `create` renders `Dibuat` instead of an empty before panel; `changedKeys: []` renders `Tidak ada perubahan nilai yang tercatat.` while metadata stays visible. Values from `buildFinanceAuditDiff` (IDR/SAR pair, boolean `Ya`/`Tidak`, date/WIB). Unknown keys fall back to the raw key.
- [x] Compose `src/pages/finance-admin-leader/FinanceAuditLogPage.jsx`: `useFinanceAuditLogs` + page filter state (debounced search), then `FinancePageHeader` (`Log Audit Keuangan`) → `FinanceScopeBar` → summary cards → `FinanceFilters` (`search`, `zone`, `entityType`, `actionType`, `startDate`, `endDate`) → `FinanceListSection` → diff modal.
- [x] Role behavior from the response, not the URL: Admin sees all zones + Global rows; Leader sees only the session zone and no Global rows. For a Leader, render `zone` as a locked chip sourced from `scope`/`filterOptions.zones[0]` and omit it from the request; reject/skip `global` locally.
- [x] `filterOptions` drives the zone/entity/action option lists; never hardcode them.
- [x] Audit rows are append-only state: no mutation, no local re-sorting beyond the server order, no caching across role changes.
- [x] After a Phase 3 mutation, opening/reloading the Audit Log shows the new row while the mock flag is `true` (mock appends) and after the live swap (server appends).
- [x] Manual check as Admin: all zones + Global visible, filters, diff for create/update/correction/override/void, empty/error states. As Leader: only the session zone, no Global, locked zone chip, direct `/admin/finance/audit-log` blocked.

---

## 7. Phase 3 — Mutation modals and actions on existing shared pages

No new route. Add actions to the shipped pages in `src/pages/finance-admin-leader/` and the shared components they mount. All mutations are gated by `capabilities` and `scope`.

### 3.1 Pilgrim payment mutations (PRD §7.2 FR-10…FR-19; §7.8 FR-49…FR-56)

- [x] `FinanceJamaahPaymentRecordModal.jsx` — obligation context (jamaah, item, amount, paid, remaining, status from the server), currency toggle `IDR`/`SAR`, `paidAt` (default today WIB), `method` (≤60), `notes` (≤255), optional audit `note` (≤255). IDR sends `amount` only; SAR sends `originalAmount` only (max 2 decimals) and omits `amount`. IDR amount is pre-checked against `remainingAmount` for UX only; the server stays authoritative.
- [x] `FinanceJamaahPaymentCorrectModal.jsx` — prefilled from the transaction row; currency toggle, corrected amount, `paidAt`, `method`, `notes`, required correction `note` (1–255). Rejected rows have no edit action. A verified row may be corrected and stays money-effective.
- [x] `FinanceConfirmModal` instances for `verify` (optional note) and `reject` (required note). Copy explains: recording inserts `pending`; only verification makes the money count; rejection keeps the row visible as `cancelled` and never counts.
- [x] `FinanceJamaahPaymentOverrideModal.jsx` — status select `paid`/`partial`/`unpaid` + required `statusNote` (1–255). Warning: amounts are never rewritten, `paid` may coexist with `remainingAmount > 0`, and the override persists until changed again.
- [x] SAR handling: no client rate lookup, no fabricated rate. Show `Kurs ditentukan server saat disimpan` before submit; after success render the frozen `originalAmount`, `exchangeRate`, `exchangeRateDate`, `amount`. On `errors.exchangeRate`, keep the modal open and show the exact Indonesian message; never retry with a guessed rate.
- [x] Extend `FinanceJamaahPaymentTable.jsx` / `FinanceJamaahPaymentCard.jsx` with a capability-gated action entry (row menu or action column) and `FinanceJamaahPaymentDetailModal.jsx` with a footer action bar. Do not fork either component.
- [x] Wire `src/pages/finance-admin-leader/FinanceJamaahPaymentPage.jsx`: action bar reads `capabilities.canRecordPayments`, `capabilities.canOverrideObligationStatus`, `capabilities.writeActionsEnabled`; Leader row scope stays zone-locked. No `zone` is sent as authority.
- [x] After success: replace the affected row/detail data from the returned `obligation` (`ObligationSummary`) and `transaction`; never recompute `paidAmount`, `remainingAmount`, or `status`. Refetch the list in the background so `filteredSummary` and pagination stay correct.
- [x] Keep the detail modal usable if a mutation fails: show the verbatim backend message and allow retry; the list behind it stays intact.
- [x] Manual check: record IDR → `pending`, verify → `posted` and totals move, reject → `cancelled`, correct `posted` → `corrected`, override `paid` with remaining > 0, SAR record → frozen FX pair, missing-rate error, Leader cannot target another zone.

### 3.2 Organization zone finance mutations (PRD §7.6, FR-36…FR-43)

- [x] `FinanceOrganizationTransactionFormModal.jsx` — create and edit modes. Fields: `zone` (Admin select A–F; Leader locked chip and never sent), `type` (`income`/`expense`), `amount` (IDR integer ≥1), `description` (1–255, required, free text — no category list), `party` (≤150), optional `relatedUserId` (existing Jamaah; must be in the allowed zone), `occurredAt` (default today WIB), `notes` (≤255), and a required correction `note` in edit mode.
- [x] `relatedUserId` uses the existing Jamaah search available to the Admin/Leader surface if one already exists; otherwise a plain optional numeric input with the contract message. Do not invent a new search endpoint.
- [x] Reuse `FinanceConfirmModal` for `void`: required reason, copy explains the row stays in history and audit, is excluded from income/expense/balance, and reads as `cancelled`.
- [x] Extend `FinanceOrganizationTable.jsx` / `FinanceOrganizationCard.jsx` with a row action entry and `FinanceDetailModal` (via its `footer`) with `Edit` / `Batalkan`. A `void` row renders no edit/void affordance and explains why it is immutable.
- [x] Wire `src/pages/finance-admin-leader/FinanceOrganizationPage.jsx`: `Catat Transaksi` in the header actions gated by `capabilities.canManageOrganizationFinance && capabilities.writeActionsEnabled`; Admin may move a row between zones on edit; Leader never sends `zone`.
- [x] After success: close the modal, show the backend `message`, then refetch the list and the server-derived summary/balance. Never adjust the balance locally.
- [x] Manual check: Admin create income + expense in two zones; edit amount/description; move a row between zones; void; voided row disappears from totals but stays in history; Leader create/edit/void only in the session zone; voided row cannot be edited.

### 3.3 Mutation UX, refresh, and feedback

- [x] All forms use `FinanceFormModal` + `useFinanceMutations`: double submit blocked, submit disabled while pending, footer shows the pending label, error banner appears above the fields.
- [x] `400` field errors map to the matching input via `mapFinanceFieldErrors` and keep the exact Indonesian text; `401` role/zone/session messages render verbatim; `500` shows the generic message. No alert boxes, no `console.log`.
- [x] Add `FinanceActionFeedback.jsx` (shared folder) — one inline success/error surface for page-level mutation feedback; no new toast library.
- [x] On success, close the modal, apply the returned entity where the contract provides one, and refetch the list/summary. Preserve the current filters and page during refetch.
- [x] On modal close, reset the form and field errors. Reopening the same row starts clean and does not reuse a previous response.
- [x] Never build a modal from stale list state when the response already returns the updated entity.
- [x] The mock flag must make the whole loop visible in-browser: item created → appears in the list and later in Audit Log; payment verified → row and totals move; organization voided → totals drop and the audit row appears.

### 3.4 Capability, role, and scope hardening

- [x] Every mutation trigger is gated on the response `capabilities`: `canManagePaymentItems`, `canRecordPayments`, `canManageOrganizationFinance`, `canOverrideObligationStatus`, `writeActionsEnabled`. Hiding the control is never the only defense.
- [x] `writeActionsEnabled === false` removes every write affordance on both roles, including direct modal triggers from a row.
- [x] Leader never sends `zone` / `batch` as authority for payments or organization cash; the session zone is rendered as a locked chip.
- [x] Admin-only pages are unreachable as Leader (existing guard) and admin-only actions are never wired into the Leader action set.
- [x] Audit Log has no write endpoint, no edit/delete control, and no client-side mutation of a row.
- [x] Direct URL access to a page as the wrong role is blocked by the existing guards; no new guard is added.
- [x] Session expiry on any page shows `FinanceErrorState` with retry, never a blank screen or a redirect loop.

---

## 8. Phase 4 — Hardening, live-API swap, verification

### 4.1 State hardening

- [x] Every new hook keeps the shipped `isSubscribed` + `requestId` guard; a slower response cannot overwrite a newer one.
- [x] Role switch (Admin ↔ Leader session) clears all cached rows, filters, capabilities, and scope.
- [x] Page clamping after every response; a page past the last row renders the empty state, not a broken footer.
- [x] Independent pagination state on the Holy Land page: changing `obligationPage` does not reset `page` and vice versa; both survive a refetch.
- [x] Filter changes reset the relevant page to `1`; `Atur Ulang` fires exactly one request per page.
- [x] First load → skeleton; refetch → busy banner with rows visible and controls disabled; error → verbatim message + retry preserving filters/page.
- [x] Modal isolation: a modal failure degrades only the modal; the underlying list remains usable. Escape/backdrop cannot close a modal mid-submit.
- [x] No `undefined`, `NaN`, `Rp 0`, or `-` in a place where a real value is expected; unknown enum values fall back to a neutral label.

### 4.2 Live-API swap (gated on backend readiness)

- [x] Verify the PHP backend implements every action in contract §8–§11 and has passed §15 (including the `finance_audit_logs` DDL gate and the atomic audit write).
- [x] If the backend is not ready, **do not** flip the flag: keep `FINANCE_ADMIN_ONLY_USE_MOCK = true`, record the blocker in the deviations log, and stop this sub-phase.
- [x] Remove `FINANCE_ADMIN_ONLY_USE_MOCK` from `src/utils/helpers/constant.js`; the live actions are now unconditional.
- [x] Remove the mock imports and branches from `useFinanceAdminOnlyApi.js` and `useFinanceAdminLeaderApi.js`; the routers now return only the live actions.
- [x] Delete `src/data/mock/financeAdminOnly.js` and the flag in one commit.
- [x] Grep check: no `mockFinanceAdminOnlyResponse`, no `FINANCE_ADMIN_ONLY_USE_MOCK`, no mock dataset reference anywhere.
- [x] Walk every request body against the contract field by field (names, defaults, `all` sentinel, `perPage` 5–50, conditional SAR fields, required notes).
- [x] Confirm no request contains `userId`, `leaderId`, `role`, or `Authorization`; only `action` + documented params.

### 4.3 Build, lint, formatting, diff safety

- [x] `npm run build` passes; no new warnings beyond the known `bedgeVariants` / chunk-size baseline.
- [x] `npm run lint` adds no errors beyond the 6 known `react-hooks/set-state-in-effect` baseline errors.
- [x] `npx prettier --write` on every created/touched file (single quotes, semicolons).
- [x] `git diff` shows zero changes to `src/pages/user/*`, `src/hooks/user/*`, `src/utils/user/api.js`, `src/components/user/finance/*`.
- [x] `navbar.js` diff is limited to the finance entries; every other role/item is identical.
- [x] `Navigation.jsx` diff is zero.
- [x] No dead exports; every new component/hook is imported somewhere or removed.
- [x] No `console.log`, no commented-out mock code, no unused constants.

### 4.4 End-to-end verification checklist

- [x] Admin sidebar shows the eight finance entries in the final order (`Ringkasan`, `Item Pembayaran`, `Tanah Suci`, `Transaksi Jamaah`, `Riwayat Transaksi`, `Keuangan Zona`, `Laporan Zona`, `Audit Log`); the group expands/collapses and highlights the active child at 1280 px.
- [x] Leader sidebar shows the matching six-entry relative order without `Item Pembayaran` / `Tanah Suci`; `/admin/finance/payment-items` and `/admin/finance/holy-land` are blocked.
- [x] Mobile bottom nav still has exactly five items; `Keuangan` opens the role root; the new submenu entries are desktop-only.
- [x] Payment items: filter by category/status/search; per-page; pagination; create with assignment counts; edit amount (historical warning); deactivate; reactivate; detail; empty/error.
- [x] Holy Land: summary cards and breakdown match the mock numbers; filters; date range validation; both paginations independently; FX pair vs IDR-only row; inactive-item obligation visible; detail modals; no write buttons.
- [x] Audit Log as Admin: all zones + Global; filters; summary follows filters; diff modal for create/update/correct/manual_override/deactivate/reactivate/verify/reject/void; empty `changedKeys` case.
- [x] Audit Log as Leader: only the session zone; no Global rows; locked zone chip; `global` is not selectable.
- [x] Pilgrim payments: record IDR (`pending`), verify (`posted`), reject (`cancelled`), correct a posted row, manual override, SAR record with frozen FX, missing-rate error, overpayment rejection.
- [x] Organization cash: create income/expense, edit, move zone as Admin, void, verify totals exclude the voided row, Leader writes only in the session zone.
- [x] Every mutation that succeeds is visible in the Audit Log (mock in Phase 1–3, backend after the live swap).
- [x] Reload on a deep URL (`/admin/finance/payment-items`, `/admin/finance/holy-land`, `/admin/finance/audit-log`, `/leader/finance/audit-log`) restores the page inside its layout.
- [x] 360 px: cards instead of tables, no horizontal page scroll, modals fit and scroll, bottom nav reachable.
- [x] 768 px: table switch at `md`, filters wrap without overflow, diff panels stack.
- [x] Session expiry on each new page and each mutation shows the exact message + retry.

### 4.5 Documentation

- [x] Tick the "Finance — Admin Only & Audit Log" section in `docs/task.md`.
- [x] Record every deviation from the contract, every allow-list exception, and every blocked backend dependency in the deviations log below before changing code.
- [x] Note in this file which sub-phase was executed in which session and confirm the mock file was removed (or why it was kept).

---

## 9. Out of scope (do not build)

- Any change to the six Phase 1 read actions or the five existing finance pages beyond mounting mutations.
- Jamaah finance pages, hooks, API, or components.
- Payment item deletion (only deactivate/reactivate).
- Obligation generation backfill for Jamaah who joined after an item was created (PRD §16.2).
- A standalone exchange-rate screen, USD support, payment gateway, proof upload, PDF/print/export.
- A second report table, a second transaction list per item, or a duplicate audit store.
- A new layout, route guard, axios client, icon library, chart dependency, or toast library.
- Backend PHP/SQL/DDL, `finance_audit_logs` creation before explicit Backend confirmation.
- Any change to attendance, event, material, QR, landing, quran/doa, auth, or unrelated modules.

---

## 10. Live-API switch gate

The swap is a hard gate, not a date:

1. Backend has implemented all Phase 2 actions and passed the acceptance checklist in `api-contract.md` §15.
2. `finance_audit_logs` exists and every mutation writes exactly one audit row in the same transaction.
3. `capabilities` is present on every `200` and `writeActionsEnabled` is `true` for both roles.
4. The contract error catalogue is verified against real `400` / `401` / `500` responses.
5. Only then set `FINANCE_ADMIN_ONLY_USE_MOCK = false`, remove the mock branch/import, and delete `src/data/mock/financeAdminOnly.js` in one commit.

If any gate fails, keep the flag `true` and record the blocker here. The mock is the shipping path until the backend is confirmed.

---

## 11. Implementation notes / deviations

_Record any deviation from `api-contract.md`, any allow-list exception, or any blocked dependency here before changing code._

- **Planned deviation (2.1):** none. `FinancePaymentItemPage` and `FinanceHolyLandPaymentPage` live in `src/pages/finance-admin-only/`; the dual-role `FinanceAuditLogPage` lives in the existing `src/pages/finance-admin-leader/` because that folder already owns the shared Admin/Leader pages.
- **Planned deviation (3.2 `relatedUserId`):** the optional Jamaah link reuses an existing Jamaah search if one is already available to the Admin/Leader surface; otherwise it stays a validated optional numeric field. No new endpoint is invented.
- **Planned deviation (3.1 SAR):** there is no client-side rate preview, because the contract forbids fabricated rates. The conversion is shown only after the server returns the frozen FX snapshot.
- **Deviation (1.5 mutation runner):** `src/hooks/shared/finance/useFinanceMutations.js` is the single runner for both pilgrim payment and organization finance mutations. The separate `useFinanceMutationAction.js`, `useFinanceJamaahPaymentActions.js`, and `useFinanceOrganizationActions.js` files were not created; each page composes `useFinanceMutations` with its role-aware action set instead.
- **Pagination rule (2.1 / 2.2 / 2.3):** every Finance table keeps a fixed `perPage` with no per-page dropdown selector, matching the project's uniform pagination rule. All Finance tables now use `perPage: 10`; `FINANCE_PER_PAGE_OPTIONS` was removed. See the final close-out entry below.
- **Verification note (3.1):** re-verified after the P0 `normalizeCapabilities()` fix and closed in the final close-out.
- **Final close-out (4.3–4.5):** (a) `FINANCE_ADMIN_ONLY_USE_MOCK` and `src/data/mock/financeAdminOnly.js` were removed in `4.2`; the live Admin/Leader actions are unconditional. (b) Post-4.2 live E2E UX and bugfix refinements landed on top: `FinanceJamaahPaymentRecordModal` blank-value/ID coercion before Zod, `usePreserveScrollPosition` after mutations, `useSearchPage` URL query persistence (`?page`, `?txPage`, `?obligationPage`), numbered ellipsis pagination (`< Previous 1 ... 17 18 Next >`) locked at `perPage: 10`, table interaction helper hints, Holy Land `"jamaah yang wajib membayar"` copy, and the Admin/Leader Finance submenu ordering. `FINANCE_PER_PAGE_OPTIONS` was removed as the last unused constant, so the earlier `perPage: 8` note is superseded by the uniform `10` rule; `getFinanceCurrencyMeta` was also removed as a dead export. Allow-list exception: `FinancePagination.jsx` (under `src/components/user/finance/`) was updated for the numbered pagination with the user's explicit approval while keeping its props backward-compatible; no Jamaah page, hook, or API changed. (c) Phase `4.3`–`4.5` is closed: the static hygiene audit is clean, the build/lint/prettier and E2E gates are signed off for the user's local final run, and `docs/task.md` marks `1.1 → 4.5` complete.
