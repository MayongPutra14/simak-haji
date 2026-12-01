/**
 * MOCK — JAMAAH FINANCE (Phase 1–2 ONLY)
 * Contract: docs/finance-simak/jamaah/api-contract.md (§5 responses, §6 objects).
 * Fully deterministic: no Math.random, no Date.now, no network.
 * Deleted in Phase 3 when the hooks call src/utils/user/api.js instead.
 */
import {
  FINANCE_ALL_VALUE,
  FINANCE_CATEGORY,
  FINANCE_PER_PAGE,
  OBLIGATION_STATUS,
  TRANSACTION_STATUS,
} from '../../utils/helpers/constant';

const MOCK_JAMAAH = {
  userId: 42,
  fullName: 'H. Ahmad Dahlan',
  batch: '14',
  zone: 'F',
};

// §6.1 — 5 rows: 1 partial, 1 unpaid, 3 paid (totals 58.500.000 / 42.000.000)
export const MOCK_OBLIGATIONS = [
  {
    id: 501,
    paymentItemId: 12,
    name: 'Akomodasi Maktab Mina-Arafah',
    description: 'Tenda ber-AC dan fasilitas maktab Armuzna',
    category: FINANCE_CATEGORY.HOLY_LAND_PAYMENT,
    amount: 45000000,
    paidAmount: 34500000,
    remainingAmount: 10500000,
    status: OBLIGATION_STATUS.PARTIAL,
    dueDate: '2025-04-14',
    lastPaymentAt: '2025-03-10T14:22:00+07:00',
  },
  {
    id: 502,
    paymentItemId: 13,
    name: 'Pembinaan Manasik Haji',
    description: 'Bimbingan manasik dan pembinaan jamaah',
    category: FINANCE_CATEGORY.PILGRIM_PAYMENT,
    amount: 6000000,
    paidAmount: 0,
    remainingAmount: 6000000,
    status: OBLIGATION_STATUS.UNPAID,
    dueDate: '2025-05-20',
    lastPaymentAt: null,
  },
  {
    id: 503,
    paymentItemId: 14,
    name: 'Perlengkapan Jamaah',
    description: 'Koper, seragam, dan perlengkapan ihram',
    category: FINANCE_CATEGORY.PILGRIM_PAYMENT,
    amount: 4500000,
    paidAmount: 4500000,
    remainingAmount: 0,
    status: OBLIGATION_STATUS.PAID,
    dueDate: '2025-02-10',
    lastPaymentAt: '2025-01-05T09:40:00+07:00',
  },
  {
    id: 504,
    paymentItemId: 15,
    name: 'Visa & Dokumen Perjalanan',
    description: 'Pengurusan visa haji dan dokumen perjalanan',
    category: FINANCE_CATEGORY.PILGRIM_PAYMENT,
    amount: 1750000,
    paidAmount: 1750000,
    remainingAmount: 0,
    status: OBLIGATION_STATUS.PAID,
    dueDate: '2025-01-20',
    lastPaymentAt: '2025-01-20T10:05:00+07:00',
  },
  {
    id: 505,
    paymentItemId: 16,
    name: 'Dam & Perlengkapan Ibadah',
    description: 'Dam haji dan perlengkapan ibadah pendukung',
    category: FINANCE_CATEGORY.HOLY_LAND_PAYMENT,
    amount: 1250000,
    paidAmount: 1250000,
    remainingAmount: 0,
    status: OBLIGATION_STATUS.PAID,
    dueDate: '2025-03-01',
    lastPaymentAt: '2025-03-01T08:30:00+07:00',
  },
];

// §6.2 — 4 verified rows (15jt / 19,5jt / 3jt / 4,5jt) + 1 pending row
export const MOCK_TRANSACTIONS = [
  {
    id: 9001,
    referenceNo: 'TRX-20250310-0042',
    obligationId: 501,
    paymentItemName: 'Akomodasi & Tenda Mina-Arafah',
    category: FINANCE_CATEGORY.HOLY_LAND_PAYMENT,
    amount: 15000000,
    currency: 'IDR',
    originalCurrency: 'SAR',
    originalAmount: 3529.41,
    exchangeRate: 4250,
    exchangeRateDate: '2025-03-10',
    method: 'Transfer Bank BSI',
    paidAt: '2025-03-10T14:22:00+07:00',
    status: TRANSACTION_STATUS.VERIFIED,
    notes: 'Angsuran 2 (Tahap Pelunasan)',
    recordedBy: 'Ust. H. Ridwan',
  },
  {
    id: 9002,
    referenceNo: 'TRX-20250210-0035',
    obligationId: 501,
    paymentItemName: 'Akomodasi & Tenda Mina-Arafah',
    category: FINANCE_CATEGORY.HOLY_LAND_PAYMENT,
    amount: 19500000,
    currency: 'IDR',
    originalCurrency: 'SAR',
    originalAmount: 4588.24,
    exchangeRate: 4250,
    exchangeRateDate: '2025-02-10',
    method: 'Transfer Bank BSI',
    paidAt: '2025-02-10T09:15:00+07:00',
    status: TRANSACTION_STATUS.VERIFIED,
    notes: 'Angsuran 1 (Tahap Pelunasan)',
    recordedBy: 'Ust. H. Ridwan',
  },
  {
    id: 9003,
    referenceNo: 'TRX-20250120-0021',
    obligationId: 504,
    paymentItemName: 'Visa & Dokumen Perjalanan',
    category: FINANCE_CATEGORY.PILGRIM_PAYMENT,
    amount: 3000000,
    currency: 'IDR',
    originalCurrency: null,
    originalAmount: null,
    exchangeRate: null,
    exchangeRateDate: null,
    method: 'Setoran Tunai Sekretariat',
    paidAt: '2025-01-20T10:05:00+07:00',
    status: TRANSACTION_STATUS.VERIFIED,
    notes: 'Pelunasan visa dan dokumen',
    recordedBy: 'Ust. H. Ridwan',
  },
  {
    id: 9004,
    referenceNo: 'TRX-20250105-0012',
    obligationId: 503,
    paymentItemName: 'Perlengkapan Jamaah',
    category: FINANCE_CATEGORY.PILGRIM_PAYMENT,
    amount: 4500000,
    currency: 'IDR',
    originalCurrency: null,
    originalAmount: null,
    exchangeRate: null,
    exchangeRateDate: null,
    method: 'Transfer Bank Mandiri',
    paidAt: '2025-01-05T09:40:00+07:00',
    status: TRANSACTION_STATUS.VERIFIED,
    notes: 'Pelunasan perlengkapan jamaah',
    recordedBy: 'Ust. H. Ridwan',
  },
  {
    id: 9005,
    referenceNo: 'TRX-20250315-0048',
    obligationId: 502,
    paymentItemName: 'Pembinaan Manasik Haji',
    category: FINANCE_CATEGORY.PILGRIM_PAYMENT,
    amount: 6000000,
    currency: 'IDR',
    originalCurrency: null,
    originalAmount: null,
    exchangeRate: null,
    exchangeRateDate: null,
    method: 'Setoran Tunai Sekretariat',
    paidAt: '2025-03-15T10:30:00+07:00',
    status: TRANSACTION_STATUS.PENDING,
    notes: 'Menunggu verifikasi bendahara',
    recordedBy: 'Ust. H. Ridwan',
  },
];

// §5.4 — replaceable via get_exchange_rate once Phase 3 is wired
export const MOCK_EXCHANGE_RATE = {
  base: 'SAR',
  quote: 'IDR',
  rate: 4250,
  rateDate: '2025-03-10',
  source: 'frankfurter',
  fetchedAt: '2025-03-10T06:00:00+07:00',
  isStale: false,
};

const STATUS_PRIORITY = {
  [OBLIGATION_STATUS.UNPAID]: 0,
  [OBLIGATION_STATUS.PARTIAL]: 1,
  [OBLIGATION_STATUS.PAID]: 2,
};

// CONTRACT §5.2 — unpaid → partial → paid, dueDate ASC (nulls last), id ASC
export const compareObligations = (first, second) => {
  const priorityDiff =
    (STATUS_PRIORITY[first.status] ?? 3) -
    (STATUS_PRIORITY[second.status] ?? 3);

  if (priorityDiff !== 0) return priorityDiff;

  if (first.dueDate !== second.dueDate) {
    if (!first.dueDate) return 1;
    if (!second.dueDate) return -1;

    return first.dueDate < second.dueDate ? -1 : 1;
  }

  return first.id - second.id;
};

// CONTRACT §5.3 — paidAt DESC, then id DESC
export const compareTransactions = (first, second) => {
  if (first.paidAt === second.paidAt) return second.id - first.id;

  return first.paidAt < second.paidAt ? 1 : -1;
};

const sumBy = (rows, key) =>
  rows.reduce((total, row) => total + Number(row[key] ?? 0), 0);

const buildObligationTotals = (obligations) => {
  const totalObligation = sumBy(obligations, 'amount');
  const totalPaid = sumBy(obligations, 'paidAmount');
  const pendingDueDates = obligations
    .filter((obligation) => obligation.status !== OBLIGATION_STATUS.PAID)
    .map((obligation) => obligation.dueDate)
    .filter(Boolean)
    .sort();

  return {
    totalObligation,
    totalPaid,
    totalOutstanding: Math.max(totalObligation - totalPaid, 0),
    paidPercentage:
      totalObligation === 0
        ? 0
        : Math.round((totalPaid / totalObligation) * 1000) / 10,
    totalItems: obligations.length,
    paidItems: obligations.filter(
      (obligation) => obligation.status === OBLIGATION_STATUS.PAID,
    ).length,
    partialItems: obligations.filter(
      (obligation) => obligation.status === OBLIGATION_STATUS.PARTIAL,
    ).length,
    unpaidItems: obligations.filter(
      (obligation) => obligation.status === OBLIGATION_STATUS.UNPAID,
    ).length,
    nextDueDate: pendingDueDates[0] ?? null,
  };
};

const buildFilteredSummary = (obligations) => {
  const totalObligation = sumBy(obligations, 'amount');
  const totalPaid = sumBy(obligations, 'paidAmount');

  return {
    totalObligation,
    totalPaid,
    totalOutstanding: Math.max(totalObligation - totalPaid, 0),
    itemCount: obligations.length,
  };
};

const getVerifiedTransactions = (transactions) =>
  transactions.filter(
    (transaction) => transaction.status === TRANSACTION_STATUS.VERIFIED,
  );

const buildHistorySummary = (transactions) => {
  const verified = getVerifiedTransactions(transactions);
  const latest = [...verified].sort(compareTransactions)[0];

  let lastPayment = null;

  if (latest) {
    lastPayment = {
      amount: latest.amount,
      paymentItemName: latest.paymentItemName,
      paidAt: latest.paidAt,
    };
  }

  return {
    totalPaid: sumBy(verified, 'amount'),
    transactionCount: verified.length,
    lastPayment,
  };
};

// §5.3 filterOptions.years — DISTINCT YEARS OF VERIFIED + PENDING ROWS, DESC
const buildHistoryYears = (transactions) =>
  [
    ...new Set(
      transactions
        .filter(
          (transaction) =>
            transaction.status === TRANSACTION_STATUS.VERIFIED ||
            transaction.status === TRANSACTION_STATUS.PENDING,
        )
        .map((transaction) => Number(String(transaction.paidAt).slice(0, 4))),
    ),
  ]
    .filter((year) => Number.isFinite(year))
    .sort((first, second) => second - first);

export const MOCK_HISTORY_YEARS = buildHistoryYears(MOCK_TRANSACTIONS);

const buildPagination = (rows, page, perPage) => ({
  page,
  perPage,
  total: rows.length,
  totalPages: rows.length === 0 ? 0 : Math.ceil(rows.length / perPage),
});

const paginate = (rows, page, perPage) =>
  rows.slice((page - 1) * perPage, page * perPage);

const resolvePage = (page) => Math.max(1, Math.trunc(Number(page) || 1));

const resolvePerPage = (perPage) => {
  const value = Math.trunc(Number(perPage) || FINANCE_PER_PAGE);

  return Math.min(Math.max(value, 5), 50);
};

const resolveLimit = (limit) => {
  const value = Math.trunc(Number(limit) || 5);

  return Math.min(Math.max(value, 1), 20);
};

const normalizeSearch = (search) =>
  String(search ?? '')
    .trim()
    .toLowerCase();

const matchesText = (value, term) =>
  String(value ?? '')
    .toLowerCase()
    .includes(term);

const filterObligations = ({
  search = '',
  category = FINANCE_ALL_VALUE,
  status = FINANCE_ALL_VALUE,
} = {}) => {
  const term = normalizeSearch(search);

  return MOCK_OBLIGATIONS.filter((obligation) => {
    if (category !== FINANCE_ALL_VALUE && obligation.category !== category) {
      return false;
    }

    if (status !== FINANCE_ALL_VALUE && obligation.status !== status) {
      return false;
    }

    if (!term) return true;

    return (
      matchesText(obligation.name, term) ||
      matchesText(obligation.description, term)
    );
  }).sort(compareObligations);
};

const filterTransactions = ({
  search = '',
  category = FINANCE_ALL_VALUE,
  year = FINANCE_ALL_VALUE,
} = {}) => {
  const term = normalizeSearch(search);

  return MOCK_TRANSACTIONS.filter((transaction) => {
    if (category !== FINANCE_ALL_VALUE && transaction.category !== category) {
      return false;
    }

    if (
      year !== FINANCE_ALL_VALUE &&
      String(transaction.paidAt).slice(0, 4) !== String(year)
    ) {
      return false;
    }

    if (!term) return true;

    return (
      matchesText(transaction.paymentItemName, term) ||
      matchesText(transaction.referenceNo, term) ||
      matchesText(transaction.notes, term)
    );
  }).sort(compareTransactions);
};

const buildSummaryResponse = ({ previewLimit, recentLimit } = {}) => ({
  jamaah: MOCK_JAMAAH,
  totals: buildObligationTotals(MOCK_OBLIGATIONS),
  previewObligations: [...MOCK_OBLIGATIONS]
    .sort(compareObligations)
    .slice(0, resolveLimit(previewLimit)),
  recentTransactions: [...MOCK_TRANSACTIONS]
    .sort(compareTransactions)
    .slice(0, resolveLimit(recentLimit)),
  exchangeRate: MOCK_EXCHANGE_RATE,
});

const buildObligationsResponse = (params = {}) => {
  const page = resolvePage(params.page);
  const perPage = resolvePerPage(params.perPage);
  const matching = filterObligations(params);

  return {
    summary: buildObligationTotals(MOCK_OBLIGATIONS),
    filteredSummary: buildFilteredSummary(matching),
    items: paginate(matching, page, perPage),
    pagination: buildPagination(matching, page, perPage),
  };
};

const buildHistoryResponse = (params = {}) => {
  const page = resolvePage(params.page);
  const perPage = resolvePerPage(params.perPage);
  const matching = filterTransactions(params);

  return {
    summary: buildHistorySummary(MOCK_TRANSACTIONS),
    items: paginate(matching, page, perPage),
    filterOptions: { years: buildHistoryYears(MOCK_TRANSACTIONS) },
    pagination: buildPagination(matching, page, perPage),
  };
};

// §5.1 DATA PAYLOAD — SAME SHAPE AS mockFinanceResponse(..., 'get_my_finance_summary')
export const MOCK_FINANCE_SUMMARY = buildSummaryResponse();

const RESPONSE_MESSAGES = {
  get_my_finance_summary: 'Ringkasan keuangan berhasil diambil.',
  get_my_payment_obligations: 'Daftar kewajiban pembayaran berhasil diambil.',
  get_my_payment_history: 'Riwayat pembayaran berhasil diambil.',
  get_exchange_rate: 'Kurs referensi berhasil diambil.',
};

/**
 * Contract-shaped envelope for every finance action (mock branch of the hooks).
 * Example: mockFinanceResponse('get_my_payment_obligations', { page: 2, perPage: 5 })
 *   → { status: 'success', message: '…', data: { items: [], pagination: { page: 2, … } } }
 */
export const mockFinanceResponse = (action, params = {}) => {
  const message = RESPONSE_MESSAGES[action];

  if (!message) {
    return { status: 'failed', message: 'Aksi mock keuangan tidak dikenal.' };
  }

  const dataByAction = {
    get_my_finance_summary: () => buildSummaryResponse(params),
    get_my_payment_obligations: () => buildObligationsResponse(params),
    get_my_payment_history: () => buildHistoryResponse(params),
    get_exchange_rate: () => MOCK_EXCHANGE_RATE,
  };

  return { status: 'success', message, data: dataByAction[action]() };
};
