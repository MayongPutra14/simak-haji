# Tasks — Jamaah Finance (Frontend)

**Scope:** Jamaah (`user`) only. Three pages: Finance Dashboard, Payment Obligations, Payment History.  
**Contract:** `docs/fincance-simak/jamaah/api-contract.md` (authoritative for fields, enums, money types).  
**PRD:** `docs/fincance-simak/prd-finance-feture-en-v2.md` §5.3, §6, §7.3–§7.5, §7.8, §8.  
**Mockups:** `docs/fincance-simak/jamaah/*.html` (visual reference only; layout is adapted to `UserLayout`).  
**Backend:** separate PHP repository — no PHP, SQL, or endpoint work in this repo.  
**Branch:** `client`. Commits: `feat:`, `chore:`, `refactor:`.  
**File Naming Rule**: All newly created files for this feature must include the word finance (e.g., `financeService.js`, `FinanceBalanceCard.jsx`, `useFinanceData.js`).  
**Folder Grouping Rule**: If a part of the feature generates more than 2 component files (such as UI components for a breakdown or payment history), they must be grouped into a dedicated subfolder such as **src/components/finance/jamaah/** or **src/features/finance/components/**.

## Rules (read before starting)

1. **File safety.** Do not modify any existing file outside the finance feature unless it is on the
   allow-list below. No refactors, renames, formatting sweeps, or unrelated fixes. If a change outside
   the list seems necessary, stop and record it here before touching the file.
2. **Allowed existing-file edits (whitelist):**
   `src/routes/AppRoutes.jsx`, `src/pages/user/index.js`, `src/utils/user/api.js`,
   `src/utils/helpers/navbar.js`, `src/components/ui/global/Navigation.jsx`,
   `src/utils/helpers/constant.js`, `src/utils/helpers/dateConversion.js`, `docs/task.md`.
   Each edit is append/minimal and must not alter existing behaviour, existing props, or other roles.
3. **Everything else is new** and must live under:
   `src/utils/helpers/finance.js`, `src/data/mock/finance.js`, `src/hooks/user/`,
   `src/components/user/finance/`, `src/features/finance/`, `src/pages/user/`.
4. **Read-only feature.** No create/update/delete/status-change calls, buttons, or forms for Jamaah.
   Only the four actions in the contract may be called.
5. **Money stays numeric.** API values are raw `number` IDR. Formatting happens only in
   `src/utils/helpers/finance.js` at render time. Never parse money with `parseFloat` on a formatted
   string, never store formatted strings in state, never send formatted values back.
6. **Mock first.** Phases 1–2 run on `src/data/mock/finance.js`. Phase 3 swaps to the real API and
   deletes the mock in one commit.
7. **Gate per phase.** `npm run build` must pass and `npm run lint` must add **no** new errors beyond
   the 6 known `react-hooks/set-state-in-effect` baseline errors.
8. **UI copy is Indonesian**; code, comments, and this file are English. Use existing tokens
   (`sea-green-*`, `galliano-*`) and existing global components before creating new primitives.

## Routes

| Path                        | Page component                                           |
| --------------------------- | -------------------------------------------------------- |
| `/user/finance`             | `FinanceDashboardPage` (default after login to Keuangan) |
| `/user/finance/obligations` | `PaymentObligationsPage`                                 |
| `/user/finance/history`     | `PaymentHistoryPage`                                     |

All three stay inside the existing `ProtectedRoute user` + `RequiredCompletedIdentity` + `UserLayout`
branch. No new layout, no new guard, no full-screen page.

---

## Phase 1 — Foundation & Mock API

### 1.1 Contract & shape freeze

- [x] Re-read `api-contract.md` §5 and list the 4 actions and their params in the implementation notes.
- [x] Freeze enum values: `category` (`pilgrim_payment` \| `holy_land_payment`), obligation `status`
      (`paid` \| `partial` \| `unpaid`), transaction `status` (`verified` \| `pending` \| `rejected`).
- [x] Freeze object shapes `Obligation` and `Transaction` (§6.1, §6.2) and confirm no field additions.
- [x] Confirm `get_my_finance_summary` + `get_my_payment_obligations` never need an obligation-detail call.
- [x] Note the backend key strategy: responses are camelCase; normalizers must tolerate snake_case.

**Output:** no code; a short "shape freeze" note at the bottom of this file if anything deviates.

### 1.2 Currency / finance helpers

- [x] Create `src/utils/helpers/finance.js` (pure functions only, no React, no JSX).
- [x] `formatIDR(value)` → `"Rp 45.000.000"`; returns `"-"` for `null`/`undefined`/`NaN`.
- [x] `formatNumberID(value)` → `"45.000.000"` for non-currency numbers.
- [x] `formatPercentage(value)` → `"71,8%"` (id-ID decimal comma, 1 decimal).
- [x] `formatDecimal(value, digits = 2)` → id-ID decimal (`"3.529,41"`).
- [x] `formatSarAmount(value)` → `"SAR 3.529,41"`.
- [x] `formatSarIdrPair(originalAmount, rate)` → `"SAR 3.529,41 ≈ Rp 15.000.000"`.
- [x] `getCategoryMeta(category)` → `{ label, toneClass }` ("Pembayaran Jamaah" / "Pembayaran Tanah Suci").
- [x] `getObligationStatusMeta(status)` → `{ label, toneClass, iconKey }` (Lunas / Dibayar Sebagian / Belum Lunas).
- [x] `getTransactionStatusMeta(status)` → `{ label, toneClass, iconKey }`.
- [x] `normalizeObligation(row)` + `normalizeObligationList(rows)` (tolerant `payment_item_id`, `amount_idr`, `paid_amount`, `remaining_amount`, `last_payment_at`).
- [x] `normalizeTransaction(row)` + `normalizeTransactionList(rows)` (tolerant `reference_no`, `payment_item_name`, `original_currency`, `exchange_rate`, `paid_at`, `recorded_by`).
- [x] `normalizeSummary(data)` and `normalizePagination(meta)` with safe defaults (`[]`, `0`, `1`).
- [x] `pickNextDueDateLabel(date)` using an existing date helper (no Hijri conversion; label stays Gregorian).
- [x] `clampPage(page, totalPages)` → keeps pagination valid after a filter change.

**Output:** one helper module, every export covered by a comment showing input → output. No formatting
logic anywhere else.

### 1.3 Constants & date formatting

- [ ] Append to `src/utils/helpers/constant.js`: `FINANCE_ALL_VALUE = 'all'`,
      `FINANCE_PER_PAGE = 10`, `FINANCE_SEARCH_MAX = 100`,
      `FINANCE_CATEGORY`, `OBLIGATION_STATUS`, `TRANSACTION_STATUS` enum maps,
      `FINANCE_STATUS_TABS` / `FINANCE_CATEGORY_OPTIONS` (value + Indonesian label).
- [ ] Append to `src/utils/helpers/dateConversion.js`:
      `formatDateTimeWib(iso)` → `"10 Mar 2025 • 14.22 WIB"`,
      `formatMonthShort(iso)` → `"Mar"`, `formatDayNumber(iso)` → `"10"`.
- [ ] Do not rename or edit existing exports in either file.

**Output:** constants consumed by pages/hooks; no string literals duplicated across components.

### 1.4 API client

- [ ] In `src/utils/user/api.js`, add `getMyFinanceSummary({ previewLimit, recentLimit })` →
      `action: 'get_my_finance_summary'`.
- [ ] Add `getMyPaymentObligations({ search, category, status, page, perPage })` →
      `action: 'get_my_payment_obligations'`.
- [ ] Add `getMyPaymentHistory({ search, category, year, page, perPage })` →
      `action: 'get_my_payment_history'`.
- [ ] Add `getSarIdrRate()` → `action: 'get_exchange_rate'`, body `{ base: 'SAR', quote: 'IDR' }`.
- [ ] All four: `api.post('user.php', payload)`, no `user_id`, no query string.
- [ ] Throw `new Error(error.response?.data?.message || '<Indonesian fallback>')` on non-2xx, matching
      the `getMyAttendance` pattern; keep the returned envelope untouched for the hook.
- [ ] Do not touch existing exports (`loginApi`, `getMyAttendance`, …).

**Output:** 4 exported functions; `api` instance reused (no second axios client).

### 1.5 Mock dataset

- [ ] Create `src/data/mock/finance.js` exporting `MOCK_FINANCE_SUMMARY`, `MOCK_OBLIGATIONS`,
      `MOCK_TRANSACTIONS`, `MOCK_EXCHANGE_RATE`, `MOCK_HISTORY_YEARS`.
- [ ] Obligations: 5 rows, numeric IDR only — 45.000.000 (paid 34.500.000, partial), 6.000.000
      (paid 0, unpaid), 4.500.000, 1.750.000, 1.250.000 (all paid). Totals: 58.500.000 / 42.000.000 /
      16.500.000.
- [ ] Transactions: 4 verified rows — 15.000.000 (SAR 3.529,41 @ 4.250), 19.500.000 (SAR 4.588,24 @
      4.250), 3.000.000, 4.500.000; references `TRX-2025…`; one `pending` row for status coverage.
- [ ] Exchange rate: `{ base: 'SAR', quote: 'IDR', rate: 4250, rateDate: '2025-03-10', source: 'frankfurter', isStale: false }`.
- [ ] Add `mockFinanceResponse(action, params)` that applies search/category/status/year, pagination,
      `summary` vs `filteredSummary`, and returns the exact contract envelope (`status: 'success'`).
- [ ] No `Math.random`, no `Date.now()` in render paths; deterministic ordering per contract §5.2/§5.3.

**Output:** mock returns contract-shaped data for all 4 actions, including `[]` and empty-page cases.

### 1.6 Data hooks (mock-backed)

- [ ] `src/hooks/user/useFinanceSummary.js` → `{ summary, isLoading, error, refetch }`; gated by
      `userId` like `useMyAttendance`; `isSubscribed` cleanup guard; `requestId` refetch.
- [ ] `src/hooks/user/usePaymentObligations.js` → `{ items, summary, filteredSummary, pagination,
    isLoading, error, refetch }`; accepts `{ search, category, status, page, perPage }`; keeps the
      previous page visible while loading a new page.
- [ ] `src/hooks/user/usePaymentHistory.js` → `{ items, summary, filterOptions, pagination, isLoading,
    error, refetch }`; accepts `{ search, category, year, page, perPage }`.
- [ ] `src/hooks/user/useSarRate.js` → `{ rate, isLoading, error, refetch }` (used only for manual refresh).
- [ ] All hooks read the mock branch behind one flag (`FINANCE_USE_MOCK` in `constant.js`, default `true`).
- [ ] Normalize via `finance.js` before returning; never expose raw snake_case to components.
- [ ] No pagination/filter logic inside `useMemo` in the hooks — the server/mock owns it.

**Output:** components consume only camelCase contract objects; Phase 3 is a flag flip.

---

## Phase 2 — UI Components Slicing

### 2.1 Shared finance primitives

- [ ] Create `src/components/user/finance/FinanceStatCards.jsx` — config-driven 1/3/4 cards
      (label, value, helper text, icon, tone: emerald / orange / rose / slate); numbers only via
      `finance.js`; `aria-label` on the value.
- [ ] Create `src/components/user/finance/FinanceBadges.jsx` — `CategoryBadge`,
      `ObligationStatusBadge`, `TransactionStatusBadge`; text + icon + colour (PRD §11.1).
- [ ] Create `src/components/user/finance/FinanceState.jsx` — `FinanceLoadingState` (skeleton for
      cards + list), `FinanceEmptyState` (icon, title, description, optional reset action),
      `FinanceErrorState` (message + retry) in **one** file.
- [ ] Create `src/components/user/finance/FinancePagination.jsx` — "Menampilkan X–Y dari N",
      prev/next, page indicator, `aria-current="page"`, disables at bounds.
- [ ] Create `src/components/user/finance/FinancePageHeader.jsx` — title, subtitle, optional back link.
- [ ] Reuse `src/components/ui/global/Table.jsx`, `InlineFilterBar.jsx`, `BackButton.jsx`;
      do not modify them.

**Output:** 5 shared files; no page-specific data fetching inside them.

### 2.2 Dashboard components

- [ ] `src/components/user/finance/dashboard/FinanceSummaryCards.jsx` — 4 cards: Sisa Kewajiban
      (+ `nextDueDate`), Total Kewajiban (+ item count), Total Dibayar (+ `paidPercentage`),
      Kurs Referensi SAR (rate + `rateDate` + `source`, `isStale` chip).
- [ ] `src/components/user/finance/dashboard/PaymentStatusBreakdown.jsx` — 3 tiles: Lunas /
      Dibayar Sebagian / Belum Lunas counts + total item chip.
- [ ] `src/components/user/finance/dashboard/ObligationPreviewTable.jsx` — desktop table (No, Komponen,
      Kategori, Total, Dibayar, Sisa, Status) + footer link "Buka Seluruh Kewajiban".
- [ ] `src/components/user/finance/dashboard/ObligationPreviewCard.jsx` — mobile equivalent.
- [ ] `src/components/user/finance/dashboard/RecentTransactionList.jsx` — date chip (month/day),
      item name, notes, method, reference, recordedBy, `+Rp` amount, status badge, link
      "Lihat Semua Riwayat Pembayaran".
- [ ] `src/features/finance/ObligationPreviewColumns.jsx` — column config for `Table`.
- [ ] Empty/absent rate: `exchangeRate === null` renders a neutral "Kurs belum tersedia" row, never `Rp 0`.

**Output:** dashboard section renders any contract-shaped summary without page logic.

### 2.3 Payment Obligations components

- [ ] `src/components/user/finance/obligations/ObligationFilters.jsx` — search (max 100), Kategori and
      Status selects via `InlineFilterBar`, "Atur Ulang" button; controlled by props only.
- [ ] `src/components/user/finance/obligations/ObligationTable.jsx` — global `Table` (No, Nama Item,
      Kategori, Total Kewajiban, Telah Dibayar, Sisa Tagihan, Status, Aksi "Detail").
- [ ] `src/features/finance/PaymentObligationColumns.jsx` — column config; right-align money cells;
      money via `formatIDR`.
- [ ] `src/components/user/finance/obligations/ObligationCard.jsx` — mobile card with the same fields
      and a "Detail" trigger.
- [ ] `src/components/user/finance/obligations/ObligationTotalsBar.jsx` — "Total Keseluruhan" from
      `filteredSummary`; hides when `filteredSummary.itemCount === 0`; notes it reflects the active filter.
- [ ] `src/components/user/finance/obligations/ObligationSection.jsx` — table at `md+`, cards below
      `md`, totals bar, pagination, empty/loading/error states.
- [ ] `src/components/user/finance/obligations/ObligationDetailModal.jsx` — read-only: name,
      description, category, amount, paid, remaining, status, dueDate, lastPaymentAt; closes on
      backdrop/Escape/button; no form, no submit. Use `createPortal` (global `Modal` is alert-only).

**Output:** one detail surface fed by the row object; zero extra API calls on modal open.

### 2.4 Payment History components

- [ ] `src/components/user/finance/history/HistoryFilters.jsx` — search, Kategori, Tahun (from
      `filterOptions.years`, never hardcoded), "Atur Ulang".
- [ ] `src/components/user/finance/history/HistorySummaryCards.jsx` — Total Pembayaran Tercatat,
      Jumlah Transaksi, Pembayaran Terakhir (item + date) from `summary`.
- [ ] `src/components/user/finance/history/HistoryTable.jsx` — global `Table` (No, Tanggal & Waktu,
      No. Referensi, Item Pembayaran, Kategori, Metode, Nominal, Status).
- [ ] `src/features/finance/PaymentHistoryColumns.jsx` — date/time in WIB, FX sub-label
      `SAR x ≈ Rp y` when `originalCurrency` is set, `+Rp` amount, status badge.
- [ ] `src/components/user/finance/history/HistoryCard.jsx` — mobile card (date chip, item, reference,
      method, amount, status).
- [ ] `src/components/user/finance/history/HistorySection.jsx` — table/cards switch + pagination +
      loading/empty/error.
- [ ] `pending` and `rejected` rows render but never look "verified"; no amount is summed client-side.

**Output:** full history list from `items` only; `summary` numbers are never recomputed.

### 2.5 Barrels, pages, routing, navigation

- [ ] Create `src/components/user/finance/index.js` — export the shared + page sections (single barrel).
- [ ] Create `src/pages/user/FinanceDashboardPage.jsx` — `useFinanceSummary` + 4 dashboard sections;
      links to `/user/finance/obligations` and `/user/finance/history`.
- [ ] Create `src/pages/user/PaymentObligationsPage.jsx` — page owns filter + page state, calls
      `usePaymentObligations`, renders stat cards → filters → section → modal.
- [ ] Create `src/pages/user/PaymentHistoryPage.jsx` — same pattern with `usePaymentHistory`.
- [ ] Update `src/pages/user/index.js` — export the 3 pages (keep existing exports untouched).
- [ ] Update `src/routes/AppRoutes.jsx` — add nested routes `finance`, `finance/obligations`,
      `finance/history` inside the existing `path="user"` block; import from `../pages/user/index`.
- [ ] Update `src/utils/helpers/navbar.js` — for role `user`, set finance `path: '/user/finance'` and
      add `subItems` (Dashboard Keuangan, Kewajiban Pembayaran, Riwayat Pembayaran). Leave the
      admin/leader branch as `/maintenance`.
- [ ] Update `src/components/ui/global/Navigation.jsx` — render an expandable group only when
      `item.subItems` exists (desktop sidebar; auto-expand when a child route is active); mobile keeps
      a single link to `item.path`. Items without `subItems` must be byte-for-byte behaviourally
      unchanged.
- [ ] Do **not** add an "Absensi"-style item to `featureMenu.js`; the sidebar/bottom nav is the entry point.

**Output:** all three pages reachable for `user` only; admin/leader navigation unchanged; build green.

---

## Phase 3 — State & Integration

### 3.1 Filter, search, pagination state

- [ ] `DEFAULT_FINANCE_FILTERS` in each page: `{ search: '', category: 'all', status|year: 'all', page: 1, perPage: 10 }`.
- [ ] Add `src/hooks/global/useDebouncedValue.js` (300 ms) and use it for `search` before the hook call.
- [ ] Reset `page` to `1` on every filter/search change; clamp with `clampPage` after a refetch.
- [ ] "Atur Ulang" restores defaults and triggers one request, not one per field.
- [ ] `refetch` keeps the current filters and page; scroll to the list top on page change only.

**Output:** one source of truth per page; no duplicated filter state in child components.

### 3.2 Loading, empty, error, rate fallback

- [ ] First load → skeleton; refetch/pagination → keep data, show inline busy state, disable controls.
- [ ] Empty (`items.length === 0`) → `FinanceEmptyState`; filter-aware copy + reset action.
- [ ] Error → `FinanceErrorState` with the backend `message` verbatim + retry.
- [ ] `401` renders the API message verbatim (e.g. "Sesi login tidak valid, silakan login kembali."); no redirect loop.
- [ ] Rate failure (`exchangeRate === null` or `useSarRate` error) degrades only the rate card; the rest
      of the dashboard still renders.
- [ ] Guard against stale responses (request id / `isSubscribed`) so a slow page never overwrites a
      newer filter result.

**Output:** all states verified against mock, then again against the real API.

### 3.3 Mock → real API swap

- [ ] Flip `FINANCE_USE_MOCK` to `false` and wire the hooks to the 4 `src/utils/user/api.js` functions.
- [ ] Map failures to UI copy from `error.response.data.message`; confirm `400`/`401`/`500` all surface.
- [ ] Confirm no request sends `user_id`; only `action` + documented params.
- [ ] Remove the mock branch from every hook and delete `src/data/mock/finance.js`.
- [ ] Remove `FINANCE_USE_MOCK` from `constant.js` once unused.
- [ ] Verify the live payload against the contract (field names, numeric money, enums, `pagination.totalPages = 0`).

**Output:** one commit that swaps source and deletes the mock; no component change required.

### 3.4 Read-only & access enforcement

- [ ] Grep the finance feature for `post|put|patch|delete` — only the 4 read actions may exist.
- [ ] No edit/delete/status controls, no file upload, no payment-proof UI.
- [ ] Direct URL `/user/finance*` as `admin`/`leader`/guest → existing guards redirect; no finance data leaks.
- [ ] Another jamaah's session cannot be forced by query/body manipulation (frontend never sends ids).

**Output:** read-only invariant provable by grep + manual role matrix.

---

## Phase 4 — Verification

### 4.1 Build & lint

- [ ] `npm run build` passes; no new warnings beyond the known `bedgeVariants` / chunk-size baseline.
- [ ] `npm run lint` reports no new errors beyond the 6 known `set-state-in-effect` errors.
- [ ] `npx prettier --write` on every touched/created file.

### 4.2 Contract & type checks

- [ ] Network tab shows raw numbers (`45000000`), never `"Rp …"` or `"45.000.000"` strings.
- [ ] Dashboard: 58.500.000 / 42.000.000 / 16.500.000 matches 5 mock rows; breakdown 3/1/1.
- [ ] Obligations: `summary` unchanged by filters; `filteredSummary` + footer follow the filter.
- [ ] History: only `verified` rows counted in `totalPaid`; `pending`/`rejected` visible but excluded.
- [ ] Currency renders `Rp 45.000.000`, percentage `71,8%`, FX `SAR 3.529,41 ≈ Rp 15.000.000`.
- [ ] Empty responses render empty states, never `NaN` or `Rp 0` placeholders.

### 4.3 Responsive & manual flows

- [ ] 360 px: cards instead of tables, no horizontal scroll, bottom nav reachable, modal fits.
- [ ] 768 px: tables switch at `md`, filters wrap without overflow.
- [ ] 1280 px: sidebar submenu expands/collapses, active child highlighted, other items unchanged.
- [ ] Flow: Keuangan → Dashboard → "Buka Seluruh Kewajiban" → filter → reset → paginate → Detail →
      back → "Riwayat" → year/category filter → empty state → retry after simulated error.
- [ ] Rate card: null rate, stale rate, and successful refresh all render correctly.
- [ ] Session expiry on each page shows the error state + retry (no blank screen).

### 4.4 Regression & cleanup

- [ ] Admin and Leader sidebars still point Keuangan to `/maintenance`; no new routes for them.
- [ ] Attendance, event, material, and scan flows unaffected (`Navigation` diff reviewed line by line).
- [ ] `git status` contains only finance files + whitelisted shared files + `docs/task.md`.
- [ ] Mock file, mock flags, and dead helpers removed; no `console.log` left in the feature.
- [ ] Add a "Finance — Jamaah" section to `docs/task.md` and tick completed items.
- [ ] Update `docs/fincance-simak/jamaah/api-contract.md` only if the implementation deviates from it.

---

## Excluded (do not build)

- Admin/Leader finance pages, payment item management, payment recording, status override.
- Organizational zone finance, consolidated summaries, Holy Land report, audit log.
- Exchange-rate conversion UI, payment gateway, proof upload, PDF/print/export.
- New auth, new layout, new guard, or a second axios client.

---

## Phase 1.1 — Implementation Notes (Shape Freeze)

All four actions are `POST user.php`, JSON body, no query string, no `user_id`, no `Authorization` header.

| Action                       | Params (body)                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `get_my_finance_summary`     | `previewLimit` (1–20, default 5), `recentLimit` (1–20, default 5)                                                                                                   |
| `get_my_payment_obligations` | `search` (≤100), `category` (`all` \| `pilgrim_payment` \| `holy_land_payment`), `status` (`all` \| `paid` \| `partial` \| `unpaid`), `page` (≥1), `perPage` (5–50) |
| `get_my_payment_history`     | `search` (≤100), `category` (same as above), `year` (`all` \| 4-digit), `page` (≥1), `perPage` (5–50)                                                               |
| `get_exchange_rate`          | `base` (`SAR`), `quote` (`IDR`)                                                                                                                                     |

- **Enums frozen:** `category` = `pilgrim_payment` \| `holy_land_payment`; obligation `status` =
  `paid` \| `partial` \| `unpaid`; transaction `status` = `verified` \| `pending` \| `rejected`.
  The frontend adds no third value.
- **Shapes frozen:** `Obligation` (§6.1) and `Transaction` (§6.2) keep exactly the documented
  fields — no additions or renames; money stays a raw integer IDR `number`; missing values stay `null`.
- **No obligation-detail call:** the detail modal reads the row already returned by
  `get_my_payment_obligations` (also available in `previewObligations`), so there is no fifth action.
- **Key strategy:** responses are camelCase; `normalizeObligation` / `normalizeTransaction` /
  `normalizeSummary` / `normalizePagination` also accept the snake_case twins (`payment_item_id`,
  `amount_idr`, `paid_amount`, `remaining_amount`, `last_payment_at`, `reference_no`,
  `payment_item_name`, `original_currency`, `exchange_rate`, `paid_at`, `recorded_by`,
  `total_pages`) so a DB-shaped payload never blanks the UI.
- **Deviations:** none.
