/**
 * FINANCE HELPERS (JAMAAH)
 * Pure functions only — no React, no JSX, no data fetching.
 * Contract: docs/fincance-simak/jamaah/api-contract.md (money §4, payloads §5, objects §6).
 * This module is the single source of display formatting and payload normalization
 * for the finance pages; components must never format money themselves.
 */
import { normalizeEventDate } from './attendance';
import { formatShortDate } from './dateConversion';

// BADGE TONES REUSED BY THE PHASE 2 COMPONENTS (KEYS MIRROR src/index.css TOKENS)
const TONE_CLASS = {
  emerald: 'bg-sea-green-100 text-sea-green-700',
  amber: 'bg-galliano-100 text-galliano-700',
  rose: 'bg-rose-100 text-rose-700',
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
 * Example: 'Holy Land Payment' → 'holy_land_payment'; 'anything' → ''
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
 * Format a decimal number with Indonesian separators.
 * Example: formatDecimal(3529.41) → '3.529,41'; formatDecimal(4250, 0) → '4.250'
 */
export const formatDecimal = (value, digits = 2) => {
  const number = toNullableNumber(value);
  if (number === null) return '-';

  return getDecimalFormatter(digits).format(number);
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
 * Short Gregorian label for the next due date (no Hijri conversion).
 * Example: pickNextDueDateLabel('2025-04-14') → '14 Apr 2025'; null → '-'
 */
export const pickNextDueDateLabel = (date) => {
  const normalized = normalizeEventDate(date);
  if (!normalized) return '-';

  return formatShortDate(normalized);
};
