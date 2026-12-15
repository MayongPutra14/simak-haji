/**
 * FINANCE HELPERS (JAMAAH)
 * Pure functions only — no React, no JSX, no data fetching.
 * Contract: docs/finance-simak/jamaah/api-contract.md (money §4, payloads §5, objects §6).
 * This module is the single source of display formatting and payload normalization
 * for the finance pages; components must never format money themselves.
 */
import { normalizeEventDate } from './attendance';
import { formatDateTimeWib, formatShortDate } from './dateConversion';

// BADGE TONES REUSED BY THE PHASE 2 COMPONENTS (KEYS MIRROR src/index.css TOKENS)
const TONE_CLASS = {
  // Hijau: Pembuatan & Pengaktifan
  emerald: 'bg-sea-green-100 text-sea-green-700',
  // Biru Langit: Verifikasi / Persetujuan
  sky: 'bg-sky-100 text-sky-700',
  // Indigo: Pembaruan Rutin
  indigo: 'bg-indigo-100 text-indigo-700',
  // Kuning/Emas: Koreksi Data
  amber: 'bg-galliano-100 text-galliano-700',
  // Oranye: Peringatan / Intervensi Khusus (Override)
  orange: 'bg-orange-100 text-orange-700',
  // Ungu: Penonaktifan (Status Non-aktif, bukan penghapusan permanen)
  violet: 'bg-violet-100 text-violet-700',
  // Merah/Rose: Penolakan & Pembatalan Kritis
  rose: 'bg-rose-100 text-rose-700',
  // Abu-abu: Cadangan / Netral
  slate: 'bg-slate-100 text-slate-700',
};

// CONTRACT §4.1 — API ENUMS AND THEIR INDONESIAN LABELS
const CATEGORY_META = {
  pilgrim_payment: {
    label: 'Pembayaran Jamaah',
    toneClass: TONE_CLASS.emerald,
  },
  holy_land_payment: {
    label: 'Pembayaran Tanah Suci',
    toneClass: TONE_CLASS.amber,
  },
};

const CATEGORY_FALLBACK = {
  label: 'Kategori Lain',
  toneClass: TONE_CLASS.slate,
};

const OBLIGATION_STATUS_META = {
  paid: { label: 'Lunas', toneClass: TONE_CLASS.emerald, iconKey: 'check' },
  partial: {
    label: 'Dibayar Sebagian',
    toneClass: TONE_CLASS.amber,
    iconKey: 'half',
  },
  unpaid: {
    label: 'Belum Lunas',
    toneClass: TONE_CLASS.rose,
    iconKey: 'alert',
  },
};

const OBLIGATION_STATUS_FALLBACK = {
  label: 'Belum Lunas',
  toneClass: TONE_CLASS.slate,
  iconKey: 'alert',
};

const TRANSACTION_STATUS_META = {
  verified: {
    label: 'Terverifikasi',
    toneClass: TONE_CLASS.emerald,
    iconKey: 'check',
  },
  pending: {
    label: 'Menunggu Verifikasi',
    toneClass: TONE_CLASS.amber,
    iconKey: 'clock',
  },
  rejected: {
    label: 'Ditolak',
    toneClass: TONE_CLASS.rose,
    iconKey: 'close',
  },
};

const TRANSACTION_STATUS_FALLBACK = {
  label: 'Menunggu Verifikasi',
  toneClass: TONE_CLASS.slate,
  iconKey: 'clock',
};

// SNAKE_CASE KEYS ARE TOLERATED WHEN THE BACKEND SENDS A DB-SHAPED ROW
const CATEGORY_ALIASES = {
  pilgrim_payment: 'pilgrim_payment',
  pilgrimpayment: 'pilgrim_payment',
  holy_land_payment: 'holy_land_payment',
  holylandpayment: 'holy_land_payment',
};

const OBLIGATION_STATUS_ALIASES = {
  paid: 'paid',
  partial: 'partial',
  unpaid: 'unpaid',
};

const TRANSACTION_STATUS_ALIASES = {
  verified: 'verified',
  pending: 'pending',
  rejected: 'rejected',
};

// NUMBER FORMATTERS — CREATED ONCE, CACHED PER DIGIT COUNT
const INTEGER_FORMATTER = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

const decimalFormatters = new Map();

const getDecimalFormatter = (digits) => {
  const parsed = Number(digits);
  const safeDigits = Math.min(
    Math.max(Number.isFinite(parsed) ? Math.trunc(parsed) : 2, 0),
    20,
  );

  if (!decimalFormatters.has(safeDigits)) {
    decimalFormatters.set(
      safeDigits,
      new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: safeDigits,
        maximumFractionDigits: safeDigits,
      }),
    );
  }

  return decimalFormatters.get(safeDigits);
};

// GENERIC VALUE HELPERS
const pickFirstValue = (...values) =>
  values.find((value) => value !== undefined && value !== null);

/**
 * 'NULL', '' and MySQL zero dates must become null, never a fake value.
 * Example: '2025-03-10T14:22:00+07:00' → '2025-03-10T14:22:00+07:00'; '' → null
 */
const normalizeTimestamp = (value) => {
  if (value === null || value === undefined) return null;

  const text = String(value).trim();
  if (!text || text.toUpperCase() === 'NULL') return null;
  if (text.startsWith('0000-00-00')) return null;

  return text;
};

/**
 * Canonical enum value from API/camelCase/snake_case input.
 * Example: 'Tanah Suci Payment' → 'holy_land_payment'; 'anything' → ''
 */
const normalizeEnumValue = (value, aliases) => {
  const key = String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  return aliases[key] ?? aliases[key.replace(/_/g, '')] ?? '';
};

const toNumber = (value, fallback = 0) => {
  if (value === null || value === undefined || value === '') return fallback;

  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
};

/**
 * Nullable numeric field (foreign amount, rate, percentage).
 * Example: '3529.41' → 3529.41; null → null; 'abc' → null
 */
const toNullableNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
};

// MONEY IS AN INTEGER IN IDR (CONTRACT §4)
const toMoney = (value) => Math.round(toNumber(value, 0));

const toText = (value, fallback = '') => {
  if (value === null || value === undefined) return fallback;

  const text = String(value).trim();

  return text && text.toUpperCase() !== 'NULL' ? text : fallback;
};

const toNullableText = (value) => toText(value, '') || null;

/**
 * Format an IDR amount.
 * Example: formatIDR(45000000) → 'Rp 45.000.000'; formatIDR(null) → '-'
 */
export const formatIDR = (value) => {
  const number = toNullableNumber(value);
  if (number === null) return '-';

  return `Rp ${INTEGER_FORMATTER.format(Math.round(number))}`;
};

/**
 * Format a non-currency number with Indonesian thousand separators.
 * Example: formatNumberID(45000000) → '45.000.000'; formatNumberID(undefined) → '-'
 */
export const formatNumberID = (value) => {
  const number = toNullableNumber(value);
  if (number === null) return '-';

  return INTEGER_FORMATTER.format(Math.round(number));
};

/**
 * Format a 0–100 percentage with an Indonesian decimal comma.
 * Example: formatPercentage(71.8) → '71,8%'; formatPercentage(null) → '-'
 */
export const formatPercentage = (value) => {
  const number = toNullableNumber(value);
  if (number === null) return '-';

  return `${getDecimalFormatter(1).format(number)}%`;
};

/**
 * Format a SAR amount with its currency prefix.
 * Example: formatSarAmount(3529.41) → 'SAR 3.529,41'; formatSarAmount(null) → '-'
 */
export const formatSarAmount = (value) => {
  const number = toNullableNumber(value);
  if (number === null) return '-';

  return `SAR ${getDecimalFormatter(2).format(number)}`;
};

/**
 * Show a foreign payment next to its IDR equivalent.
 * The IDR side is an approximation (nearest 100) because the stored rate is a
 * reference, not the exact credited amount.
 * Example: formatSarIdrPair(3529.41, 4250) → 'SAR 3.529,41 ≈ Rp 15.000.000'
 */
export const formatSarIdrPair = (originalAmount, rate) => {
  const sarAmount = toNullableNumber(originalAmount);
  const exchangeRate = toNullableNumber(rate);
  if (sarAmount === null || exchangeRate === null) return '-';

  const idrAmount = Math.round((sarAmount * exchangeRate) / 100) * 100;

  return `${formatSarAmount(sarAmount)} ≈ ${formatIDR(idrAmount)}`;
};

/**
 * Category label + badge tone.
 * Example: getCategoryMeta('holy_land_payment') → { label: 'Pembayaran Tanah Suci', toneClass: 'bg-galliano-100 text-galliano-700' }
 */
export const getCategoryMeta = (category) => {
  const key = normalizeEnumValue(category, CATEGORY_ALIASES);

  return CATEGORY_META[key] ?? CATEGORY_FALLBACK;
};

/**
 * Obligation status label + badge tone + icon key (icon keys are resolved by the Phase 2 badges).
 * Example: getObligationStatusMeta('partial') → { label: 'Dibayar Sebagian', toneClass: '…', iconKey: 'half' }
 */
export const getObligationStatusMeta = (status) => {
  const key = normalizeEnumValue(status, OBLIGATION_STATUS_ALIASES);

  return OBLIGATION_STATUS_META[key] ?? OBLIGATION_STATUS_FALLBACK;
};

/**
 * Transaction status label + badge tone + icon key.
 * Example: getTransactionStatusMeta('verified') → { label: 'Terverifikasi', toneClass: '…', iconKey: 'check' }
 */
export const getTransactionStatusMeta = (status) => {
  const key = normalizeEnumValue(status, TRANSACTION_STATUS_ALIASES);

  return TRANSACTION_STATUS_META[key] ?? TRANSACTION_STATUS_FALLBACK;
};

// STATUS IS DERIVED SERVER-SIDE (CONTRACT §7); THIS IS ONLY A MISSING-FIELD FALLBACK
const deriveObligationStatus = (amount, paidAmount) => {
  if (paidAmount <= 0) return 'unpaid';
  if (paidAmount >= amount) return 'paid';

  return 'partial';
};

/**
 * Map one §6.1 Obligation row (camelCase or snake_case) into the UI shape.
 * Example: normalizeObligation({ amount_idr: 45000000, paid_amount: 34500000 })
 *   → { amount: 45000000, paidAmount: 34500000, remainingAmount: 10500000, status: 'partial', … }
 */
export const normalizeObligation = (row = {}) => {
  const source = row && typeof row === 'object' ? row : {};

  const amount = toMoney(
    pickFirstValue(source.amount, source.amount_idr, source.total_amount),
  );
  const paidAmount = toMoney(
    pickFirstValue(source.paidAmount, source.paid_amount, source.total_paid),
  );
  const rawRemaining = pickFirstValue(
    source.remainingAmount,
    source.remaining_amount,
    source.remaining,
  );

  return {
    id: toNumber(pickFirstValue(source.id, source.obligation_id)),
    paymentItemId: toNumber(
      pickFirstValue(source.paymentItemId, source.payment_item_id),
    ),
    name: toText(
      pickFirstValue(source.name, source.payment_item_name, source.item_name),
    ),
    description: toNullableText(source.description),
    category: normalizeEnumValue(
      pickFirstValue(source.category, source.item_category),
      CATEGORY_ALIASES,
    ),
    amount,
    paidAmount,
    remainingAmount:
      rawRemaining === undefined || rawRemaining === null
        ? Math.max(amount - paidAmount, 0)
        : toMoney(rawRemaining),
    status:
      normalizeEnumValue(
        pickFirstValue(source.status, source.obligation_status),
        OBLIGATION_STATUS_ALIASES,
      ) || deriveObligationStatus(amount, paidAmount),
    dueDate:
      normalizeEventDate(pickFirstValue(source.dueDate, source.due_date)) ||
      null,
    lastPaymentAt: normalizeTimestamp(
      pickFirstValue(source.lastPaymentAt, source.last_payment_at),
    ),
  };
};

/**
 * Defensive Obligation list mapping — always returns an array.
 * Example: normalizeObligationList(null) → []
 */
export const normalizeObligationList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeObligation(row));

/**
 * Map one §6.2 Transaction row (camelCase or snake_case) into the UI shape.
 * Example: normalizeTransaction({ reference_no: 'TRX-1', original_currency: null })
 *   → { referenceNo: 'TRX-1', currency: 'IDR', originalCurrency: null, exchangeRate: null, … }
 */
export const normalizeTransaction = (row = {}) => {
  const source = row && typeof row === 'object' ? row : {};
  const originalCurrency = toNullableText(
    pickFirstValue(source.originalCurrency, source.original_currency),
  );
  const hasForeignAmount = Boolean(
    originalCurrency && originalCurrency !== 'IDR',
  );

  let originalAmount = null;
  let exchangeRate = null;
  let exchangeRateDate = null;

  if (hasForeignAmount) {
    originalAmount = toNullableNumber(
      pickFirstValue(source.originalAmount, source.original_amount),
    );
    exchangeRate = toNullableNumber(
      pickFirstValue(source.exchangeRate, source.exchange_rate),
    );
    exchangeRateDate =
      normalizeEventDate(
        pickFirstValue(source.exchangeRateDate, source.exchange_rate_date),
      ) || null;
  }

  return {
    id: toNumber(pickFirstValue(source.id, source.transaction_id)),
    referenceNo: toText(
      pickFirstValue(source.referenceNo, source.reference_no, source.reference),
    ),
    obligationId: toNumber(
      pickFirstValue(source.obligationId, source.obligation_id),
    ),
    paymentItemName: toText(
      pickFirstValue(source.paymentItemName, source.payment_item_name),
    ),
    category: normalizeEnumValue(
      pickFirstValue(source.category, source.item_category),
      CATEGORY_ALIASES,
    ),
    amount: toMoney(
      pickFirstValue(source.amount, source.amount_idr, source.credited_amount),
    ),
    currency: toText(source.currency, 'IDR'),
    originalCurrency: hasForeignAmount ? originalCurrency : null,
    originalAmount,
    exchangeRate,
    exchangeRateDate,
    method: toNullableText(source.method),
    paidAt: normalizeTimestamp(pickFirstValue(source.paidAt, source.paid_at)),
    status:
      normalizeEnumValue(
        pickFirstValue(source.status, source.transaction_status),
        TRANSACTION_STATUS_ALIASES,
      ) || 'pending',
    notes: toNullableText(source.notes),
    recordedBy: toNullableText(
      pickFirstValue(source.recordedBy, source.recorded_by, source.actor_name),
    ),
  };
};

/**
 * Defensive Transaction list mapping — always returns an array.
 * Example: normalizeTransactionList('oops') → []
 */
export const normalizeTransactionList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeTransaction(row));

/**
 * Map the §5.4 rate card object; null when the rate is unavailable (never fabricate one).
 * Example: normalizeExchangeRate({ rate: 4250, rate_date: '2025-03-10' })
 *   → { base: 'SAR', quote: 'IDR', rate: 4250, rateDate: '2025-03-10', …, isStale: false }
 */
export const normalizeExchangeRate = (row) => {
  if (!row || typeof row !== 'object') return null;

  const rate = toNullableNumber(
    pickFirstValue(row.rate, row.exchange_rate, row.value),
  );
  if (rate === null) return null;

  return {
    base: toText(pickFirstValue(row.base, row.base_currency), 'SAR'),
    quote: toText(pickFirstValue(row.quote, row.quote_currency), 'IDR'),
    rate,
    rateDate:
      normalizeEventDate(pickFirstValue(row.rateDate, row.rate_date)) || null,
    source: toNullableText(pickFirstValue(row.source, row.rate_source)),
    fetchedAt: normalizeTimestamp(
      pickFirstValue(row.fetchedAt, row.fetched_at),
    ),
    isStale: Boolean(pickFirstValue(row.isStale, row.is_stale, false)),
  };
};

/**
 * Normalize the dashboard `data` (§5.1) and the list `summary` objects (§5.2/§5.3).
 * Unknown lists default to [] and every number defaults to 0.
 * Example: normalizeSummary({ totals: { total_paid: '42000000' } }).totals.totalPaid → 42000000
 */
export const normalizeSummary = (data = {}) => {
  const source = data && typeof data === 'object' ? data : {};
  const totalsSource =
    pickFirstValue(source.totals, source.summary, source) ?? {};
  const jamaahSource = source.jamaah ?? {};
  const lastPaymentSource = pickFirstValue(
    totalsSource.lastPayment,
    totalsSource.last_payment,
  );

  let lastPayment = null;

  if (lastPaymentSource) {
    lastPayment = {
      amount: toMoney(
        pickFirstValue(lastPaymentSource.amount, lastPaymentSource.amount_idr),
      ),
      paymentItemName: toText(
        pickFirstValue(
          lastPaymentSource.paymentItemName,
          lastPaymentSource.payment_item_name,
        ),
      ),
      paidAt: normalizeTimestamp(
        pickFirstValue(lastPaymentSource.paidAt, lastPaymentSource.paid_at),
      ),
    };
  }

  return {
    jamaah: {
      userId: toNumber(
        pickFirstValue(jamaahSource.userId, jamaahSource.user_id),
      ),
      fullName: toText(
        pickFirstValue(jamaahSource.fullName, jamaahSource.full_name),
      ),
      batch: toNullableText(jamaahSource.batch),
      zone: toNullableText(jamaahSource.zone),
    },
    totals: {
      totalObligation: toMoney(
        pickFirstValue(
          totalsSource.totalObligation,
          totalsSource.total_obligation,
        ),
      ),
      totalPaid: toMoney(
        pickFirstValue(totalsSource.totalPaid, totalsSource.total_paid),
      ),
      totalOutstanding: toMoney(
        pickFirstValue(
          totalsSource.totalOutstanding,
          totalsSource.total_outstanding,
        ),
      ),
      paidPercentage: toNumber(
        pickFirstValue(
          totalsSource.paidPercentage,
          totalsSource.paid_percentage,
        ),
      ),
      totalItems: toNumber(
        pickFirstValue(totalsSource.totalItems, totalsSource.total_items),
      ),
      paidItems: toNumber(
        pickFirstValue(totalsSource.paidItems, totalsSource.paid_items),
      ),
      partialItems: toNumber(
        pickFirstValue(totalsSource.partialItems, totalsSource.partial_items),
      ),
      unpaidItems: toNumber(
        pickFirstValue(totalsSource.unpaidItems, totalsSource.unpaid_items),
      ),
      itemCount: toNumber(
        pickFirstValue(totalsSource.itemCount, totalsSource.item_count),
      ),
      transactionCount: toNumber(
        pickFirstValue(
          totalsSource.transactionCount,
          totalsSource.transaction_count,
        ),
      ),
      nextDueDate:
        normalizeEventDate(
          pickFirstValue(totalsSource.nextDueDate, totalsSource.next_due_date),
        ) || null,
    },
    lastPayment,
    previewObligations: normalizeObligationList(
      pickFirstValue(source.previewObligations, source.preview_obligations),
    ),
    recentTransactions: normalizeTransactionList(
      pickFirstValue(source.recentTransactions, source.recent_transactions),
    ),
    exchangeRate: normalizeExchangeRate(
      pickFirstValue(source.exchangeRate, source.exchange_rate),
    ),
  };
};

/**
 * Normalize the pagination meta of §5.2/§5.3.
 * `totalPages` is 0 for an empty result (contract acceptance checklist).
 * Example: normalizePagination({ total: 45, per_page: 10 }) → { page: 1, perPage: 10, total: 45, totalPages: 5 }
 */
export const normalizePagination = (meta = {}) => {
  const source = meta && typeof meta === 'object' ? meta : {};
  const page = Math.max(
    1,
    Math.trunc(toNumber(pickFirstValue(source.page, source.current_page), 1)),
  );
  const perPage = Math.max(
    1,
    Math.trunc(
      toNumber(
        pickFirstValue(source.perPage, source.per_page, source.limit),
        10,
      ),
    ),
  );
  const total = Math.max(
    0,
    Math.trunc(toNumber(pickFirstValue(source.total, source.total_items), 0)),
  );
  const rawTotalPages = pickFirstValue(
    source.totalPages,
    source.total_pages,
    source.lastPage,
    source.last_page,
  );

  return {
    page,
    perPage,
    total,
    totalPages:
      rawTotalPages === undefined || rawTotalPages === null
        ? total === 0
          ? 0
          : Math.ceil(total / perPage)
        : Math.max(0, Math.trunc(toNumber(rawTotalPages))),
  };
};

/**
 * Keep the requested page inside the available range after a filter change.
 * Example: clampPage(5, 2) → 2; clampPage(0, 0) → 1
 */
export const clampPage = (page, totalPages) => {
  const maxPage = Math.max(1, Math.trunc(toNumber(totalPages, 1)));
  const currentPage = Math.max(1, Math.trunc(toNumber(page, 1)));

  return Math.min(currentPage, maxPage);
};

/**
 * Numbered page window with ellipsis markers for the finance pagination footer.
 * Always keeps the first and last page, plus the current page and its
 * neighbours, so the control reads like `< 1 ... 17 18 >`.
 * Example: getFinancePaginationItems(18, 18) → [1, '...', 17, 18]
 */
export const getFinancePaginationItems = (page, totalPages) => {
  const total = Math.max(1, Math.trunc(toNumber(totalPages, 1)));
  const current = clampPage(page, total);

  // SHORT LISTS FIT WITHOUT ANY ELLIPSIS
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push('...');

  for (let value = start; value <= end; value += 1) items.push(value);

  if (end < total - 1) items.push('...');

  items.push(total);

  return items;
};

/**
 * Short Gregorian label for the next due date (no Hijri conversion).
 * Example: pickNextDueDateLabel('2025-04-14') → '14 Apr 2025'; null → '-'
 */
export const pickNextDueDateLabel = (date) => {
  const normalized = normalizeEventDate(date);
  if (!normalized) return '-';

  return formatShortDate(normalized);
};

/* ---------------------------------------------------------------------------
 * ADMIN & LEADER FINANCE
 * Contract: docs/finance-simak/admin-leader/documents/api-contract.md (enums §5,
 * shared objects §6, actions §7). Appended for the shared Admin/Leader surface —
 * every existing export above stays untouched.
 * ------------------------------------------------------------------------- */

// CONTRACT §5 — ADMIN/LEADER BADGE META. TONES REUSE THE EXISTING TONE_CLASS TOKENS.
const ADMIN_TRANSACTION_STATUS_META = {
  posted: {
    label: 'Berhasil',
    toneClass: TONE_CLASS.emerald,
    iconKey: 'check',
  },
  pending: { label: 'Menunggu', toneClass: TONE_CLASS.amber, iconKey: 'clock' },
  corrected: {
    label: 'Dikoreksi',
    toneClass: TONE_CLASS.slate,
    iconKey: 'edit',
  },
  cancelled: {
    label: 'Dibatalkan',
    toneClass: TONE_CLASS.rose,
    iconKey: 'close',
  },
};

const ADMIN_TRANSACTION_STATUS_FALLBACK = {
  label: 'Menunggu',
  toneClass: TONE_CLASS.slate,
  iconKey: 'clock',
};

const ORGANIZATION_TYPE_META = {
  income: { label: 'Pemasukan', toneClass: TONE_CLASS.emerald, iconKey: 'in' },
  expense: { label: 'Pengeluaran', toneClass: TONE_CLASS.rose, iconKey: 'out' },
};

const ORGANIZATION_TYPE_FALLBACK = {
  label: 'Pemasukan',
  toneClass: TONE_CLASS.slate,
  iconKey: 'in',
};

const LEDGER_TYPE_META = {
  jamaah_payment: {
    label: 'Pembayaran Jamaah',
    toneClass: TONE_CLASS.emerald,
    iconKey: 'user',
  },
  organization_income: {
    label: 'Pemasukan Organisasi',
    toneClass: TONE_CLASS.emerald,
    iconKey: 'in',
  },
  organization_expense: {
    label: 'Pengeluaran Organisasi',
    toneClass: TONE_CLASS.rose,
    iconKey: 'out',
  },
};

const LEDGER_TYPE_FALLBACK = {
  label: 'Transaksi Lain',
  toneClass: TONE_CLASS.slate,
  iconKey: 'clock',
};

const LEDGER_DIRECTION_META = {
  in: { label: 'Masuk', toneClass: TONE_CLASS.emerald, iconKey: 'in' },
  out: { label: 'Keluar', toneClass: TONE_CLASS.rose, iconKey: 'out' },
};

const LEDGER_DIRECTION_FALLBACK = {
  label: 'Masuk',
  toneClass: TONE_CLASS.slate,
  iconKey: 'in',
};

// ENUM LOOKUP THAT TOLERATES camelCase / snake_case / kebab-case PAYLOADS
const buildEnumAliases = (values) =>
  Object.fromEntries(
    values.flatMap((value) => [
      [value, value],
      [value.replace(/_/g, ''), value],
    ]),
  );

const FINANCE_AGGREGATE_STATUS_ALIASES = buildEnumAliases([
  'paid',
  'partial',
  'unpaid',
]);

const FINANCE_TX_STATUS_ALIASES = buildEnumAliases([
  'posted',
  'pending',
  'corrected',
  'cancelled',
]);

const FINANCE_ORG_TYPE_ALIASES = buildEnumAliases(['income', 'expense']);

const FINANCE_LEDGER_TYPE_ALIASES = buildEnumAliases([
  'jamaah_payment',
  'organization_income',
  'organization_expense',
]);

const FINANCE_DIRECTION_ALIASES = buildEnumAliases(['in', 'out']);

// DEFENSIVE RECORD / BOOLEAN CASTING (BACKEND SENDS REAL BOOLEANS, OLD ROWS SEND 0/1)
const asRecord = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : {};

const toBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;

  return ['1', 'true', 'yes'].includes(
    String(value ?? '')
      .trim()
      .toLowerCase(),
  );
};

/**
 * Keep a month key (YYYY-MM) arithmetic-safe when zero-filling the chart window.
 * Example: shiftMonthKey('2026-01', -1) → '2025-12'
 */
const shiftMonthKey = (monthKey, offset) => {
  const [year, month] = monthKey.split('-').map(Number);
  const absolute = year * 12 + (month - 1) + offset;
  const nextYear = Math.floor(absolute / 12);
  const nextMonth = (((absolute % 12) + 12) % 12) + 1;

  return `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
};

/**
 * Admin/Leader transaction status label + badge tone + icon key (§5, §5.1).
 * Example: getAdminTransactionStatusMeta('cancelled') → { label: 'Dibatalkan', toneClass: '…', iconKey: 'close' }
 */
export const getAdminTransactionStatusMeta = (status) => {
  const key = normalizeEnumValue(status, FINANCE_TX_STATUS_ALIASES);

  return (
    ADMIN_TRANSACTION_STATUS_META[key] ?? ADMIN_TRANSACTION_STATUS_FALLBACK
  );
};

/**
 * Organization transaction type label + badge tone + icon key (§5).
 * Example: getOrganizationTypeMeta('expense') → { label: 'Pengeluaran', toneClass: '…', iconKey: 'out' }
 */
export const getOrganizationTypeMeta = (type) => {
  const key = normalizeEnumValue(type, FINANCE_ORG_TYPE_ALIASES);

  return ORGANIZATION_TYPE_META[key] ?? ORGANIZATION_TYPE_FALLBACK;
};

/**
 * Unified ledger type label + badge tone + icon key (§5).
 * Example: getLedgerTypeMeta('organization_income') → { label: 'Pemasukan Organisasi', toneClass: '…', iconKey: 'in' }
 */
export const getLedgerTypeMeta = (type) => {
  const key = normalizeEnumValue(type, FINANCE_LEDGER_TYPE_ALIASES);

  return LEDGER_TYPE_META[key] ?? LEDGER_TYPE_FALLBACK;
};

/**
 * Ledger direction label + badge tone + icon key (§5).
 * Example: getLedgerDirectionMeta('out') → { label: 'Keluar', toneClass: '…', iconKey: 'out' }
 */
export const getLedgerDirectionMeta = (direction) => {
  const key = normalizeEnumValue(direction, FINANCE_DIRECTION_ALIASES);

  return LEDGER_DIRECTION_META[key] ?? LEDGER_DIRECTION_FALLBACK;
};

/**
 * Signed IDR string derived from the ledger direction — the only place a sign is produced.
 * Example: formatSignedIDR('in', 24500000) → '+Rp 24.500.000'; formatSignedIDR('out', 8750000) → '-Rp 8.750.000'
 */
export const formatSignedIDR = (direction, amount) => {
  const number = toNullableNumber(amount);
  if (number === null) return '-';

  const sign =
    normalizeEnumValue(direction, FINANCE_DIRECTION_ALIASES) === 'out'
      ? '-'
      : '+';

  return `${sign}${formatIDR(Math.abs(number))}`;
};

/**
 * Normalize the shared `capabilities` object (§6.1); missing flags default to false.
 * Example: normalizeCapabilities({ can_manage: 1, can_record_payments: 1, write_actions_enabled: '0' })
 *   → { role: '', canManage: true, canManagePaymentItems: false, canViewAllZones: false,
 *       canViewAuditLog: false, canRecordPayments: true, canManageOrganizationFinance: false,
 *       canOverrideObligationStatus: false, writeActionsEnabled: false }
 */
export const normalizeCapabilities = (payload) => {
  const source = asRecord(payload);

  return {
    role: toText(source.role).toLowerCase(),
    canManage: toBoolean(pickFirstValue(source.canManage, source.can_manage)),
    canManagePaymentItems: toBoolean(
      pickFirstValue(
        source.canManagePaymentItems,
        source.can_manage_payment_items,
      ),
    ),
    canViewAllZones: toBoolean(
      pickFirstValue(source.canViewAllZones, source.can_view_all_zones),
    ),
    canViewAuditLog: toBoolean(
      pickFirstValue(source.canViewAuditLog, source.can_view_audit_log),
    ),
    canRecordPayments: toBoolean(
      pickFirstValue(source.canRecordPayments, source.can_record_payments),
    ),
    canManageOrganizationFinance: toBoolean(
      pickFirstValue(
        source.canManageOrganizationFinance,
        source.can_manage_organization_finance,
      ),
    ),
    canOverrideObligationStatus: toBoolean(
      pickFirstValue(
        source.canOverrideObligationStatus,
        source.can_override_obligation_status,
      ),
    ),
    writeActionsEnabled: toBoolean(
      pickFirstValue(source.writeActionsEnabled, source.write_actions_enabled),
    ),
  };
};

/**
 * Normalize the effective `scope` object (§6.2); unknown filters fall back to 'all'.
 * Example: normalizeScope({ zone: 'A', batch_locked: '1' })
 *   → { zone: 'A', batch: 'all', zoneLocked: false, batchLocked: true }
 */
export const normalizeScope = (payload) => {
  const source = asRecord(payload);

  return {
    zone: toText(source.zone, 'all'),
    batch: toText(pickFirstValue(source.batch, source.kloter), 'all'),
    zoneLocked: toBoolean(
      pickFirstValue(source.zoneLocked, source.zone_locked),
    ),
    batchLocked: toBoolean(
      pickFirstValue(source.batchLocked, source.batch_locked),
    ),
  };
};

// PILGRIM MONEY TOTALS SHARED BY THE OVERVIEW AND JAMAAH SUMMARY (§7.1, §7.2)
const normalizePilgrimTotals = (payload) => {
  const source = asRecord(payload);
  const totalObligation = toMoney(
    pickFirstValue(source.totalObligation, source.total_obligation),
  );
  const totalPaid = toMoney(
    pickFirstValue(source.totalPaid, source.total_paid),
  );
  const rawOutstanding = pickFirstValue(
    source.totalOutstanding,
    source.total_outstanding,
  );

  return {
    totalObligation,
    totalPaid,
    totalOutstanding:
      rawOutstanding === undefined || rawOutstanding === null
        ? Math.max(totalObligation - totalPaid, 0)
        : toMoney(rawOutstanding),
    paidPercentage: toNumber(
      pickFirstValue(source.paidPercentage, source.paid_percentage),
    ),
    totalJamaah: toNumber(
      pickFirstValue(source.totalJamaah, source.total_jamaah),
    ),
    paidJamaah: toNumber(pickFirstValue(source.paidJamaah, source.paid_jamaah)),
    partialJamaah: toNumber(
      pickFirstValue(source.partialJamaah, source.partial_jamaah),
    ),
    unpaidJamaah: toNumber(
      pickFirstValue(source.unpaidJamaah, source.unpaid_jamaah),
    ),
  };
};

/**
 * Normalize `pilgrimSummary` from the overview / jamaah summary (§7.1).
 * Example: normalizePilgrimOverviewSummary({ total_obligation: 1000, total_paid: 400 })
 *   → { totalObligation: 1000, totalPaid: 400, totalOutstanding: 600, paidPercentage: 0, totalJamaah: 0, … }
 */
export const normalizePilgrimOverviewSummary = (payload) =>
  normalizePilgrimTotals(payload);

/**
 * Normalize one §6.4 JamaahPaymentRow into the UI shape.
 * Example: normalizeJamaahPaymentRow({ user_id: 42, full_name: 'H. Ahmad', total_obligation: 55000000, total_paid: 55000000 })
 *   → { userId: 42, fullName: 'H. Ahmad', totalOutstanding: 0, paidPercentage: 0, status: 'paid', … }
 */
export const normalizeJamaahPaymentRow = (row = {}) => {
  const source = asRecord(row);
  const totalObligation = toMoney(
    pickFirstValue(source.totalObligation, source.total_obligation),
  );
  const totalPaid = toMoney(
    pickFirstValue(source.totalPaid, source.total_paid),
  );
  const rawOutstanding = pickFirstValue(
    source.totalOutstanding,
    source.total_outstanding,
  );

  return {
    userId: toNumber(pickFirstValue(source.userId, source.user_id)),
    fullName: toText(pickFirstValue(source.fullName, source.full_name)),
    nomorPorsi: toNullableText(
      pickFirstValue(
        source.nomorPorsi,
        source.nomor_porsi,
        source.portionNumber,
        source.portion_number,
      ),
    ),
    zone: toNullableText(source.zone),
    batch: toNullableText(pickFirstValue(source.batch, source.kloter)),
    totalObligation,
    totalPaid,
    totalOutstanding:
      rawOutstanding === undefined || rawOutstanding === null
        ? Math.max(totalObligation - totalPaid, 0)
        : toMoney(rawOutstanding),
    paidPercentage: toNumber(
      pickFirstValue(source.paidPercentage, source.paid_percentage),
    ),
    status:
      normalizeEnumValue(source.status, FINANCE_AGGREGATE_STATUS_ALIASES) ||
      deriveObligationStatus(totalObligation, totalPaid),
    lastPaymentAt: normalizeTimestamp(
      pickFirstValue(source.lastPaymentAt, source.last_payment_at),
    ),
  };
};

/**
 * Defensive JamaahPaymentRow list mapping — always returns an array.
 * Example: normalizeJamaahPaymentList(null) → []
 */
export const normalizeJamaahPaymentList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeJamaahPaymentRow(row));

/**
 * Normalize the jamaah list envelope: unfiltered `summary` + filter-driven `filteredSummary` (§7.2).
 * Example: normalizeJamaahPaymentSummary({ summary: { total_jamaah: 178 } }).summary.totalJamaah → 178
 */
export const normalizeJamaahPaymentSummary = (payload) => {
  const source = asRecord(payload);

  return {
    summary: normalizePilgrimTotals(
      pickFirstValue(
        source.summary,
        source.unfilteredSummary,
        source.unfiltered_summary,
      ),
    ),
    filteredSummary: normalizePilgrimTotals(
      pickFirstValue(source.filteredSummary, source.filtered_summary),
    ),
  };
};

/**
 * Normalize the jamaah drill-down payload (§7.3): identity, summary tiles, obligations and transactions.
 * Example: normalizeJamaahPaymentDetail({ jamaah: { user_id: 42, nomor_porsi: '123' }, obligations: [] })
 *   → { jamaah: { userId: 42, nomorPorsi: '123', … }, summary: { totalObligation: 0, … }, obligations: [], transactions: [], … }
 */
export const normalizeJamaahPaymentDetail = (payload) => {
  const source = asRecord(payload);
  const base = normalizeSummary(source);
  const jamaahSource = asRecord(pickFirstValue(source.jamaah, source.pilgrim));
  const transactions = normalizeTransactionList(
    pickFirstValue(
      source.transactions,
      source.recentTransactions,
      source.recent_transactions,
    ),
  );

  return {
    jamaah: {
      ...base.jamaah,
      nomorPorsi: toNullableText(
        pickFirstValue(jamaahSource.nomorPorsi, jamaahSource.nomor_porsi),
      ),
    },
    summary: base.totals,
    obligations: normalizeObligationList(
      pickFirstValue(source.obligations, source.obligationList),
    ),
    transactions,
    transactionsTotal: toNumber(
      pickFirstValue(source.transactionsTotal, source.transactions_total),
      transactions.length,
    ),
  };
};

/**
 * Normalize one §6.5 OrganizationTransaction row into the UI shape.
 * Example: normalizeOrganizationRow({ reference_no: 'ORG-1', type: 'expense', amount_idr: 8750000 })
 *   → { referenceNo: 'ORG-1', type: 'expense', direction: 'out', amount: 8750000, status: 'posted', … }
 */
export const normalizeOrganizationRow = (row = {}) => {
  const source = asRecord(row);
  const type = normalizeEnumValue(
    pickFirstValue(source.type, source.transaction_type),
    FINANCE_ORG_TYPE_ALIASES,
  );
  const occurredAt = normalizeTimestamp(
    pickFirstValue(source.occurredAt, source.occurred_at, source.date),
  );
  const relatedSource = asRecord(
    pickFirstValue(source.relatedJamaah, source.related_jamaah),
  );
  const relatedUserId = toNumber(
    pickFirstValue(relatedSource.userId, relatedSource.user_id),
  );
  const relatedFullName = toText(
    pickFirstValue(relatedSource.fullName, relatedSource.full_name),
  );

  return {
    id: toNumber(pickFirstValue(source.id, source.transaction_id)),
    referenceNo: toText(
      pickFirstValue(source.referenceNo, source.reference_no, source.reference),
    ),
    occurredAt,
    date: normalizeEventDate(pickFirstValue(source.date, occurredAt)) || null,
    type,
    description: toText(source.description),
    party: toNullableText(pickFirstValue(source.party, source.party_name)),
    amount: toMoney(pickFirstValue(source.amount, source.amount_idr)),
    direction:
      normalizeEnumValue(
        pickFirstValue(source.direction, source.flow),
        FINANCE_DIRECTION_ALIASES,
      ) || (type === 'expense' ? 'out' : 'in'),
    relatedJamaah:
      relatedUserId > 0 || relatedFullName
        ? { userId: relatedUserId, fullName: relatedFullName }
        : null,
    zone: toText(source.zone),
    status:
      normalizeEnumValue(source.status, FINANCE_TX_STATUS_ALIASES) || 'posted',
    notes: toNullableText(source.notes),
    recordedBy: toNullableText(
      pickFirstValue(source.recordedBy, source.recorded_by, source.actor_name),
    ),
  };
};

/**
 * Defensive OrganizationTransaction list mapping — always returns an array.
 * Example: normalizeOrganizationList('oops') → []
 */
export const normalizeOrganizationList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeOrganizationRow(row));

// ORGANIZATION TOTALS — `balance` MAY BE NEGATIVE, SO IT IS NEVER CLAMPED (§7.4)
const normalizeOrganizationTotals = (payload) => {
  const source = asRecord(payload);
  const totalIncome = toMoney(
    pickFirstValue(source.totalIncome, source.total_income),
  );
  const totalExpense = toMoney(
    pickFirstValue(source.totalExpense, source.total_expense),
  );
  const rawBalance = pickFirstValue(source.balance, source.saldo);

  return {
    totalIncome,
    totalExpense,
    balance:
      rawBalance === undefined || rawBalance === null
        ? totalIncome - totalExpense
        : toMoney(rawBalance),
    transactionCount: toNumber(
      pickFirstValue(source.transactionCount, source.transaction_count),
    ),
  };
};

/**
 * Normalize the organization envelope: unfiltered `summary` + filter-driven `filteredSummary` (§7.4).
 * Example: normalizeOrganizationSummary({ summary: { total_income: 1000, total_expense: 250 } }).summary.balance → 750
 */
export const normalizeOrganizationSummary = (payload) => {
  const source = asRecord(payload);

  return {
    summary: normalizeOrganizationTotals(
      pickFirstValue(
        source.summary,
        source.unfilteredSummary,
        source.unfiltered_summary,
      ),
    ),
    filteredSummary: normalizeOrganizationTotals(
      pickFirstValue(source.filteredSummary, source.filtered_summary),
    ),
  };
};

/**
 * Normalize one §7.5 zone row.
 * Example: normalizeZoneFinanceRow({ zone: 'A', total_income: 85000000, total_expense: 42000000 })
 *   → { zone: 'A', totalIncome: 85000000, totalExpense: 42000000, balance: 43000000, transactionCount: 0 }
 */
export const normalizeZoneFinanceRow = (row = {}) => {
  const source = asRecord(row);

  return { zone: toText(source.zone), ...normalizeOrganizationTotals(source) };
};

/**
 * Defensive zone list mapping — always returns an array, zero-filled rows preserved.
 * Example: normalizeZoneFinanceList(null) → []
 */
export const normalizeZoneFinanceList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeZoneFinanceRow(row));

/**
 * Normalize the zone summary envelope (§7.5): totals plus the chart series.
 * Example: normalizeZoneFinanceSummary({ summary: { zone_count: 6 }, zones: [] })
 *   → { summary: { totalIncome: 0, totalExpense: 0, balance: 0, zoneCount: 6 }, zones: [] }
 */
export const normalizeZoneFinanceSummary = (payload) => {
  const source = asRecord(payload);
  const summarySource = asRecord(source.summary);
  const totals = normalizeOrganizationTotals(summarySource);
  const zones = normalizeZoneFinanceList(
    pickFirstValue(source.zones, source.zoneSummary, source.zone_summary),
  );

  return {
    summary: {
      ...totals,
      zoneCount: toNumber(
        pickFirstValue(summarySource.zoneCount, summarySource.zone_count),
        zones.length,
      ),
    },
    zones,
  };
};

/**
 * Normalize one §6.6 LedgerRow into the UI shape.
 * Example: normalizeLedgerRow({ id: 'ORG-2025-0614-0003', type: 'organization_expense', amount: 8750000 })
 *   → { id: 'ORG-2025-0614-0003', type: 'organization_expense', direction: 'out', status: 'posted', jamaah: null, … }
 */
export const normalizeLedgerRow = (row = {}) => {
  const source = asRecord(row);
  const type = normalizeEnumValue(
    pickFirstValue(source.type, source.ledger_type),
    FINANCE_LEDGER_TYPE_ALIASES,
  );
  const occurredAt = normalizeTimestamp(
    pickFirstValue(source.occurredAt, source.occurred_at, source.date),
  );
  const jamaahSource = asRecord(
    pickFirstValue(source.jamaah, source.relatedJamaah, source.related_jamaah),
  );
  const jamaahId = toNumber(
    pickFirstValue(jamaahSource.userId, jamaahSource.user_id),
  );
  const jamaahName = toText(
    pickFirstValue(jamaahSource.fullName, jamaahSource.full_name),
  );

  return {
    id: toText(
      pickFirstValue(
        source.id,
        source.referenceNo,
        source.reference_no,
        source.reference,
      ),
    ),
    sourceId: toNumber(pickFirstValue(source.sourceId, source.source_id)),
    type,
    occurredAt,
    date: normalizeEventDate(pickFirstValue(source.date, occurredAt)) || null,
    party: toText(pickFirstValue(source.party, source.party_name)),
    zone: toText(source.zone),
    description: toText(source.description),
    direction:
      normalizeEnumValue(
        pickFirstValue(source.direction, source.flow),
        FINANCE_DIRECTION_ALIASES,
      ) || (type === 'organization_expense' ? 'out' : 'in'),
    amount: toMoney(pickFirstValue(source.amount, source.amount_idr)),
    status:
      normalizeEnumValue(source.status, FINANCE_TX_STATUS_ALIASES) || 'posted',
    jamaah:
      jamaahId > 0 || jamaahName
        ? { userId: jamaahId, fullName: jamaahName }
        : null,
    paymentItemName: toNullableText(
      pickFirstValue(source.paymentItemName, source.payment_item_name),
    ),
    notes: toNullableText(source.notes),
    recordedBy: toNullableText(
      pickFirstValue(source.recordedBy, source.recorded_by, source.actor_name),
    ),
  };
};

/**
 * Defensive LedgerRow list mapping — always returns an array.
 * Example: normalizeLedgerList(null) → []
 */
export const normalizeLedgerList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeLedgerRow(row));

// HISTORY TOTALS — `totalJamaahPayment` IS NEVER MERGED WITH ORGANIZATION MONEY (§7.6)
const normalizeHistoryTotals = (payload) => {
  const source = asRecord(payload);

  return {
    totalTransactions: toNumber(
      pickFirstValue(source.totalTransactions, source.total_transactions),
    ),
    totalIncome: toMoney(
      pickFirstValue(source.totalIncome, source.total_income),
    ),
    totalExpense: toMoney(
      pickFirstValue(source.totalExpense, source.total_expense),
    ),
    totalJamaahPayment: toMoney(
      pickFirstValue(source.totalJamaahPayment, source.total_jamaah_payment),
    ),
  };
};

/**
 * Normalize the history envelope: unfiltered `summary` + filter-driven `filteredSummary` (§7.6).
 * Example: normalizeHistorySummary({ summary: { total_transactions: 128 } }).summary.totalTransactions → 128
 */
export const normalizeHistorySummary = (payload) => {
  const source = asRecord(payload);

  return {
    summary: normalizeHistoryTotals(
      pickFirstValue(
        source.summary,
        source.unfilteredSummary,
        source.unfiltered_summary,
      ),
    ),
    filteredSummary: normalizeHistoryTotals(
      pickFirstValue(source.filteredSummary, source.filtered_summary),
    ),
  };
};

// MONTH WINDOW FOR THE OVERVIEW CHART (§7.1): EXACTLY 6 ASCENDING, ZERO-FILLED
const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Normalize `monthlyActivity` into a 6-month ascending window ending at the latest row.
 * Gaps are zero-filled; an empty payload stays [] so the neutral chart state can render.
 * Example: normalizeMonthlyActivity([{ month: '2026-12', income: 5 }])
 *   → [{ month: '2026-07', income: 0, expense: 0 }, …, { month: '2026-12', income: 5, expense: 0 }]
 */
export const normalizeMonthlyActivity = (rows) => {
  const byMonth = new Map();

  (Array.isArray(rows) ? rows : []).forEach((row) => {
    const source = asRecord(row);
    const month = toText(source.month);

    if (!MONTH_KEY_PATTERN.test(month)) return;

    byMonth.set(month, {
      income: toMoney(pickFirstValue(source.income, source.total_income)),
      expense: toMoney(pickFirstValue(source.expense, source.total_expense)),
    });
  });

  if (byMonth.size === 0) return [];

  const monthKeys = [...byMonth.keys()].sort();
  const anchor = monthKeys[monthKeys.length - 1];

  return Array.from({ length: 6 }, (_, index) => {
    const month = shiftMonthKey(anchor, index - 5);
    const entry = byMonth.get(month);

    return {
      month,
      income: entry?.income ?? 0,
      expense: entry?.expense ?? 0,
    };
  });
};

// INDONESIAN MONTH LABELS FOR THE `period` FILTER OPTIONS (NEVER HARDCODED PER PAGE)
const PERIOD_MONTH_LABELS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

/**
 * Human label for a contract `period` value (`YYYY-MM` or `YYYY-Q1`–`YYYY-Q4`).
 * Example: formatFinancePeriodLabel('2026-05') → 'Mei 2026'; formatFinancePeriodLabel('2026-Q3') → 'Triwulan 3 2026'
 */
export const formatFinancePeriodLabel = (period) => {
  const value = toText(period);
  const monthMatch = value.match(/^(\d{4})-(0[1-9]|1[0-2])$/);

  if (monthMatch) {
    const [, year, month] = monthMatch;
    return `${PERIOD_MONTH_LABELS[Number(month) - 1]} ${year}`;
  }

  const quarterMatch = value.match(/^(\d{4})-Q([1-4])$/);

  if (quarterMatch) {
    const [, year, quarter] = quarterMatch;
    return `Triwulan ${quarter} ${year}`;
  }

  return value || '-';
};

/**
 * Selectable `period` values (`YYYY-MM` / `YYYY-Q1`–`YYYY-Q4`) for views whose
 * action returns no `filterOptions` (§7.5). A rolling window is generated from
 * `now` so the list never goes stale the way hardcoded months would; a server
 * period list still wins wherever one exists.
 * Example: buildFinancePeriodOptions({ now: new Date('2026-05-15') })
 *   → ['2026-05', '2026-04', …, '2025-06', '2026-Q2', '2026-Q1', …]
 */
export const buildFinancePeriodOptions = ({
  now = new Date(),
  months = 12,
  quarters = 4,
} = {}) => {
  const reference = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(reference.getTime())) return [];

  const baseYear = reference.getFullYear();
  const baseMonthIndex = reference.getMonth();

  const monthOptions = Array.from({ length: months }, (_, offset) => {
    const cursor = new Date(baseYear, baseMonthIndex - offset, 1);
    const month = String(cursor.getMonth() + 1).padStart(2, '0');
    return `${cursor.getFullYear()}-${month}`;
  });

  const quarterOptions = [];

  for (let offset = 0; offset < quarters; offset += 1) {
    const cursor = new Date(baseYear, baseMonthIndex - offset * 3, 1);
    const key = `${cursor.getFullYear()}-Q${Math.floor(cursor.getMonth() / 3) + 1}`;

    if (!quarterOptions.includes(key)) quarterOptions.push(key);
  }

  return [...monthOptions, ...quarterOptions];
};

/**
 * Read-only detail rows for the design 02 organization detail modal.
 * Every field already exists on the row, so no extra request is made. Labels are
 * Indonesian; empty optional fields stay '-' so the modal never renders undefined.
 * Example: getOrganizationDetailRows(row) → [{ label: 'Tanggal', value: '14 Mei 2025', badge: null }, …]
 */
export const getOrganizationDetailRows = (row = {}) => {
  const source = asRecord(row);
  const typeMeta = getOrganizationTypeMeta(source.type);
  const statusMeta = getAdminTransactionStatusMeta(source.status);
  const relatedJamaah = asRecord(source.relatedJamaah);
  const relatedName = toText(
    pickFirstValue(relatedJamaah.fullName, relatedJamaah.full_name),
  );
  const relatedId = toNumber(
    pickFirstValue(relatedJamaah.userId, relatedJamaah.user_id),
  );

  const rows = [
    {
      label: 'Tanggal',
      value: formatShortDate(
        pickFirstValue(source.date, source.occurredAt, source.occurred_at),
      ),
    },
    {
      label: 'Referensi',
      value: toText(
        pickFirstValue(source.referenceNo, source.reference_no),
        '-',
      ),
    },
    { label: 'Deskripsi', value: toText(source.description, '-') },
    {
      label: 'Pihak',
      value: toText(pickFirstValue(source.party, source.party_name), '-'),
    },
    { label: 'Tipe Transaksi', value: typeMeta.label },
    {
      label: 'Zona',
      value: source.zone ? `Zona ${toText(source.zone)}` : '-',
    },
    {
      label: 'Nominal',
      value: formatSignedIDR(source.direction, source.amount),
    },
    { label: 'Status', value: statusMeta.label },
  ];

  // THE LINKED JAMAAH ROW ONLY APPEARS WHEN THE TRANSACTION ACTUALLY HAS ONE
  if (relatedName || relatedId > 0) {
    rows.push({
      label: 'Jamaah Terkait',
      value: relatedName || `ID ${relatedId}`,
    });
  }

  rows.push(
    { label: 'Catatan', value: toText(source.notes, '-') },
    {
      label: 'Dicatat Oleh',
      value: toText(pickFirstValue(source.recordedBy, source.recorded_by), '-'),
    },
  );

  return rows.map((entry) => ({ ...entry, badge: null }));
};

/**
 * Read-only detail rows for the design 05 ledger detail modal.
 *
 * §7.6 has no separate detail action and the row already carries every field, so
 * this maps the normalized row only — no extra request. Labels are Indonesian;
 * optional values fall back to '-' so the modal never renders `undefined`.
 * `totalJamaahPayment` is not involved here: the modal describes a single row,
 * never a sum of organisation and pilgrim money.
 *
 * Example: getLedgerDetailRows(row) → [{ label: 'Tanggal', value: '14 Mei 2025', badge: null }, …]
 */
export const getLedgerDetailRows = (row = {}) => {
  const source = asRecord(row);
  const typeMeta = getLedgerTypeMeta(source.type);
  const directionMeta = getLedgerDirectionMeta(source.direction);
  const statusMeta = getAdminTransactionStatusMeta(source.status);
  const jamaahSource = asRecord(source.jamaah);
  const jamaahName = toText(
    pickFirstValue(jamaahSource.fullName, jamaahSource.full_name),
  );
  const jamaahId = toNumber(
    pickFirstValue(jamaahSource.userId, jamaahSource.user_id),
  );

  const rows = [
    {
      label: 'Tanggal',
      value: formatShortDate(
        pickFirstValue(source.date, source.occurredAt, source.occurred_at),
      ),
    },
    {
      label: 'Referensi',
      value: toText(
        pickFirstValue(source.id, source.referenceNo, source.reference_no),
        '-',
      ),
    },
    { label: 'Tipe Transaksi', value: typeMeta.label },
    { label: 'Arah', value: directionMeta.label },
    {
      label: 'Nominal',
      value: formatSignedIDR(source.direction, source.amount),
    },
    { label: 'Status', value: statusMeta.label },
    {
      label: 'Pihak',
      value: toText(pickFirstValue(source.party, source.party_name), '-'),
    },
    {
      label: 'Zona',
      value: source.zone ? `Zona ${toText(source.zone)}` : '-',
    },
  ];

  // THE LINKED JAMAHA ROW ONLY APPEARS WHEN THE TRANSACTION ACTUALLY HAS ONE
  if (jamaahName || jamaahId > 0) {
    rows.push({ label: 'Jamaah', value: jamaahName || `ID ${jamaahId}` });
  }

  rows.push(
    {
      label: 'Item Pembayaran',
      value: toText(
        pickFirstValue(source.paymentItemName, source.payment_item_name),
        '-',
      ),
    },
    { label: 'Keterangan', value: toText(source.description, '-') },
    { label: 'Catatan', value: toText(source.notes, '-') },
    {
      label: 'Dicatat Oleh',
      value: toText(pickFirstValue(source.recordedBy, source.recorded_by), '-'),
    },
  );

  return rows.map((entry) => ({ ...entry, badge: null }));
};

/**
 * Keep the Admin/Leader transaction enum on a normalized detail row; the shared
 * Jamaah normalizer only knows `verified`/`pending`/`rejected` and would collapse
 * `posted` into `pending`.
 * Example: normalizeAdminTransactionStatus('posted') → 'posted'; 'unknown' → 'pending'
 */
export const normalizeAdminTransactionStatus = (status) => {
  const key = String(status ?? '')
    .trim()
    .toLowerCase();

  return ADMIN_TRANSACTION_STATUS_META[key] ? key : 'pending';
};

/* ---------------------------------------------------------------------------
 * ADMIN-ONLY FINANCE — SUB-PHASE 1.3 HELPERS (APPEND-ONLY)
 * Contract: docs/finance-simak/admin_only/documents/api-contract.md (§6 enums,
 * §7 shared objects, §13 error catalogue). Every export below is new; the
 * exports above keep their exact behavior.
 * ------------------------------------------------------------------------- */

// CONTRACT §6 — BADGE META. TONES AND ICON KEYS REUSE THE EXISTING TOKENS.
const PAYMENT_ITEM_STATUS_META = {
  active: { label: 'Aktif', toneClass: TONE_CLASS.emerald, iconKey: 'check' },
  inactive: {
    label: 'Tidak Aktif',
    toneClass: TONE_CLASS.rose,
    iconKey: 'close',
  },
};

const PAYMENT_ITEM_STATUS_FALLBACK = {
  label: 'Tidak Aktif',
  toneClass: TONE_CLASS.slate,
  iconKey: 'close',
};

// CONTRACT §6.1 — AUDIT ACTION LABELS (READY TO RENDER INDONESIAN)
const AUDIT_ACTION_META = {
  // --- POSITIF GROUP ---
  create: {
    label: 'Pembuatan',
    toneClass: TONE_CLASS.emerald,
    iconKey: 'check',
  },
  reactivate: {
    label: 'Pengaktifan',
    toneClass: TONE_CLASS.emerald,
    iconKey: 'check',
  },
  verify: {
    label: 'Verifikasi',
    toneClass: TONE_CLASS.sky,
    iconKey: 'check',
  },

  // --- GROUP CHANGES ---
  update: {
    label: 'Pembaruan',
    toneClass: TONE_CLASS.indigo,
    iconKey: 'edit',
  },
  correct: {
    label: 'Koreksi',
    toneClass: TONE_CLASS.amber,
    iconKey: 'edit',
  },
  manual_override: {
    label: 'Manual Override',
    toneClass: TONE_CLASS.orange,
    iconKey: 'alert',
  },

  // ---  NEGATIVE / REJECT GROUP ---
  deactivate: {
    label: 'Penonaktifan',
    toneClass: TONE_CLASS.violet,
    iconKey: 'close',
  },
  reject: {
    label: 'Penolakan',
    toneClass: TONE_CLASS.rose,
    iconKey: 'close',
  },
  void: {
    label: 'Pembatalan Transaksi',
    toneClass: TONE_CLASS.rose,
    iconKey: 'close',
  },
};

const AUDIT_ACTION_FALLBACK = {
  label: 'Aktivitas Lain',
  toneClass: TONE_CLASS.slate,
  iconKey: 'clock',
};

// CONTRACT §6.2 — AUDIT ENTITY LABELS
const AUDIT_ENTITY_META = {
  payment_item: {
    label: 'Pos Tagihan',
    toneClass: TONE_CLASS.emerald,
    iconKey: 'user',
  },
  jamaah_payment: {
    label: 'Pembayaran Jamaah',
    toneClass: TONE_CLASS.emerald,
    iconKey: 'in',
  },
  jamaah_obligation: {
    label: 'Kewajiban Jamaah',
    toneClass: TONE_CLASS.amber,
    iconKey: 'alert',
  },
  organization_transaction: {
    label: 'Kas Organisasi',
    toneClass: TONE_CLASS.slate,
    iconKey: 'out',
  },
};

const AUDIT_ENTITY_FALLBACK = {
  label: 'Entitas Lain',
  toneClass: TONE_CLASS.slate,
  iconKey: 'clock',
};

// PAYMENT CURRENCY — `SAR` ROWS CARRY THE FROZEN FX PAIR
const CURRENCY_META = {
  IDR: { label: 'IDR', toneClass: TONE_CLASS.emerald, iconKey: 'in' },
  SAR: { label: 'SAR', toneClass: TONE_CLASS.amber, iconKey: 'out' },
};

const CURRENCY_FALLBACK = {
  label: 'IDR',
  toneClass: TONE_CLASS.slate,
  iconKey: 'in',
};

// ENUM ALIASES — TOLERATE camelCase / snake_case / kebab-case PAYLOADS
const PAYMENT_ITEM_STATUS_ALIASES = buildEnumAliases(['active', 'inactive']);

const AUDIT_ACTION_ALIASES = buildEnumAliases([
  'create',
  'update',
  'correct',
  'manual_override',
  'deactivate',
  'reactivate',
  'verify',
  'reject',
  'void',
]);

const AUDIT_ENTITY_ALIASES = buildEnumAliases([
  'payment_item',
  'jamaah_payment',
  'jamaah_obligation',
  'organization_transaction',
]);

const CURRENCY_ALIASES = { idr: 'IDR', sar: 'SAR' };

// OBJECT FIELDS MUST STAY `null` (NOT `{}`) SO `beforeValues` READS AS "NO SNAPSHOT"
const toNullableRecord = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : null;

const toTextArray = (value) =>
  (Array.isArray(value) ? value : [])
    .map((entry) => toText(entry))
    .filter(Boolean);

/**
 * Payment item status label + badge tone + icon key (§6).
 * Example: getFinancePaymentItemStatusMeta(false) → { label: 'Tidak Aktif', toneClass: '…', iconKey: 'close' }
 */
export const getFinancePaymentItemStatusMeta = (isActive) => {
  const textKey = normalizeEnumValue(isActive, PAYMENT_ITEM_STATUS_ALIASES);
  const key = textKey || (toBoolean(isActive) ? 'active' : 'inactive');

  return PAYMENT_ITEM_STATUS_META[key] ?? PAYMENT_ITEM_STATUS_FALLBACK;
};

/**
 * Audit action label + badge tone + icon key (§6.1).
 * Example: getFinanceAuditActionMeta('manual_override') → { label: 'Manual Override', toneClass: '…', iconKey: 'alert' }
 */
export const getFinanceAuditActionMeta = (actionType) => {
  const key = normalizeEnumValue(actionType, AUDIT_ACTION_ALIASES);

  return AUDIT_ACTION_META[key] ?? AUDIT_ACTION_FALLBACK;
};

/**
 * Audit entity label + badge tone + icon key (§6.2).
 * Example: getFinanceAuditEntityMeta('organization_transaction') → { label: 'Kas Organisasi', toneClass: '…', iconKey: 'out' }
 */
export const getFinanceAuditEntityMeta = (entityType) => {
  const key = normalizeEnumValue(entityType, AUDIT_ENTITY_ALIASES);

  return AUDIT_ENTITY_META[key] ?? AUDIT_ENTITY_FALLBACK;
};

/**
 * Payment currency label + badge tone + icon key (§10.1).
 * Example: getFinanceCurrencyMeta('sar') → { label: 'SAR', toneClass: '…', iconKey: 'out' }
 */
export const getFinanceCurrencyMeta = (currency) => {
  const key = normalizeEnumValue(currency, CURRENCY_ALIASES);

  return CURRENCY_META[key] ?? CURRENCY_FALLBACK;
};

/**
 * Map one §7.1 PaymentItem (camelCase or snake_case) into the UI shape.
 * Example: normalizePaymentItem({ is_active: 0, amount_idr: 150000 }) → { isActive: false, amount: 150000, … }
 */
export const normalizePaymentItem = (row = {}) => {
  const source = asRecord(row);

  return {
    id: toNumber(pickFirstValue(source.id, source.itemId, source.item_id)),
    name: toText(source.name),
    description: toNullableText(source.description),
    category: normalizeEnumValue(source.category, CATEGORY_ALIASES),
    amount: toMoney(pickFirstValue(source.amount, source.amount_idr)),
    isActive: toBoolean(
      pickFirstValue(source.isActive, source.is_active, false),
    ),
    createdAt: normalizeTimestamp(
      pickFirstValue(source.createdAt, source.created_at),
    ),
    updatedAt: normalizeTimestamp(
      pickFirstValue(source.updatedAt, source.updated_at),
    ),
  };
};

/**
 * Defensive PaymentItem list mapping — always returns an array.
 * Example: normalizePaymentItemList(null) → []
 */
export const normalizePaymentItemList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizePaymentItem(row));

/**
 * Normalize the §8.1 payment item `summary` block.
 * Example: normalizePaymentItemSummary({ category_counts: { holy_land_payment: 4 } }).categoryCounts.holyLandPayment → 4
 */
export const normalizePaymentItemSummary = (payload) => {
  const source = asRecord(payload);
  const counts = asRecord(
    pickFirstValue(source.categoryCounts, source.category_counts),
  );

  return {
    totalItems: toNumber(pickFirstValue(source.totalItems, source.total_items)),
    activeItems: toNumber(
      pickFirstValue(source.activeItems, source.active_items),
    ),
    inactiveItems: toNumber(
      pickFirstValue(source.inactiveItems, source.inactive_items),
    ),
    categoryCounts: {
      pilgrimPayment: toNumber(
        pickFirstValue(counts.pilgrimPayment, counts.pilgrim_payment),
      ),
      holyLandPayment: toNumber(
        pickFirstValue(counts.holyLandPayment, counts.holy_land_payment),
      ),
    },
  };
};

/**
 * Map one §7.3 HolyLandTransaction into the UI shape.
 * `status` is the owning obligation status; `paymentStatus` is the ledger state.
 * Example: normalizeHolyLandTransaction({ original_currency: 'SAR', original_amount: 869.12 }) → { originalCurrency: 'SAR', originalAmount: 869.12, … }
 */
export const normalizeHolyLandTransaction = (row = {}) => {
  const source = asRecord(row);
  const jamaahSource = asRecord(pickFirstValue(source.jamaah, source.pilgrim));
  const originalCurrency = toNullableText(
    pickFirstValue(source.originalCurrency, source.original_currency),
  );
  const hasForeignAmount = Boolean(
    originalCurrency && originalCurrency !== 'IDR',
  );
  const paidAt = normalizeTimestamp(
    pickFirstValue(source.paidAt, source.paid_at),
  );
  const rawRateDate = pickFirstValue(
    source.exchangeRateDate,
    source.exchange_rate_date,
  );
  const rawOriginalAmount = pickFirstValue(
    source.originalAmount,
    source.original_amount,
  );
  const rawExchangeRate = pickFirstValue(
    source.exchangeRate,
    source.exchange_rate,
  );
  const originalAmount = hasForeignAmount
    ? toNullableNumber(rawOriginalAmount)
    : null;
  const exchangeRate = hasForeignAmount
    ? toNullableNumber(rawExchangeRate)
    : null;
  const exchangeRateDate = hasForeignAmount
    ? normalizeEventDate(rawRateDate) || null
    : null;

  return {
    id: toNumber(pickFirstValue(source.id, source.transaction_id)),
    referenceNo: toText(
      pickFirstValue(source.referenceNo, source.reference_no, source.reference),
    ),
    obligationId: toNumber(
      pickFirstValue(source.obligationId, source.obligation_id),
    ),
    paidAt,
    date: normalizeEventDate(pickFirstValue(source.date, paidAt)) || null,
    jamaah: {
      userId: toNumber(
        pickFirstValue(jamaahSource.userId, jamaahSource.user_id),
      ),
      fullName: toText(
        pickFirstValue(jamaahSource.fullName, jamaahSource.full_name),
      ),
    },
    zone: toNullableText(source.zone),
    paymentItemId: toNumber(
      pickFirstValue(source.paymentItemId, source.payment_item_id),
    ),
    paymentItemName: toText(
      pickFirstValue(source.paymentItemName, source.payment_item_name),
    ),
    category: normalizeEnumValue(
      pickFirstValue(source.category, source.item_category),
      CATEGORY_ALIASES,
    ),
    amount: toMoney(
      pickFirstValue(source.amount, source.amount_idr, source.credited_amount),
    ),
    currency: toText(source.currency, 'IDR'),
    originalCurrency: hasForeignAmount ? originalCurrency : null,
    originalAmount,
    exchangeRate,
    exchangeRateDate,
    method: toNullableText(source.method),
    status:
      normalizeEnumValue(
        pickFirstValue(source.status, source.obligation_status),
        OBLIGATION_STATUS_ALIASES,
      ) || 'unpaid',
    paymentStatus:
      normalizeEnumValue(
        pickFirstValue(source.paymentStatus, source.payment_status),
        FINANCE_TX_STATUS_ALIASES,
      ) || 'posted',
    notes: toNullableText(source.notes),
    recordedBy: toNullableText(
      pickFirstValue(source.recordedBy, source.recorded_by, source.actor_name),
    ),
  };
};

/**
 * Defensive HolyLandTransaction list mapping — always returns an array.
 * Example: normalizeHolyLandTransactionList('oops') → []
 */
export const normalizeHolyLandTransactionList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeHolyLandTransaction(row));

/**
 * Map one §7.4 HolyLandObligation into the UI shape (reuses `normalizeObligation`).
 * Example: normalizeHolyLandObligation({ obligation_id: 501, payment_item_name: 'Tenda' })
 *   → { obligationId: 501, paymentItemName: 'Tenda', paidAmount: 0, remainingAmount: 0, … }
 */
export const normalizeHolyLandObligation = (row = {}) => {
  const source = asRecord(row);
  const base = normalizeObligation(source);
  const jamaahSource = asRecord(pickFirstValue(source.jamaah, source.pilgrim));
  // MANUAL OVERRIDE IS NOT PART OF `normalizeObligation`; KEEP IT ON THE ROW SO
  // THE REPORT CAN EXPLAIN WHY A STATUS DIFFERS FROM THE PAID AMOUNT (FR-17/18)
  const override = getHolyLandObligationOverrideMeta(source);

  return {
    obligationId: toNumber(
      pickFirstValue(source.obligationId, source.obligation_id, base.id),
    ),
    jamaah: {
      userId: toNumber(
        pickFirstValue(jamaahSource.userId, jamaahSource.user_id),
      ),
      fullName: toText(
        pickFirstValue(jamaahSource.fullName, jamaahSource.full_name),
      ),
    },
    zone: toNullableText(source.zone),
    batch: toNullableText(pickFirstValue(source.batch, source.kloter)),
    paymentItemId: base.paymentItemId,
    paymentItemName: base.name,
    amount: base.amount,
    paidAmount: base.paidAmount,
    remainingAmount: base.remainingAmount,
    status: base.status,
    dueDate: base.dueDate,
    lastPaymentAt: base.lastPaymentAt,
    isManualOverride: override.isManualOverride,
    statusNote: override.statusNote,
  };
};

/**
 * Defensive HolyLandObligation list mapping — always returns an array.
 * Example: normalizeHolyLandObligationList(null) → []
 */
export const normalizeHolyLandObligationList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeHolyLandObligation(row));

/**
 * Normalize the §9.1 Tanah Suci `summary` block (unfiltered within caller scope).
 * Example: normalizeHolyLandSummary({ total_paid: 492450000, paid_percentage: 71.9 })
 *   → { totalPaid: 492450000, paidPercentage: 71.9, jamaahCount: 0, … }
 */
export const normalizeHolyLandSummary = (payload) => {
  const source = asRecord(payload);

  return {
    totalObligation: toMoney(
      pickFirstValue(source.totalObligation, source.total_obligation),
    ),
    totalPaid: toMoney(pickFirstValue(source.totalPaid, source.total_paid)),
    totalOutstanding: toMoney(
      pickFirstValue(source.totalOutstanding, source.total_outstanding),
    ),
    paidPercentage: toNumber(
      pickFirstValue(source.paidPercentage, source.paid_percentage),
    ),
    jamaahCount: toNumber(
      pickFirstValue(source.jamaahCount, source.jamaah_count),
    ),
    transactionCount: toNumber(
      pickFirstValue(source.transactionCount, source.transaction_count),
    ),
  };
};

// ONE OBLIGATION STATUS BUCKET (§9.1 `statusBreakdown.paid` / `.partial` / `.unpaid`)
const normalizeStatusBucket = (payload) => {
  const source = asRecord(payload);

  return {
    count: toNumber(source.count),
    percentage: toNumber(pickFirstValue(source.percentage, source.percent)),
  };
};

/**
 * Normalize the §9.1 `statusBreakdown` block (computed over obligations, not transactions).
 * Example: normalizeHolyLandStatusBreakdown({ total_obligations: 340, paid: { count: 198, percentage: 58.2 } })
 *   → { totalObligations: 340, paid: { count: 198, percentage: 58.2 }, partial: { count: 0, percentage: 0 }, … }
 */
export const normalizeHolyLandStatusBreakdown = (payload) => {
  const source = asRecord(payload);

  return {
    totalObligations: toNumber(
      pickFirstValue(source.totalObligations, source.total_obligations),
    ),
    paid: normalizeStatusBucket(source.paid),
    partial: normalizeStatusBucket(source.partial),
    unpaid: normalizeStatusBucket(source.unpaid),
  };
};

/**
 * Map one §7.5 FinanceAuditLogRow into the UI shape.
 * Example: normalizeAuditLogRow({ actor: { full_name: 'Ahmad' }, changed_keys: ['amount'] })
 *   → { actor: { fullName: 'Ahmad', … }, changedKeys: ['amount'], beforeValues: null, … }
 */
export const normalizeAuditLogRow = (row = {}) => {
  const source = asRecord(row);
  const actorSource = asRecord(source.actor);
  const actionType = normalizeEnumValue(
    pickFirstValue(source.actionType, source.action_type),
    AUDIT_ACTION_ALIASES,
  );
  const entityType = normalizeEnumValue(
    pickFirstValue(source.entityType, source.entity_type),
    AUDIT_ENTITY_ALIASES,
  );
  const occurredAt = normalizeTimestamp(
    pickFirstValue(source.occurredAt, source.occurred_at),
  );
  const zone = toNullableText(source.zone);

  return {
    id: toNumber(source.id),
    occurredAt,
    date: normalizeEventDate(pickFirstValue(source.date, occurredAt)) || null,
    actor: {
      userId: toNumber(pickFirstValue(actorSource.userId, actorSource.user_id)),
      fullName: toText(
        pickFirstValue(
          actorSource.fullName,
          actorSource.full_name,
          source.actor_name,
        ),
      ),
      role: toText(actorSource.role).toLowerCase(),
    },
    actionType,
    actionLabel: toText(
      pickFirstValue(source.actionLabel, source.action_label),
      getFinanceAuditActionMeta(actionType).label,
    ),
    entityType,
    entityLabel: toText(
      pickFirstValue(source.entityLabel, source.entity_label),
      getFinanceAuditEntityMeta(entityType).label,
    ),
    entityId: toNumber(pickFirstValue(source.entityId, source.entity_id)),
    referenceNo: toNullableText(
      pickFirstValue(source.referenceNo, source.reference_no),
    ),
    zone,
    zoneLabel: toText(
      pickFirstValue(source.zoneLabel, source.zone_label),
      zone ? `Zona ${zone}` : 'Global',
    ),
    beforeValues: toNullableRecord(
      pickFirstValue(source.beforeValues, source.before_values),
    ),
    afterValues: toNullableRecord(
      pickFirstValue(source.afterValues, source.after_values),
    ),
    changedKeys: toTextArray(
      pickFirstValue(source.changedKeys, source.changed_keys),
    ),
    note: toNullableText(source.note),
  };
};

/**
 * Defensive FinanceAuditLogRow list mapping — always returns an array.
 * Example: normalizeAuditLogList(null) → []
 */
export const normalizeAuditLogList = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => normalizeAuditLogRow(row));

/**
 * Normalize the §11.1 audit `summary` block (it follows the active filters).
 * Example: normalizeAuditSummary({ total_activities: 12, entity_type_count: 4 })
 *   → { totalActivities: 12, todayActivities: 0, changeActivities: 0, entityTypeCount: 4 }
 */
export const normalizeAuditSummary = (payload) => {
  const source = asRecord(payload);

  return {
    totalActivities: toNumber(
      pickFirstValue(source.totalActivities, source.total_activities),
    ),
    todayActivities: toNumber(
      pickFirstValue(source.todayActivities, source.today_activities),
    ),
    changeActivities: toNumber(
      pickFirstValue(source.changeActivities, source.change_activities),
    ),
    entityTypeCount: toNumber(
      pickFirstValue(source.entityTypeCount, source.entity_type_count),
    ),
  };
};

/**
 * Normalize the `data` block of any Phase 2 mutation (§10) into the UI shape.
 * The jamaah transaction keeps the Admin ledger enum (`posted`) instead of
 * collapsing into the Jamaah `verified`/`pending`/`rejected` width.
 * Example: normalizeFinanceMutationResult({ audit_id: 202, obligation: { paid_amount: 0 } })
 *   → { auditId: 202, item: null, transaction: null, obligation: { paidAmount: 0, … }, … }
 */
export const normalizeFinanceMutationResult = (payload) => {
  const source = asRecord(payload);
  const itemSource = pickFirstValue(
    source.item,
    source.paymentItem,
    source.payment_item,
  );
  const transactionSource = asRecord(source.transaction);
  const obligationSource = pickFirstValue(
    source.obligation,
    source.obligationSummary,
    source.obligation_summary,
  );
  const assignmentSource = asRecord(source.assignment);
  const impactSource = asRecord(
    pickFirstValue(source.obligationImpact, source.obligation_impact),
  );
  const obligationRecord = toNullableRecord(obligationSource);
  const hasTransaction = Object.keys(transactionSource).length > 0;
  const isOrganizationRow = Boolean(
    pickFirstValue(
      transactionSource.type,
      transactionSource.direction,
      transactionSource.occurredAt,
      transactionSource.occurred_at,
    ),
  );

  let transaction = null;

  if (hasTransaction) {
    transaction = isOrganizationRow
      ? normalizeOrganizationRow(transactionSource)
      : normalizeTransaction(transactionSource);

    // THE MUTATION RESPONSE USES THE ADMIN LEDGER ENUM (`posted`), NOT `verified`
    transaction.status = normalizeAdminTransactionStatus(
      pickFirstValue(
        transactionSource.status,
        transactionSource.transaction_status,
      ),
    );
  }

  return {
    auditId: toNumber(pickFirstValue(source.auditId, source.audit_id)),
    item: itemSource ? normalizePaymentItem(itemSource) : null,
    transaction,
    obligation: obligationRecord ? normalizeObligation(obligationRecord) : null,
    assignment: {
      assignedCount: toNumber(
        pickFirstValue(
          assignmentSource.assignedCount,
          assignmentSource.assigned_count,
        ),
      ),
      skippedCount: toNumber(
        pickFirstValue(
          assignmentSource.skippedCount,
          assignmentSource.skipped_count,
        ),
      ),
    },
    obligationImpact: {
      updatedCount: toNumber(
        pickFirstValue(impactSource.updatedCount, impactSource.updated_count),
      ),
      preservedCount: toNumber(
        pickFirstValue(
          impactSource.preservedCount,
          impactSource.preserved_count,
        ),
      ),
    },
  };
};

// DISPLAY-ONLY FORMATTER FOR ONE AUDIT SNAPSHOT VALUE
const AUDIT_STATUS_LABELS = {
  paid: 'Lunas',
  partial: 'Dibayar Sebagian',
  unpaid: 'Belum Lunas',
  posted: 'Berhasil',
  pending: 'Menunggu',
  corrected: 'Dikoreksi',
  cancelled: 'Dibatalkan',
  active: 'Aktif',
  inactive: 'Tidak Aktif',
};

const formatAuditValue = (key, value) => {
  if (value === null || value === undefined || value === '') return '-';

  switch (key) {
  case 'amount':
    return formatIDR(value);
  case 'originalAmount':
    return formatSarAmount(value);
  case 'exchangeRate':
    return formatNumberID(value);
  case 'paidAt':
  case 'occurredAt':
    return formatDateTimeWib(value);
  case 'date':
  case 'exchangeRateDate':
    return formatShortDate(value);
  case 'isActive':
    return toBoolean(value) ? 'Ya' : 'Tidak';
  case 'category':
    return getCategoryMeta(value).label;
  case 'type':
    return getOrganizationTypeMeta(value).label;
  case 'relatedUserId':
  case 'obligationId':
  case 'userId':
    return formatNumberID(value);
  case 'status':
    return AUDIT_STATUS_LABELS[toText(value).toLowerCase()] ?? toText(value);
  default:
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'object') return JSON.stringify(value);

    return String(value);
  }
};

// CANONICAL AUDIT FIELD LABELS — UNKNOWN KEYS FALL BACK TO THE RAW KEY (§7.5)
const FINANCE_AUDIT_FIELD_LABELS = {
  name: 'Nama',
  description: 'Deskripsi',
  category: 'Kategori',
  amount: 'Nominal',
  isActive: 'Status Aktif',
  status: 'Status',
  statusNote: 'Catatan Status',
  paidAt: 'Tanggal Bayar',
  currency: 'Mata Uang',
  originalCurrency: 'Mata Uang Asal',
  originalAmount: 'Nominal Asal',
  exchangeRate: 'Kurs',
  exchangeRateDate: 'Tanggal Kurs',
  method: 'Metode',
  notes: 'Catatan',
  zone: 'Zona',
  type: 'Tipe',
  party: 'Pihak',
  relatedUserId: 'Jamaah Terkait',
  occurredAt: 'Tanggal Transaksi',
  obligationId: 'Kewajiban',
  userId: 'Jamaah',
};

/**
 * Before/after diff rows for the Design 03 audit diff modal (§7.5).
 * Keys come from `changedKeys`; an empty `changedKeys` falls back to the union of
 * the two snapshots so metadata-only changes still render unchanged values.
 * Example: buildFinanceAuditDiff(row) → [{ key: 'amount', label: 'Nominal', before: 'Rp 150.000', after: 'Rp 175.000', isChanged: true }]
 */
export const buildFinanceAuditDiff = (row = {}) => {
  const auditRow = normalizeAuditLogRow(row);
  const before = auditRow.beforeValues ?? {};
  const after = auditRow.afterValues ?? {};
  const changedKeys = auditRow.changedKeys;
  const keys =
    changedKeys.length > 0 ? changedKeys : Object.keys({ ...before, ...after });

  return keys.map((key) => {
    const beforeValue = before[key] ?? null;
    const afterValue = after[key] ?? null;

    return {
      key,
      label: FINANCE_AUDIT_FIELD_LABELS[key] ?? key,
      before: formatAuditValue(key, beforeValue),
      after: formatAuditValue(key, afterValue),
      isChanged:
        changedKeys.length > 0
          ? changedKeys.includes(key)
          : String(beforeValue) !== String(afterValue),
    };
  });
};

/**
 * Read-only detail rows for the Payment Item detail modal (§8.1).
 * Example: getPaymentItemDetailRows(item) → [{ label: 'Nama Item', value: 'Syal SIMAK', badge: null }, …]
 */
export const getPaymentItemDetailRows = (item = {}) => {
  const row = normalizePaymentItem(item);
  const categoryMeta = getCategoryMeta(row.category);
  const statusMeta = getFinancePaymentItemStatusMeta(row.isActive);

  return [
    { label: 'Nama Item', value: toText(row.name, '-') },
    { label: 'Kategori', value: categoryMeta.label },
    { label: 'Nominal', value: formatIDR(row.amount) },
    { label: 'Status', value: statusMeta.label },
    { label: 'Deskripsi', value: toText(row.description, '-') },
    { label: 'Dibuat', value: formatShortDate(row.createdAt) },
    { label: 'Diperbarui', value: formatShortDate(row.updatedAt) },
  ].map((entry) => ({ ...entry, badge: null }));
};

/**
 * Read-only detail rows for the Tanah Suci transaction detail modal (§7.3).
 * Example: getHolyLandTransactionDetailRows(row) → [{ label: 'Tanggal', value: '18 Mei 2025', badge: null }, …]
 */
export const getHolyLandTransactionDetailRows = (row = {}) => {
  const transaction = normalizeHolyLandTransaction(row);
  const statusMeta = getObligationStatusMeta(transaction.status);
  const paymentStatusMeta = getAdminTransactionStatusMeta(
    transaction.paymentStatus,
  );
  const jamaahName = transaction.jamaah.fullName;
  const hasForeignAmount = Boolean(transaction.originalCurrency);
  const rateDateLabel = transaction.exchangeRateDate
    ? formatShortDate(transaction.exchangeRateDate)
    : '-';

  const rows = [
    { label: 'Tanggal', value: formatShortDate(transaction.date) },
    {
      label: 'Referensi',
      value: toText(transaction.referenceNo, '-'),
    },
    {
      label: 'Jamaah',
      value: jamaahName || `ID ${transaction.jamaah.userId}`,
    },
    {
      label: 'Zona',
      value: transaction.zone ? `Zona ${transaction.zone}` : '-',
    },
    {
      label: 'Item Pembayaran',
      value: toText(transaction.paymentItemName, '-'),
    },
    { label: 'Kategori', value: getCategoryMeta(transaction.category).label },
    { label: 'Nominal', value: formatIDR(transaction.amount) },
  ];

  // THE FX PAIR ONLY RENDERS FOR A FOREIGN PAYMENT (IDR ROWS KEEP IT HIDDEN)
  if (hasForeignAmount) {
    rows.push({
      label: 'Nominal Asal',
      value: `${formatSarAmount(transaction.originalAmount)} ≈ ${formatIDR(transaction.amount)}`,
    });
    rows.push({
      label: 'Kurs',
      value: `${formatNumberID(transaction.exchangeRate)} (${rateDateLabel})`,
    });
  }

  rows.push(
    { label: 'Metode', value: toText(transaction.method, '-') },
    { label: 'Status Kewajiban', value: statusMeta.label },
    { label: 'Status Pembayaran', value: paymentStatusMeta.label },
    { label: 'Catatan', value: toText(transaction.notes, '-') },
    { label: 'Dicatat Oleh', value: toText(transaction.recordedBy, '-') },
  );

  return rows.map((entry) => ({ ...entry, badge: null }));
};

/**
 * Read-only detail rows for the Tanah Suci obligation detail modal (§7.4).
 * Example: getHolyLandObligationDetailRows(row) → [{ label: 'Total Kewajiban', value: 'Rp 8.500.000', badge: null }, …]
 */
export const getHolyLandObligationDetailRows = (row = {}) => {
  const obligation = normalizeHolyLandObligation(row);
  const statusMeta = getObligationStatusMeta(obligation.status);
  const jamaahName = obligation.jamaah.fullName;

  return [
    {
      label: 'Jamaah',
      value: jamaahName || `ID ${obligation.jamaah.userId}`,
    },
    {
      label: 'Zona',
      value: obligation.zone ? `Zona ${obligation.zone}` : '-',
    },
    { label: 'Kloter', value: toText(obligation.batch, '-') },
    {
      label: 'Item Pembayaran',
      value: toText(obligation.paymentItemName, '-'),
    },
    { label: 'Total Kewajiban', value: formatIDR(obligation.amount) },
    { label: 'Terbayar', value: formatIDR(obligation.paidAmount) },
    { label: 'Sisa Kewajiban', value: formatIDR(obligation.remainingAmount) },
    { label: 'Status', value: statusMeta.label },
    { label: 'Jatuh Tempo', value: formatShortDate(obligation.dueDate) },
    {
      label: 'Pembayaran Terakhir',
      value: formatDateTimeWib(obligation.lastPaymentAt),
    },
  ].map((entry) => ({ ...entry, badge: null }));
};

/**
 * Read-only detail rows for the Audit Log diff modal header fields (§7.5).
 * `buildFinanceAuditDiff` supplies the before/after panels.
 * Example: getAuditLogDetailRows(row) → [{ label: 'Pengguna', value: 'Ahmad Fauzi (admin)', badge: null }, …]
 */
export const getAuditLogDetailRows = (row = {}) => {
  const auditRow = normalizeAuditLogRow(row);
  const actorName = auditRow.actor.fullName;
  const actorRole = auditRow.actor.role;

  return [
    {
      label: 'Pengguna',
      value: actorName
        ? `${actorName}${actorRole ? ` (${actorRole})` : ''}`
        : '-',
    },
    { label: 'Aksi', value: auditRow.actionLabel },
    {
      label: 'Entitas',
      value: auditRow.entityId
        ? `${auditRow.entityLabel} #${formatNumberID(auditRow.entityId)}`
        : auditRow.entityLabel,
    },
    { label: 'Referensi', value: toText(auditRow.referenceNo, '-') },
    { label: 'Zona', value: auditRow.zoneLabel },
    { label: 'Waktu', value: formatDateTimeWib(auditRow.occurredAt) },
    { label: 'Catatan', value: toText(auditRow.note, '-') },
  ].map((entry) => ({ ...entry, badge: null }));
};

/**
 * Flatten the §4 `errors` object into `{ field: message }` for the forms.
 * The backend text is kept verbatim; an empty/invalid response maps to {}.
 * Example: mapFinanceFieldErrors({ errors: { amount: 'Nominal wajib diisi dan tidak boleh negatif' } })
 *   → { amount: 'Nominal wajib diisi dan tidak boleh negatif' }
 */
export const mapFinanceFieldErrors = (response) => {
  const source = asRecord(response);
  const errorBlock = asRecord(
    pickFirstValue(source.errors, asRecord(source.error).errors),
  );

  return Object.entries(errorBlock).reduce((accumulator, [field, message]) => {
    const text = toText(Array.isArray(message) ? message[0] : message);
    if (text) accumulator[field] = text;

    return accumulator;
  }, {});
};

/**
 * True when the date range is absent or ascending; a set range with
 * `startDate > endDate` is blocked before the request (§9.1, §11.1).
 * Example: isFinanceDateRangeValid('2026-12-10', '2026-12-01') → false
 */
export const isFinanceDateRangeValid = (startDate, endDate) => {
  const start = toText(startDate);
  const end = toText(endDate);

  if (!start || !end || start === 'all' || end === 'all') return true;

  return start <= end;
};

/**
 * Manual-override metadata of a Tanah Suci obligation row (PRD FR-17 / FR-18).
 * The row may expose the override flag and note in camelCase or snake_case; a
 * present note is enough to treat the obligation status as manually overridden.
 * Example: getHolyLandObligationOverrideMeta({ statusNote: 'Kwitansi fisik diterima.' })
 *   → { isManualOverride: true, statusNote: 'Kwitansi fisik diterima.' }
 */
export const getHolyLandObligationOverrideMeta = (row = {}) => {
  const source = asRecord(row);
  const statusNote = toNullableText(
    pickFirstValue(source.statusNote, source.status_note),
  );
  const rawFlag = pickFirstValue(
    source.isManualOverride,
    source.is_manual_override,
  );

  return {
    isManualOverride: Boolean(rawFlag) || Boolean(statusNote),
    statusNote,
  };
};
