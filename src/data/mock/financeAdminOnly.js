/**
 * ADMIN-ONLY FINANCE — DETERMINISTIC MOCK DATASET & DISPATCHER
 *
 * IN-MEMORY ONLY: mutations edit these arrays inside the current browser tab.
 * every page reload resets the dataset. the module is deleted in Phase 4
 * together with FINANCE_ADMIN_ONLY_USE_MOCK in constant.js.
 *
 * DETERMINISTIC: no Math.random(), no Date.now(), no `new Date()` for "now".
 * every timestamp derives from MOCK_FINANCE_NOW plus a fixed WIB offset.
 *
 * AGGREGATE CAVEAT: `summary` / `statusBreakdown` keep the contract §9.1
 * sample aggregates (214 transactions, 340 obligations) because they are
 * unfiltered server aggregates, while the list arrays stay a deterministic
 * paginated subset (24 transactions, 20 obligations). never inflate the
 * lists to match the aggregates.
 */

const ALL_VALUE = 'all';
const SESSION_ZONE = 'A';
const ZONE_VALUES = ['A', 'B', 'C', 'D', 'E', 'F'];

export const MOCK_FINANCE_NOW = '2026-12-10T09:15:00+07:00';
const MOCK_FINANCE_TODAY = '2026-12-10';
const MOCK_FINANCE_FX_RATE = 4890;

// CAPABILITIES (CONTRACT §3) — SERVER-RESOLVED, PRESENT ON EVERY 200
export const MOCK_FINANCE_CAPABILITIES = Object.freeze({
  admin: Object.freeze({
    role: 'admin',
    canManage: true,
    canManagePaymentItems: true,
    canViewAllZones: true,
    canViewAuditLog: true,
    canRecordPayments: true,
    canManageOrganizationFinance: true,
    canOverrideObligationStatus: true,
    writeActionsEnabled: true,
  }),
  leader: Object.freeze({
    role: 'leader',
    canManage: false,
    canManagePaymentItems: false,
    canViewAllZones: false,
    canViewAuditLog: true,
    canRecordPayments: true,
    canManageOrganizationFinance: true,
    canOverrideObligationStatus: true,
    writeActionsEnabled: true,
  }),
});

// SCOPE (CONTRACT §3.1) — LEADER IS ALWAYS LOCKED TO THE SESSION ZONE
export const MOCK_FINANCE_SCOPE = Object.freeze({
  adminDefault: Object.freeze({
    zone: ALL_VALUE,
    batch: ALL_VALUE,
    zoneLocked: false,
    batchLocked: false,
  }),
  leader: Object.freeze({
    zone: SESSION_ZONE,
    batch: ALL_VALUE,
    zoneLocked: true,
    batchLocked: false,
  }),
});

// ADMIN SCOPE WITH AN ACTIVE ZONE FILTER (CONTRACT §3.1 SECOND ROW)
export const mockFinanceAdminScope = (zone) =>
  Object.freeze({
    zone: zone || ALL_VALUE,
    batch: ALL_VALUE,
    zoneLocked: false,
    batchLocked: false,
  });

const ADMIN_ACTOR = Object.freeze({
  userId: 1,
  fullName: 'Ahmad Fauzi',
  role: 'admin',
});
const ADMIN_ACTOR_SECOND = Object.freeze({
  userId: 3,
  fullName: 'Rizky Pratama',
  role: 'admin',
});
const LEADER_ACTOR = Object.freeze({
  userId: 2,
  fullName: 'Siti Aminah',
  role: 'leader',
});

const AUDIT_ACTION_LABELS = Object.freeze({
  create: 'Pembuatan',
  update: 'Pembaruan',
  correct: 'Koreksi',
  manual_override: 'Manual Override',
  deactivate: 'Penonaktifan',
  reactivate: 'Pengaktifan',
  verify: 'Verifikasi',
  reject: 'Penolakan',
  void: 'Pembatalan Transaksi',
});

const AUDIT_ENTITY_LABELS = Object.freeze({
  payment_item: 'Pos Tagihan',
  jamaah_payment: 'Pembayaran Jamaah',
  jamaah_obligation: 'Kewajiban Jamaah',
  organization_transaction: 'Kas Organisasi',
});

const AUDIT_ACTION_TYPES = Object.keys(AUDIT_ACTION_LABELS);
const AUDIT_ENTITY_TYPES = Object.keys(AUDIT_ENTITY_LABELS);

// SMALL PURE HELPERS — NO LOCALE-FORMATTED OUTPUT, NO CLOCK ACCESS
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const isLeapYear = (year) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

const compareText = (left, right) => {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
};

const isDateString = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, date] = value.split('-').map(Number);
  if (month < 1 || month > 12) return false;

  const daysInMonth =
    month === 2 && isLeapYear(year) ? 29 : DAYS_IN_MONTH[month - 1];

  return date >= 1 && date <= daysInMonth;
};

const isDateOrTimestamp = (value) =>
  isDateString(value) ||
  (typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\+07:00)?$/.test(value));

const toWibTimestamp = (value) =>
  isDateString(value) ? `${value}T00:00:00+07:00` : value;

const nowDate = () => MOCK_FINANCE_TODAY;

// AUDIT TIMESTAMPS DERIVE FROM MOCK_FINANCE_NOW + THE ROW SEQUENCE, NEVER A CLOCK
const deriveMutationTimestamp = (sequence) => {
  const baseMinutes = 9 * 60 + 15;
  const totalMinutes = baseMinutes + sequence;
  const dayOffset = Math.floor(totalMinutes / (24 * 60));
  const withinDay = totalMinutes % (24 * 60);
  const hour = Math.floor(withinDay / 60);
  const minute = withinDay % 60;
  const day = 10 + dayOffset;

  return `2026-12-${String(day).padStart(2, '0')}T${String(hour).padStart(
    2,
    '0',
  )}:${String(minute).padStart(2, '0')}:00+07:00`;
};

const buildPagination = (total, page, perPage) => ({
  page,
  perPage,
  total,
  totalPages: total === 0 ? 0 : Math.ceil(total / perPage),
});

const slicePage = (rows, page, perPage) =>
  rows.slice((page - 1) * perPage, page * perPage);

const matchesSearch = (value, needle) =>
  String(value ?? '')
    .toLowerCase()
    .includes(needle.toLowerCase());

const readSearchText = (params, key) => {
  const raw = params[key];

  if (raw === undefined || raw === null) return { value: '' };
  if (typeof raw !== 'string') return { error: `${key} harus berupa teks.` };
  if (raw.length > 100) return { error: `${key} maksimal 100 karakter.` };

  return { value: raw };
};

const readEnum = (params, key, allowed, fallback, message) => {
  const raw = params[key];

  if (raw === undefined || raw === null) return { value: fallback };
  if (!allowed.includes(raw)) return { error: message };

  return { value: raw };
};

const readDateFilter = (params, key) => {
  const raw = params[key];

  if (raw === undefined || raw === null) return { value: ALL_VALUE };
  if (raw === ALL_VALUE) return { value: ALL_VALUE };
  if (!isDateString(raw)) {
    return { error: `${key} harus 'all' atau tanggal berformat YYYY-MM-DD.` };
  }

  return { value: raw };
};

const resolvePaginationParams = (
  params,
  pageKey = 'page',
  perPageKey = 'perPage',
  pageFallback = 1,
  perPageFallback = 8,
) => {
  const errors = {};
  let page = pageFallback;
  let perPage = perPageFallback;

  if (params[pageKey] !== undefined && params[pageKey] !== null) {
    if (!Number.isInteger(params[pageKey]) || params[pageKey] < 1) {
      errors[pageKey] = `${pageKey} harus bilangan bulat minimal 1.`;
    } else {
      page = params[pageKey];
    }
  }

  if (params[perPageKey] !== undefined && params[perPageKey] !== null) {
    if (
      !Number.isInteger(params[perPageKey]) ||
      params[perPageKey] < 5 ||
      params[perPageKey] > 50
    ) {
      errors[perPageKey] =
        `${perPageKey} harus bilangan bulat antara 5 dan 50.`;
    } else {
      perPage = params[perPageKey];
    }
  }

  return { errors, page, perPage };
};

const failed = (errors) => ({
  status: 'failed',
  message: 'Parameter permintaan tidak valid.',
  errors,
});

const unauthorized = (message) => ({ status: 'failed', message });

const succeed = (message, data) => ({ status: 'success', message, data });

const hasAnyError = (errors) => Object.keys(errors).length > 0;

const buildScope = (role, zone = ALL_VALUE) =>
  role === 'leader' ? MOCK_FINANCE_SCOPE.leader : mockFinanceAdminScope(zone);

// PAYMENT ITEMS — 8 ROWS, 4 PILGRIM + 4 Tanah Suci, 6 ACTIVE + 2 INACTIVE
export const MOCK_FINANCE_PAYMENT_ITEMS = [
  {
    id: 1,
    name: 'Setoran Awal Porsi Haji',
    description: 'Setoran awal pendaftaran porsi haji reguler Kemenag.',
    category: 'pilgrim_payment',
    amount: 25000000,
    isActive: true,
    createdAt: '2025-01-10T00:00:00+07:00',
    updatedAt: '2025-01-10T00:00:00+07:00',
  },
  {
    id: 2,
    name: 'Pelunasan BPIH',
    description: 'Pelunasan Biaya Perjalanan Ibadah Haji (BPIH).',
    category: 'pilgrim_payment',
    amount: 30000000,
    isActive: true,
    createdAt: '2025-02-04T00:00:00+07:00',
    updatedAt: '2025-02-04T00:00:00+07:00',
  },
  {
    id: 3,
    name: 'Pembinaan Manasik',
    description: 'Pembinaan manasik haji sebelum keberangkatan.',
    category: 'pilgrim_payment',
    amount: 1500000,
    isActive: true,
    createdAt: '2025-02-18T00:00:00+07:00',
    updatedAt: '2025-02-18T00:00:00+07:00',
  },
  {
    id: 4,
    name: 'Syal SIMAK',
    description: 'Syal seragam jamaah SIMAK.',
    category: 'pilgrim_payment',
    amount: 150000,
    isActive: false,
    createdAt: '2025-03-02T00:00:00+07:00',
    updatedAt: '2025-03-02T00:00:00+07:00',
  },
  {
    id: 5,
    name: 'Akomodasi Tenda Maktab Mina-Arafah',
    description: 'Akomodasi tenda maktab selama di Mina dan Arafah.',
    category: 'holy_land_payment',
    amount: 8500000,
    isActive: true,
    createdAt: '2025-03-16T00:00:00+07:00',
    updatedAt: '2025-03-16T00:00:00+07:00',
  },
  {
    id: 6,
    name: 'Transportasi Bus Makkah–Madinah',
    description: 'Transportasi bus untuk perjalanan Makkah–Madinah.',
    category: 'holy_land_payment',
    amount: 1200000,
    isActive: true,
    createdAt: '2025-04-01T00:00:00+07:00',
    updatedAt: '2025-04-01T00:00:00+07:00',
  },
  {
    id: 7,
    name: 'Konsumsi Maktab Madinah',
    description: 'Konsumsi harian jamaah selama di maktab Madinah.',
    category: 'holy_land_payment',
    amount: 3750000,
    isActive: true,
    createdAt: '2025-04-15T00:00:00+07:00',
    updatedAt: '2025-04-15T00:00:00+07:00',
  },
  {
    id: 8,
    name: 'Perlengkapan Ihram Tambahan',
    description: 'Perlengkapan ihram tambahan untuk jamaah.',
    category: 'holy_land_payment',
    amount: 450000,
    isActive: false,
    createdAt: '2025-05-06T00:00:00+07:00',
    updatedAt: '2025-05-06T00:00:00+07:00',
  },
];

export const MOCK_FINANCE_PAYMENT_ITEM_SUMMARY = Object.freeze({
  totalItems: 8,
  activeItems: 6,
  inactiveItems: 2,
  categoryCounts: Object.freeze({ pilgrimPayment: 4, holyLandPayment: 4 }),
});

const getPaymentItem = (paymentItemId) =>
  MOCK_FINANCE_PAYMENT_ITEMS.find((item) => item.id === paymentItemId) ?? null;

// JAMAAH DIRECTORY — READ-ONLY LEGACY SNAPSHOTS USED BY BOTH LISTS
const MOCK_FINANCE_JAMAAH = {
  42: { userId: 42, fullName: 'H. Ahmad Fauzi', zone: 'A', batch: '14' },
  43: { userId: 43, fullName: 'Siti Nurhaliza', zone: 'B', batch: '12' },
  44: { userId: 44, fullName: 'Budi Santoso', zone: 'C', batch: '15' },
  45: { userId: 45, fullName: 'Dewi Lestari', zone: 'D', batch: '11' },
  46: { userId: 46, fullName: 'Eko Prasetyo', zone: 'E', batch: '13' },
  47: { userId: 47, fullName: 'Fitri Handayani', zone: 'F', batch: '16' },
  48: { userId: 48, fullName: 'Gunawan Wibisono', zone: 'A', batch: '14' },
  49: { userId: 49, fullName: 'Hana Safitri', zone: 'B', batch: '12' },
  50: { userId: 50, fullName: 'Imam Syafii', zone: 'C', batch: '15' },
  51: { userId: 51, fullName: 'Joko Susilo', zone: 'D', batch: '11' },
  52: { userId: 52, fullName: 'Kartika Sari', zone: 'E', batch: '13' },
  53: { userId: 53, fullName: 'Lukman Hakim', zone: 'F', batch: '16' },
  54: { userId: 54, fullName: 'Maya Anggraini', zone: 'A', batch: '17' },
  55: { userId: 55, fullName: 'Nur Hidayat', zone: 'B', batch: '18' },
  56: { userId: 56, fullName: 'Oki Setiana', zone: 'C', batch: '17' },
  57: { userId: 57, fullName: 'Putri Ayu', zone: 'D', batch: '18' },
  58: { userId: 58, fullName: 'Rahmat Hidayat', zone: 'E', batch: '19' },
  59: { userId: 59, fullName: 'Sri Wahyuni', zone: 'F', batch: '19' },
  60: { userId: 60, fullName: 'Taufik Hidayat', zone: 'A', batch: '20' },
  61: { userId: 61, fullName: 'Umi Kalsum', zone: 'B', batch: '20' },
};

// obligationId, userId, paymentItemId, paidAmount, status, dueDate, lastPaymentAt
const OBLIGATION_SEEDS = [
  [501, 42, 5, 4250000, 'partial', '2025-04-14', '2025-05-18T00:00:00+07:00'],
  [502, 43, 6, 1200000, 'paid', '2025-06-30', '2025-06-12T00:00:00+07:00'],
  [503, 44, 7, 0, 'unpaid', '2025-07-15', null],
  [504, 45, 8, 450000, 'paid', null, '2025-04-02T00:00:00+07:00'],
  [505, 46, 5, 8500000, 'paid', '2025-03-20', '2025-03-18T00:00:00+07:00'],
  [506, 47, 6, 600000, 'partial', '2025-08-01', '2025-07-21T00:00:00+07:00'],
  [507, 48, 7, 1250000, 'partial', null, '2025-06-05T00:00:00+07:00'],
  [508, 49, 8, 0, 'unpaid', '2025-09-10', null],
  [509, 50, 5, 1000000, 'partial', '2025-05-01', '2025-04-25T00:00:00+07:00'],
  [510, 51, 6, 1200000, 'paid', null, '2025-05-30T00:00:00+07:00'],
  [511, 52, 7, 0, 'unpaid', '2025-10-12', null],
  [512, 53, 8, 450000, 'paid', '2025-04-18', '2025-04-11T00:00:00+07:00'],
  [513, 54, 5, 4250000, 'partial', '2025-06-25', '2025-06-01T00:00:00+07:00'],
  [514, 55, 6, 400000, 'partial', '2025-11-05', '2025-10-28T00:00:00+07:00'],
  [515, 56, 7, 3750000, 'paid', '2025-05-15', '2025-05-14T00:00:00+07:00'],
  [516, 57, 8, 0, 'unpaid', null, null],
  [517, 58, 5, 5100000, 'partial', '2025-07-30', '2025-07-15T00:00:00+07:00'],
  [518, 59, 6, 1200000, 'paid', '2025-08-20', '2025-08-19T00:00:00+07:00'],
  [519, 60, 7, 750000, 'partial', '2025-12-01', '2025-11-20T00:00:00+07:00'],
  [520, 61, 8, 150000, 'partial', '2025-09-30', '2025-09-12T00:00:00+07:00'],
];

export const MOCK_FINANCE_HOLY_LAND_OBLIGATIONS = OBLIGATION_SEEDS.map(
  ([
    obligationId,
    userId,
    paymentItemId,
    paidAmount,
    status,
    dueDate,
    lastPaymentAt,
  ]) => {
    const jamaah = MOCK_FINANCE_JAMAAH[userId];
    const item = getPaymentItem(paymentItemId);

    return {
      obligationId,
      jamaah: { userId: jamaah.userId, fullName: jamaah.fullName },
      zone: jamaah.zone,
      batch: jamaah.batch,
      paymentItemId,
      paymentItemName: item.name,
      amount: item.amount,
      paidAmount,
      remainingAmount: Math.max(item.amount - paidAmount, 0),
      status,
      statusNote: null,
      dueDate,
      lastPaymentAt,
    };
  },
);

// 24 TRANSACTIONS — paidAt DESC, id DESC. FOUR ARE PAIRED ON ONE OBLIGATION
// `originalAmount` (SAR) ENABLES THE FROZEN FX PAIR; NULL MEANS AN IDR-ONLY ROW
const TRANSACTION_SEEDS = [
  {
    id: 9024,
    obligationId: 517,
    date: '2025-12-09',
    originalAmount: 1042.94,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: 'Cicilan maktab tahap akhir.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9023,
    obligationId: 519,
    date: '2025-12-05',
    amount: 750000,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: null,
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9022,
    obligationId: 520,
    date: '2025-11-28',
    amount: 150000,
    method: 'Tunai',
    paymentStatus: 'posted',
    notes: 'Setoran awal perlengkapan ihram.',
    recordedBy: 'Leader Zona B',
  },
  {
    id: 9021,
    obligationId: 514,
    date: '2025-11-22',
    originalAmount: 81.8,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: null,
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9020,
    obligationId: 518,
    date: '2025-11-15',
    amount: 1200000,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: 'Pelunasan transportasi bus.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9019,
    obligationId: 513,
    date: '2025-11-08',
    amount: 2000000,
    method: 'Transfer Bank',
    paymentStatus: 'corrected',
    notes: 'Nominal dikoreksi sesuai kwitansi.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9018,
    obligationId: 512,
    date: '2025-10-30',
    amount: 450000,
    method: 'Tunai',
    paymentStatus: 'posted',
    notes: null,
    recordedBy: 'Leader Zona F',
  },
  {
    id: 9017,
    obligationId: 516,
    date: '2025-10-12',
    amount: 150000,
    method: 'Transfer Bank',
    paymentStatus: 'pending',
    notes: 'Menunggu verifikasi bendahara.',
    recordedBy: 'Leader Zona D',
  },
  {
    id: 9016,
    obligationId: 509,
    date: '2025-10-02',
    originalAmount: 204.5,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: null,
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9015,
    obligationId: 515,
    date: '2025-09-20',
    amount: 3750000,
    method: 'Transfer Bank',
    paymentStatus: 'corrected',
    notes: 'Tanggal pembayaran dikoreksi.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9014,
    obligationId: 510,
    date: '2025-09-05',
    amount: 1200000,
    method: 'Tunai',
    paymentStatus: 'posted',
    notes: null,
    recordedBy: 'Leader Zona D',
  },
  {
    id: 9013,
    obligationId: 506,
    date: '2025-08-18',
    amount: 600000,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: 'Cicilan pertama.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9012,
    obligationId: 507,
    date: '2025-08-01',
    amount: 1250000,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: null,
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9011,
    obligationId: 503,
    date: '2025-07-20',
    amount: 500000,
    method: 'Tunai',
    paymentStatus: 'cancelled',
    notes: 'Setoran dibatalkan karena data ganda.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9010,
    obligationId: 513,
    date: '2025-07-02',
    originalAmount: 460.12,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: 'Cicilan maktab tahap kedua.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9009,
    obligationId: 517,
    date: '2025-06-19',
    amount: 1000000,
    method: 'Transfer Bank',
    paymentStatus: 'cancelled',
    notes: 'Bukti transfer tidak sesuai.',
    recordedBy: 'Leader Zona E',
  },
  {
    id: 9008,
    obligationId: 505,
    date: '2025-06-01',
    amount: 8500000,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: 'Pelunasan penuh.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9007,
    obligationId: 501,
    date: '2025-05-18',
    originalAmount: 869.12,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: 'Cicilan ke-1 dibayarkan saat peninjauan maktab.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9006,
    obligationId: 509,
    date: '2025-05-02',
    amount: 1000000,
    method: 'Tunai',
    paymentStatus: 'posted',
    notes: null,
    recordedBy: 'Leader Zona C',
  },
  {
    id: 9005,
    obligationId: 502,
    date: '2025-04-22',
    amount: 700000,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: 'Kwitansi fisik diterima.',
    recordedBy: 'Leader Zona B',
  },
  {
    id: 9004,
    obligationId: 504,
    date: '2025-04-02',
    amount: 450000,
    method: 'Transfer Bank',
    paymentStatus: 'pending',
    notes: 'Menunggu verifikasi.',
    recordedBy: 'Leader Zona D',
  },
  {
    id: 9003,
    obligationId: 501,
    date: '2025-03-15',
    amount: 2000000,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: null,
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9002,
    obligationId: 505,
    date: '2025-02-10',
    amount: 3000000,
    method: 'Tunai',
    paymentStatus: 'posted',
    notes: 'Setoran awal.',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 9001,
    obligationId: 501,
    date: '2025-01-10',
    amount: 4250000,
    method: 'Transfer Bank',
    paymentStatus: 'posted',
    notes: 'Pembayaran awal Tanah Suci.',
    recordedBy: 'Admin SIMAK',
  },
];

const findObligation = (obligationId) =>
  MOCK_FINANCE_HOLY_LAND_OBLIGATIONS.find(
    (row) => row.obligationId === obligationId,
  ) ?? null;

export const MOCK_FINANCE_HOLY_LAND_TRANSACTIONS = TRANSACTION_SEEDS.map(
  (seed) => {
    const obligation = findObligation(seed.obligationId);
    const jamaah = MOCK_FINANCE_JAMAAH[obligation.jamaah.userId];
    const hasForeignAmount =
      seed.originalAmount !== undefined && seed.originalAmount !== null;
    const amount = hasForeignAmount
      ? Math.round(seed.originalAmount * MOCK_FINANCE_FX_RATE)
      : seed.amount;

    return {
      id: seed.id,
      referenceNo: `TRX-${seed.date.replace(/-/g, '')}-${String(
        seed.id - 9000,
      ).padStart(4, '0')}`,
      obligationId: seed.obligationId,
      paidAt: `${seed.date}T00:00:00+07:00`,
      date: seed.date,
      jamaah: { userId: jamaah.userId, fullName: jamaah.fullName },
      zone: jamaah.zone,
      paymentItemId: obligation.paymentItemId,
      paymentItemName: obligation.paymentItemName,
      category: 'holy_land_payment',
      amount,
      currency: 'IDR',
      originalCurrency: hasForeignAmount ? 'SAR' : null,
      originalAmount: hasForeignAmount ? seed.originalAmount : null,
      exchangeRate: hasForeignAmount ? MOCK_FINANCE_FX_RATE : null,
      exchangeRateDate: hasForeignAmount ? seed.date : null,
      method: seed.method ?? null,
      status: obligation.status,
      paymentStatus: seed.paymentStatus,
      notes: seed.notes ?? null,
      recordedBy: seed.recordedBy ?? null,
    };
  },
);

// SUMMARY / BREAKDOWN KEEP THE CONTRACT §9.1 AGGREGATES (SEE FILE HEADER)
export const MOCK_FINANCE_HOLY_LAND_REPORT = Object.freeze({
  summary: Object.freeze({
    totalObligation: 685200000,
    totalPaid: 492450000,
    totalOutstanding: 192750000,
    paidPercentage: 71.9,
    jamaahCount: 148,
    transactionCount: 214,
  }),
  statusBreakdown: Object.freeze({
    totalObligations: 340,
    paid: Object.freeze({ count: 198, percentage: 58.2 }),
    partial: Object.freeze({ count: 86, percentage: 25.3 }),
    unpaid: Object.freeze({ count: 56, percentage: 16.5 }),
  }),
});

// ORGANIZATION CASH SEED — MUTATION TARGETS 19, 24 AND 28 ARE REFERENCED BY AUDIT
const ORGANIZATION_TRANSACTION_SEEDS = [
  {
    id: 19,
    date: '2025-11-12',
    type: 'expense',
    description: 'Konsumsi kegiatan',
    party: 'Katering Amanah',
    amount: 1250000,
    zone: 'F',
    status: 'cancelled',
    notes: 'Transaksi ganda.',
  },
  {
    id: 24,
    date: '2025-11-10',
    type: 'income',
    description: 'Donasi operasional sekretariat',
    party: 'Donatur Operasional',
    amount: 750000,
    zone: 'D',
    status: 'cancelled',
    notes: null,
  },
  {
    id: 25,
    date: '2025-11-20',
    type: 'expense',
    description: 'Sewa aula kegiatan manasik',
    party: 'Gedung Al-Ikhlas',
    amount: 500000,
    zone: 'A',
    status: 'posted',
    notes: null,
  },
  {
    id: 26,
    date: '2025-11-28',
    type: 'income',
    description: 'Infaq jamaah kloter 18',
    party: 'Jamaah Kloter 18',
    amount: 3200000,
    zone: 'B',
    status: 'posted',
    notes: null,
  },
  {
    id: 27,
    date: '2025-12-02',
    type: 'expense',
    description: 'Cetak kartu peserta manasik',
    party: 'Percetakan Barokah',
    amount: 875000,
    zone: 'C',
    status: 'posted',
    notes: null,
    isCorrected: true,
  },
  {
    id: 28,
    date: '2025-12-04',
    type: 'income',
    description: 'Donasi operasional sekretariat',
    party: 'Donatur Operasional',
    amount: 6400000,
    zone: 'A',
    status: 'posted',
    notes: null,
  },
];

const readOrganizationStatus = (row) => {
  if (row.status === 'cancelled') return 'cancelled';
  return row.isCorrected ? 'corrected' : 'posted';
};

const buildOrganizationTransaction = (seed) => {
  const relatedJamaah = seed.relatedUserId
    ? (MOCK_FINANCE_JAMAAH[seed.relatedUserId] ?? null)
    : null;

  return {
    id: seed.id,
    referenceNo: `ORG-${seed.date.replace(/-/g, '')}-${String(seed.id).padStart(
      4,
      '0',
    )}`,
    occurredAt: `${seed.date}T00:00:00+07:00`,
    date: seed.date,
    type: seed.type,
    description: seed.description,
    party: seed.party ?? null,
    amount: seed.amount,
    direction: seed.type === 'income' ? 'in' : 'out',
    relatedJamaah: relatedJamaah
      ? { userId: relatedJamaah.userId, fullName: relatedJamaah.fullName }
      : null,
    zone: seed.zone,
    status: readOrganizationStatus(seed),
    notes: seed.notes ?? null,
    recordedBy: seed.recordedBy ?? 'Admin SIMAK',
    rawStatus: seed.status,
    isCorrected: Boolean(seed.isCorrected),
  };
};

export const MOCK_FINANCE_ORGANIZATION_TRANSACTIONS =
  ORGANIZATION_TRANSACTION_SEEDS.map(buildOrganizationTransaction);

// AUDIT SEED — 12 ROWS, ALL 9 ACTION TYPES, ALL 4 ENTITY TYPES, ZONES null + A–F
const AUDIT_SEEDS = [
  {
    id: 112,
    occurredAt: '2026-12-10T09:15:00+07:00',
    actor: ADMIN_ACTOR,
    actionType: 'update',
    entityType: 'payment_item',
    entityId: 4,
    referenceNo: 'ITM-0004',
    zone: null,
    beforeValues: { name: 'Syal SIMAK', amount: 150000, isActive: false },
    afterValues: { name: 'Syal SIMAK', amount: 175000, isActive: false },
    changedKeys: ['amount'],
    note: null,
  },
  {
    id: 111,
    occurredAt: '2026-12-10T08:40:00+07:00',
    actor: LEADER_ACTOR,
    actionType: 'verify',
    entityType: 'jamaah_payment',
    entityId: 9005,
    referenceNo: 'TRX-20250422-0005',
    zone: 'B',
    beforeValues: { status: 'pending' },
    afterValues: { status: 'posted' },
    changedKeys: ['status'],
    note: 'Kwitansi fisik diterima.',
  },
  {
    id: 110,
    occurredAt: '2026-12-10T07:55:00+07:00',
    actor: ADMIN_ACTOR,
    actionType: 'manual_override',
    entityType: 'jamaah_obligation',
    entityId: 503,
    referenceNo: 'OPB-2026-0503',
    zone: 'C',
    beforeValues: { status: 'partial', statusNote: null },
    afterValues: {
      status: 'paid',
      statusNote:
        'Pelunasan diverifikasi bendahara pusat melalui kwitansi fisik #KW-089',
    },
    changedKeys: ['status', 'statusNote'],
    note: 'Pelunasan diverifikasi bendahara pusat melalui kwitansi fisik #KW-089',
  },
  {
    id: 109,
    occurredAt: '2026-12-09T16:20:00+07:00',
    actor: ADMIN_ACTOR,
    actionType: 'create',
    entityType: 'organization_transaction',
    entityId: 28,
    referenceNo: 'ORG-20251204-0028',
    zone: 'A',
    beforeValues: null,
    afterValues: {
      zone: 'A',
      type: 'income',
      amount: 6400000,
      description: 'Donasi operasional sekretariat',
      party: 'Donatur Operasional',
      relatedUserId: null,
      occurredAt: '2025-12-04T00:00:00+07:00',
      status: 'posted',
      notes: null,
    },
    changedKeys: [],
    note: null,
  },
  {
    id: 108,
    occurredAt: '2026-12-08T14:05:00+07:00',
    actor: ADMIN_ACTOR_SECOND,
    actionType: 'void',
    entityType: 'organization_transaction',
    entityId: 19,
    referenceNo: 'ORG-20251112-0019',
    zone: 'F',
    beforeValues: { status: 'posted' },
    afterValues: { status: 'cancelled' },
    changedKeys: ['status'],
    note: 'Transaksi ganda.',
  },
  {
    id: 107,
    occurredAt: '2026-12-06T10:30:00+07:00',
    actor: LEADER_ACTOR,
    actionType: 'reject',
    entityType: 'jamaah_payment',
    entityId: 9009,
    referenceNo: 'TRX-20250619-0009',
    zone: 'E',
    beforeValues: { status: 'pending' },
    afterValues: { status: 'cancelled' },
    changedKeys: ['status'],
    note: 'Bukti transfer tidak sesuai.',
  },
  {
    id: 106,
    occurredAt: '2026-12-05T13:10:00+07:00',
    actor: ADMIN_ACTOR,
    actionType: 'correct',
    entityType: 'jamaah_payment',
    entityId: 9003,
    referenceNo: 'TRX-20250315-0003',
    zone: 'A',
    beforeValues: { amount: 2000000, method: 'Transfer Bank' },
    afterValues: { amount: 2000000, method: 'Transfer Bank' },
    changedKeys: [],
    note: 'Koreksi catatan tanpa perubahan nominal.',
  },
  {
    id: 105,
    occurredAt: '2026-12-04T09:00:00+07:00',
    actor: ADMIN_ACTOR,
    actionType: 'deactivate',
    entityType: 'payment_item',
    entityId: 8,
    referenceNo: 'ITM-0008',
    zone: null,
    beforeValues: { isActive: true },
    afterValues: { isActive: false },
    changedKeys: ['isActive'],
    note: 'Item tidak lagi digunakan.',
  },
  {
    id: 104,
    occurredAt: '2026-12-02T11:45:00+07:00',
    actor: ADMIN_ACTOR_SECOND,
    actionType: 'reactivate',
    entityType: 'payment_item',
    entityId: 3,
    referenceNo: 'ITM-0003',
    zone: null,
    beforeValues: { isActive: false },
    afterValues: { isActive: true },
    changedKeys: ['isActive'],
    note: null,
  },
  {
    id: 103,
    occurredAt: '2026-11-30T10:20:00+07:00',
    actor: ADMIN_ACTOR,
    actionType: 'create',
    entityType: 'payment_item',
    entityId: 9,
    referenceNo: 'ITM-0009',
    zone: null,
    beforeValues: null,
    afterValues: {
      name: 'Syal SIMAK',
      description: 'Syal seragam jamaah SIMAK.',
      category: 'pilgrim_payment',
      amount: 150000,
      isActive: true,
    },
    changedKeys: [],
    note: null,
  },
  {
    id: 102,
    occurredAt: '2026-11-25T09:35:00+07:00',
    actor: ADMIN_ACTOR_SECOND,
    actionType: 'void',
    entityType: 'organization_transaction',
    entityId: 24,
    referenceNo: 'ORG-20251110-0024',
    zone: 'D',
    beforeValues: { status: 'posted' },
    afterValues: { status: 'cancelled' },
    changedKeys: ['status'],
    note: 'Transaksi ganda.',
  },
  {
    id: 101,
    occurredAt: '2026-11-20T10:00:00+07:00',
    actor: ADMIN_ACTOR,
    actionType: 'update',
    entityType: 'payment_item',
    entityId: 2,
    referenceNo: 'ITM-0002',
    zone: null,
    beforeValues: { amount: 29000000 },
    afterValues: { amount: 30000000 },
    changedKeys: ['amount'],
    note: null,
  },
];

const buildAuditRow = (seed) => ({
  ...seed,
  date: seed.occurredAt.slice(0, 10),
  actionLabel: AUDIT_ACTION_LABELS[seed.actionType],
  entityLabel: AUDIT_ENTITY_LABELS[seed.entityType],
  zoneLabel: seed.zone ? `Zona ${seed.zone}` : 'Global',
});

// APPEND-ONLY — MUTATIONS PUSH ONE ROW AND NEVER EDIT OR REMOVE A ROW
export const MOCK_FINANCE_AUDIT_LOGS = AUDIT_SEEDS.map(buildAuditRow);

// MUTATION SEQUENCES — FIXED COUNTERS, RESET ON RELOAD
let nextTransactionId = 9100;
let nextOrganizationTransactionId = 29;
let nextAuditId = 113;

const appendAuditLog = ({
  actionType,
  entityType,
  entityId,
  referenceNo,
  zone,
  beforeValues,
  afterValues,
  changedKeys,
  note,
  actorRole,
}) => {
  const id = nextAuditId;
  nextAuditId += 1;
  const occurredAt = deriveMutationTimestamp(id - 112);

  MOCK_FINANCE_AUDIT_LOGS.push(
    buildAuditRow({
      id,
      occurredAt,
      actor: actorRole === 'leader' ? LEADER_ACTOR : ADMIN_ACTOR,
      actionType,
      entityType,
      entityId,
      referenceNo,
      zone,
      beforeValues,
      afterValues,
      changedKeys,
      note,
    }),
  );

  return id;
};

const buildChangedKeys = (before = {}, after = {}) =>
  Object.keys(after).filter(
    (key) => JSON.stringify(before?.[key]) !== JSON.stringify(after?.[key]),
  );

const buildItemSnapshot = (item) => ({
  name: item.name,
  description: item.description,
  category: item.category,
  amount: item.amount,
  isActive: item.isActive,
});

const buildPaymentSnapshot = (row) => ({
  obligationId: row.obligationId,
  userId: row.jamaah?.userId ?? row.userId ?? null,
  amount: row.amount,
  currency: row.currency,
  originalCurrency: row.originalCurrency,
  originalAmount: row.originalAmount,
  exchangeRate: row.exchangeRate,
  exchangeRateDate: row.exchangeRateDate,
  method: row.method,
  paidAt: row.paidAt,
  status: row.status,
  notes: row.notes,
});

const buildObligationSnapshot = (obligation) => ({
  status: obligation.status,
  statusNote: obligation.statusNote,
});

const buildOrganizationSnapshot = (row) => ({
  zone: row.zone,
  type: row.type,
  amount: row.amount,
  description: row.description,
  party: row.party,
  relatedUserId: row.relatedJamaah?.userId ?? null,
  occurredAt: row.occurredAt,
  status: row.status,
  notes: row.notes,
});

const buildObligationSummary = (obligation) => ({
  id: obligation.obligationId,
  paymentItemId: obligation.paymentItemId,
  paymentItemName: obligation.paymentItemName,
  category: 'holy_land_payment',
  amount: obligation.amount,
  paidAmount: obligation.paidAmount,
  remainingAmount: obligation.remainingAmount,
  status: obligation.status,
  dueDate: obligation.dueDate,
  lastPaymentAt: obligation.lastPaymentAt,
});

const buildMutationTransaction = (row) => ({
  id: row.id,
  referenceNo: row.referenceNo,
  obligationId: row.obligationId,
  userId: row.jamaah.userId,
  paymentItemId: row.paymentItemId,
  paymentItemName: row.paymentItemName,
  category: row.category,
  amount: row.amount,
  currency: row.currency,
  originalCurrency: row.originalCurrency,
  originalAmount: row.originalAmount,
  exchangeRate: row.exchangeRate,
  exchangeRateDate: row.exchangeRateDate,
  method: row.method,
  paidAt: row.paidAt,
  status: row.paymentStatus,
  notes: row.notes,
  recordedBy: row.recordedBy,
});

const recalculateObligation = (obligation) => {
  obligation.remainingAmount = Math.max(
    obligation.amount - obligation.paidAmount,
    0,
  );

  if (!obligation.statusNote) {
    if (obligation.paidAmount <= 0) {
      obligation.status = 'unpaid';
    } else if (obligation.paidAmount >= obligation.amount) {
      obligation.status = 'paid';
    } else {
      obligation.status = 'partial';
    }
  }

  return obligation;
};

const findTransaction = (transactionId) =>
  MOCK_FINANCE_HOLY_LAND_TRANSACTIONS.find((row) => row.id === transactionId) ??
  null;

const findOrganizationTransaction = (transactionId) =>
  MOCK_FINANCE_ORGANIZATION_TRANSACTIONS.find(
    (row) => row.id === transactionId,
  ) ?? null;

const LEADER_ZONE_ERROR =
  'Anda tidak memiliki akses ke data di luar zona Anda.';

// PAYMENT ITEM HANDLERS
const handleGetPaymentItems = (params, role) => {
  const errors = {};
  const pagination = resolvePaginationParams(params, 'page', 'perPage', 1, 10);

  const search = readSearchText(params, 'search');
  if (search.error) errors.search = search.error;

  const category = readEnum(
    params,
    'category',
    [ALL_VALUE, 'pilgrim_payment', 'holy_land_payment'],
    ALL_VALUE,
    'category harus salah satu dari all, pilgrim_payment, holy_land_payment.',
  );
  if (category.error) errors.category = category.error;

  const status = readEnum(
    params,
    'status',
    [ALL_VALUE, 'active', 'inactive'],
    ALL_VALUE,
    'status harus salah satu dari all, active, inactive.',
  );
  if (status.error) errors.status = status.error;

  Object.assign(errors, pagination.errors);
  if (hasAnyError(errors)) return failed(errors);

  const rows = MOCK_FINANCE_PAYMENT_ITEMS.filter((item) => {
    if (
      search.value &&
      !matchesSearch(item.name, search.value) &&
      !matchesSearch(item.description, search.value)
    ) {
      return false;
    }
    if (category.value !== ALL_VALUE && item.category !== category.value) {
      return false;
    }
    if (status.value === 'active' && !item.isActive) return false;
    if (status.value === 'inactive' && item.isActive) return false;
    return true;
  }).sort((left, right) => {
    if (left.isActive !== right.isActive) return left.isActive ? -1 : 1;
    if (left.createdAt !== right.createdAt) {
      return compareText(right.createdAt, left.createdAt);
    }
    return right.id - left.id;
  });

  return succeed('Daftar item pembayaran berhasil diambil.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    summary: MOCK_FINANCE_PAYMENT_ITEM_SUMMARY,
    items: slicePage(rows, pagination.page, pagination.perPage),
    filterOptions: {
      categories: ['pilgrim_payment', 'holy_land_payment'],
      statuses: ['active', 'inactive'],
    },
    pagination: buildPagination(
      rows.length,
      pagination.page,
      pagination.perPage,
    ),
  });
};

const handleCreatePaymentItem = (params, role) => {
  const errors = {};
  const name = typeof params.name === 'string' ? params.name.trim() : '';
  const description =
    typeof params.description === 'string' && params.description.trim()
      ? params.description.trim()
      : null;

  if (!name) errors.name = 'Nama item pembayaran wajib diisi.';
  else if (name.length > 150) errors.name = 'name maksimal 150 karakter.';

  if (description && description.length > 255) {
    errors.description = 'description maksimal 255 karakter.';
  }

  if (!['pilgrim_payment', 'holy_land_payment'].includes(params.category)) {
    errors.category =
      'category harus salah satu dari all, pilgrim_payment, holy_land_payment.';
  }

  if (!Number.isInteger(params.amount) || params.amount < 1) {
    errors.amount = 'amount harus bilangan bulat positif.';
  }

  if (hasAnyError(errors)) return failed(errors);

  const id =
    MOCK_FINANCE_PAYMENT_ITEMS.reduce(
      (max, item) => Math.max(max, item.id),
      0,
    ) + 1;
  const item = {
    id,
    name,
    description,
    category: params.category,
    amount: params.amount,
    isActive: true,
    createdAt: MOCK_FINANCE_NOW,
    updatedAt: MOCK_FINANCE_NOW,
  };

  MOCK_FINANCE_PAYMENT_ITEMS.push(item);

  const auditId = appendAuditLog({
    actionType: 'create',
    entityType: 'payment_item',
    entityId: id,
    referenceNo: `ITM-${String(id).padStart(4, '0')}`,
    zone: null,
    beforeValues: null,
    afterValues: buildItemSnapshot(item),
    changedKeys: [],
    note: params.note ?? null,
    actorRole: role,
  });

  return succeed(
    'Item pembayaran berhasil dibuat dan diterapkan kepada seluruh jamaah.',
    {
      capabilities: MOCK_FINANCE_CAPABILITIES[role],
      scope: buildScope(role),
      item,
      assignment: { assignedCount: 148, skippedCount: 0 },
      auditId,
    },
  );
};

const handleUpdatePaymentItem = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.itemId) || params.itemId < 1) {
    errors.itemId = 'itemId harus bilangan bulat positif.';
  }

  const item = getPaymentItem(params.itemId);
  if (!errors.itemId && !item) {
    errors.itemId = 'Item pembayaran tidak ditemukan.';
  }

  const name = typeof params.name === 'string' ? params.name.trim() : '';
  const description =
    typeof params.description === 'string' && params.description.trim()
      ? params.description.trim()
      : null;

  if (!name) errors.name = 'Nama item pembayaran wajib diisi.';
  else if (name.length > 150) errors.name = 'name maksimal 150 karakter.';

  if (description && description.length > 255) {
    errors.description = 'description maksimal 255 karakter.';
  }

  if (!['pilgrim_payment', 'holy_land_payment'].includes(params.category)) {
    errors.category =
      'category harus salah satu dari all, pilgrim_payment, holy_land_payment.';
  }

  if (!Number.isInteger(params.amount) || params.amount < 1) {
    errors.amount = 'amount harus bilangan bulat positif.';
  }

  if (hasAnyError(errors)) return failed(errors);

  const beforeValues = buildItemSnapshot(item);
  item.name = name;
  item.description = description;
  item.category = params.category;
  item.amount = params.amount;
  item.updatedAt = MOCK_FINANCE_NOW;

  const afterValues = buildItemSnapshot(item);
  const preservedCount = MOCK_FINANCE_HOLY_LAND_OBLIGATIONS.filter(
    (obligation) => obligation.paymentItemId === item.id,
  ).length;

  const auditId = appendAuditLog({
    actionType: 'update',
    entityType: 'payment_item',
    entityId: item.id,
    referenceNo: `ITM-${String(item.id).padStart(4, '0')}`,
    zone: null,
    beforeValues,
    afterValues,
    changedKeys: buildChangedKeys(beforeValues, afterValues),
    note: params.note ?? null,
    actorRole: role,
  });

  return succeed('Item pembayaran berhasil diperbarui.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    item,
    obligationImpact: { updatedCount: 0, preservedCount },
    auditId,
  });
};

const handleSetPaymentItemActive = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.itemId) || params.itemId < 1) {
    errors.itemId = 'itemId harus bilangan bulat positif.';
  }

  const item = getPaymentItem(params.itemId);
  if (!errors.itemId && !item) {
    errors.itemId = 'Item pembayaran tidak ditemukan.';
  }

  if (typeof params.isActive !== 'boolean') {
    errors.isActive = 'isActive harus berupa boolean.';
  }

  if (
    params.note !== undefined &&
    params.note !== null &&
    (typeof params.note !== 'string' || params.note.length > 255)
  ) {
    errors.note = 'note maksimal 255 karakter.';
  }

  if (hasAnyError(errors)) return failed(errors);

  const targetState = params.isActive;
  const isIdempotent = item.isActive === targetState;
  let auditId = nextAuditId - 1;

  if (!isIdempotent) {
    const beforeValues = { isActive: item.isActive };
    item.isActive = targetState;
    item.updatedAt = MOCK_FINANCE_NOW;
    const afterValues = { isActive: item.isActive };

    auditId = appendAuditLog({
      actionType: targetState ? 'reactivate' : 'deactivate',
      entityType: 'payment_item',
      entityId: item.id,
      referenceNo: `ITM-${String(item.id).padStart(4, '0')}`,
      zone: null,
      beforeValues,
      afterValues,
      changedKeys: ['isActive'],
      note: params.note ?? null,
      actorRole: role,
    });
  }

  return succeed(
    targetState
      ? 'Item pembayaran berhasil diaktifkan kembali.'
      : 'Item pembayaran berhasil dinonaktifkan.',
    {
      capabilities: MOCK_FINANCE_CAPABILITIES[role],
      scope: buildScope(role),
      item,
      auditId,
    },
  );
};

// Tanah Suci READ HANDLER
const handleGetHolyLandPaymentReport = (params, role) => {
  const errors = {};

  const searchJamaah = readSearchText(params, 'searchJamaah');
  if (searchJamaah.error) errors.searchJamaah = searchJamaah.error;

  const searchItem = readSearchText(params, 'searchItem');
  if (searchItem.error) errors.searchItem = searchItem.error;

  const zone = readEnum(
    params,
    'zone',
    [ALL_VALUE, ...ZONE_VALUES],
    ALL_VALUE,
    "zone harus 'all' atau salah satu dari A, B, C, D, E, F.",
  );
  if (zone.error) errors.zone = zone.error;

  const status = readEnum(
    params,
    'status',
    [ALL_VALUE, 'paid', 'partial', 'unpaid'],
    ALL_VALUE,
    'status harus salah satu dari all, paid, partial, unpaid.',
  );
  if (status.error) errors.status = status.error;

  const startDate = readDateFilter(params, 'startDate');
  if (startDate.error) errors.startDate = startDate.error;

  const endDate = readDateFilter(params, 'endDate');
  if (endDate.error) errors.endDate = endDate.error;

  if (
    !errors.startDate &&
    !errors.endDate &&
    startDate.value !== ALL_VALUE &&
    endDate.value !== ALL_VALUE &&
    startDate.value > endDate.value
  ) {
    errors.startDate = 'startDate tidak boleh melebihi endDate.';
  }

  const pagination = resolvePaginationParams(params, 'page', 'perPage', 1, 10);
  Object.assign(errors, pagination.errors);

  const obligationPagination = resolvePaginationParams(
    params,
    'obligationPage',
    'obligationPerPage',
    1,
    10,
  );
  Object.assign(errors, obligationPagination.errors);

  if (hasAnyError(errors)) return failed(errors);

  const transactions = MOCK_FINANCE_HOLY_LAND_TRANSACTIONS.filter((row) => {
    if (
      searchJamaah.value &&
      !matchesSearch(row.jamaah.fullName, searchJamaah.value)
    ) {
      return false;
    }
    if (
      searchItem.value &&
      !matchesSearch(row.paymentItemName, searchItem.value)
    ) {
      return false;
    }
    if (zone.value !== ALL_VALUE && row.zone !== zone.value) return false;
    if (status.value !== ALL_VALUE && row.status !== status.value) return false;
    if (startDate.value !== ALL_VALUE && row.date < startDate.value)
      return false;
    if (endDate.value !== ALL_VALUE && row.date > endDate.value) return false;
    return true;
  }).sort((left, right) => {
    if (left.paidAt !== right.paidAt) {
      return compareText(right.paidAt, left.paidAt);
    }
    return right.id - left.id;
  });

  const obligations = MOCK_FINANCE_HOLY_LAND_OBLIGATIONS.filter(
    (obligation) => {
      if (
        searchJamaah.value &&
        !matchesSearch(obligation.jamaah.fullName, searchJamaah.value)
      ) {
        return false;
      }
      if (
        searchItem.value &&
        !matchesSearch(obligation.paymentItemName, searchItem.value)
      ) {
        return false;
      }
      if (zone.value !== ALL_VALUE && obligation.zone !== zone.value) {
        return false;
      }
      if (status.value !== ALL_VALUE && obligation.status !== status.value) {
        return false;
      }
      return true;
    },
  ).sort((left, right) => {
    const byName = compareText(left.jamaah.fullName, right.jamaah.fullName);
    if (byName !== 0) return byName;
    return left.obligationId - right.obligationId;
  });

  return succeed('Laporan Tanah Suci Payment berhasil diambil.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    summary: MOCK_FINANCE_HOLY_LAND_REPORT.summary,
    statusBreakdown: MOCK_FINANCE_HOLY_LAND_REPORT.statusBreakdown,
    transactions: slicePage(transactions, pagination.page, pagination.perPage),
    obligations: slicePage(
      obligations,
      obligationPagination.page,
      obligationPagination.perPage,
    ),
    pagination: buildPagination(
      transactions.length,
      pagination.page,
      pagination.perPage,
    ),
    obligationPagination: buildPagination(
      obligations.length,
      obligationPagination.page,
      obligationPagination.perPage,
    ),
  });
};

// AUDIT READ HANDLER — LEADER IS FORCED TO THE SESSION ZONE
const handleGetFinanceAuditLogs = (params, role) => {
  const errors = {};

  const search = readSearchText(params, 'search');
  if (search.error) errors.search = search.error;

  const requestedZone =
    params.zone === undefined || params.zone === null ? ALL_VALUE : params.zone;

  if (role === 'leader') {
    if (requestedZone !== ALL_VALUE && requestedZone !== SESSION_ZONE) {
      errors.zone = "zone harus 'all' atau zona Anda sendiri.";
    }
  } else if (![ALL_VALUE, 'global', ...ZONE_VALUES].includes(requestedZone)) {
    errors.zone =
      "zone harus 'all', 'global', atau salah satu dari A, B, C, D, E, F.";
  }

  const entityType = readEnum(
    params,
    'entityType',
    [ALL_VALUE, ...AUDIT_ENTITY_TYPES],
    ALL_VALUE,
    `entityType harus salah satu dari all, ${AUDIT_ENTITY_TYPES.join(', ')}.`,
  );
  if (entityType.error) errors.entityType = entityType.error;

  const actionType = readEnum(
    params,
    'actionType',
    [ALL_VALUE, ...AUDIT_ACTION_TYPES],
    ALL_VALUE,
    'actionType tidak valid.',
  );
  if (actionType.error) errors.actionType = actionType.error;

  const startDate = readDateFilter(params, 'startDate');
  if (startDate.error) errors.startDate = startDate.error;

  const endDate = readDateFilter(params, 'endDate');
  if (endDate.error) errors.endDate = endDate.error;

  if (
    !errors.startDate &&
    !errors.endDate &&
    startDate.value !== ALL_VALUE &&
    endDate.value !== ALL_VALUE &&
    startDate.value > endDate.value
  ) {
    errors.startDate = 'startDate tidak boleh melebihi endDate.';
  }

  const pagination = resolvePaginationParams(params, 'page', 'perPage', 1, 10);
  Object.assign(errors, pagination.errors);

  if (hasAnyError(errors)) return failed(errors);

  const rows = MOCK_FINANCE_AUDIT_LOGS.filter((row) => {
    if (role === 'leader') {
      if (row.zone !== SESSION_ZONE) return false;
    } else if (requestedZone === 'global') {
      if (row.zone !== null) return false;
    } else if (requestedZone !== ALL_VALUE && row.zone !== requestedZone) {
      return false;
    }

    if (entityType.value !== ALL_VALUE && row.entityType !== entityType.value) {
      return false;
    }
    if (actionType.value !== ALL_VALUE && row.actionType !== actionType.value) {
      return false;
    }
    if (startDate.value !== ALL_VALUE && row.date < startDate.value) {
      return false;
    }
    if (endDate.value !== ALL_VALUE && row.date > endDate.value) return false;

    if (search.value) {
      const matchesActor = matchesSearch(row.actor.fullName, search.value);
      const matchesReference = matchesSearch(row.referenceNo, search.value);
      const matchesEntity = matchesSearch(row.entityLabel, search.value);
      const matchesEntityId = matchesSearch(row.entityId, search.value);
      if (
        !matchesActor &&
        !matchesReference &&
        !matchesEntity &&
        !matchesEntityId
      ) {
        return false;
      }
    }

    return true;
  }).sort((left, right) => {
    if (left.occurredAt !== right.occurredAt) {
      return compareText(right.occurredAt, left.occurredAt);
    }
    return right.id - left.id;
  });

  const changeTypes = new Set([
    'update',
    'correct',
    'verify',
    'reject',
    'manual_override',
  ]);

  const summary = {
    totalActivities: rows.length,
    todayActivities: rows.filter((row) => row.date === nowDate()).length,
    changeActivities: rows.filter((row) => changeTypes.has(row.actionType))
      .length,
    entityTypeCount: new Set(rows.map((row) => row.entityType)).size,
  };

  return succeed('Log audit keuangan berhasil diambil.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(
      role,
      role === 'admin' && requestedZone !== ALL_VALUE
        ? requestedZone
        : ALL_VALUE,
    ),
    summary,
    items: slicePage(rows, pagination.page, pagination.perPage),
    filterOptions: {
      zones: role === 'leader' ? [SESSION_ZONE] : ['global', ...ZONE_VALUES],
      entityTypes: AUDIT_ENTITY_TYPES,
      actionTypes: AUDIT_ACTION_TYPES,
    },
    pagination: buildPagination(
      rows.length,
      pagination.page,
      pagination.perPage,
    ),
  });
};

// PAYMENT MUTATION HANDLERS
const handleRecordJamaahPayment = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.obligationId) || params.obligationId < 1) {
    errors.obligationId = 'obligationId harus bilangan bulat positif.';
  }

  const obligation = findObligation(params.obligationId);
  if (!errors.obligationId && !obligation) {
    errors.obligationId = 'Kewajiban pembayaran tidak ditemukan.';
  }

  if (!['IDR', 'SAR'].includes(params.currency)) {
    errors.currency = 'currency harus salah satu dari IDR, SAR.';
  }

  const isSar = params.currency === 'SAR';

  if (!isSar) {
    if (!Number.isInteger(params.amount) || params.amount < 1) {
      errors.amount = 'amount harus bilangan bulat positif.';
    } else if (obligation && params.amount > obligation.remainingAmount) {
      errors.amount = 'Nominal pembayaran melebihi sisa kewajiban.';
    }
  } else {
    if (params.amount !== undefined && params.amount !== null) {
      errors.amount = 'amount harus dikosongkan untuk pembayaran SAR.';
    }
    const originalAmount = params.originalAmount;
    if (
      typeof originalAmount !== 'number' ||
      !Number.isFinite(originalAmount) ||
      originalAmount <= 0 ||
      Math.round(originalAmount * 100) !== originalAmount * 100
    ) {
      errors.originalAmount = 'originalAmount harus berupa angka lebih dari 0.';
    }
  }

  if (!isDateOrTimestamp(params.paidAt)) {
    errors.paidAt =
      'paidAt harus berupa tanggal berformat YYYY-MM-DD atau timestamp ISO-8601.';
  }

  if (
    params.method !== undefined &&
    params.method !== null &&
    (typeof params.method !== 'string' || params.method.length > 60)
  ) {
    errors.method = 'method maksimal 60 karakter.';
  }

  if (
    params.notes !== undefined &&
    params.notes !== null &&
    (typeof params.notes !== 'string' || params.notes.length > 255)
  ) {
    errors.notes = 'notes maksimal 255 karakter.';
  }

  if (
    params.note !== undefined &&
    params.note !== null &&
    (typeof params.note !== 'string' || params.note.length > 255)
  ) {
    errors.note = 'note maksimal 255 karakter.';
  }

  if (hasAnyError(errors)) return failed(errors);

  if (role === 'leader' && obligation.zone !== SESSION_ZONE) {
    return unauthorized(LEADER_ZONE_ERROR);
  }

  const paidDate = params.paidAt.slice(0, 10);
  const amount = isSar
    ? Math.round(params.originalAmount * MOCK_FINANCE_FX_RATE)
    : params.amount;
  const id = nextTransactionId;
  nextTransactionId += 1;

  const row = {
    id,
    referenceNo: `TRX-${paidDate.replace(/-/g, '')}-${String(
      id - 9000,
    ).padStart(4, '0')}`,
    obligationId: obligation.obligationId,
    paidAt: toWibTimestamp(params.paidAt),
    date: paidDate,
    jamaah: { ...obligation.jamaah },
    zone: obligation.zone,
    paymentItemId: obligation.paymentItemId,
    paymentItemName: obligation.paymentItemName,
    category: 'holy_land_payment',
    amount,
    currency: 'IDR',
    originalCurrency: isSar ? 'SAR' : null,
    originalAmount: isSar ? params.originalAmount : null,
    exchangeRate: isSar ? MOCK_FINANCE_FX_RATE : null,
    exchangeRateDate: isSar ? paidDate : null,
    method: params.method ?? null,
    status: obligation.status,
    paymentStatus: 'pending',
    notes: params.notes ?? null,
    recordedBy:
      role === 'leader' ? LEADER_ACTOR.fullName : ADMIN_ACTOR.fullName,
  };

  MOCK_FINANCE_HOLY_LAND_TRANSACTIONS.push(row);

  const auditId = appendAuditLog({
    actionType: 'create',
    entityType: 'jamaah_payment',
    entityId: id,
    referenceNo: row.referenceNo,
    zone: obligation.zone,
    beforeValues: null,
    afterValues: buildPaymentSnapshot(row),
    changedKeys: [],
    note: params.note ?? null,
    actorRole: role,
  });

  return succeed('Pembayaran jamaah berhasil dicatat.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    transaction: buildMutationTransaction(row),
    obligation: buildObligationSummary(obligation),
    auditId,
  });
};

const handleUpdateJamaahPayment = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.transactionId) || params.transactionId < 1) {
    errors.transactionId = 'transactionId harus bilangan bulat positif.';
  }

  const row = findTransaction(params.transactionId);
  if (!errors.transactionId && !row) {
    errors.transactionId = 'Transaksi tidak ditemukan.';
  }

  if (row && row.paymentStatus === 'cancelled') {
    errors.transactionId = 'Transaksi yang ditolak tidak dapat diubah.';
  }

  if (
    typeof params.note !== 'string' ||
    !params.note.trim() ||
    params.note.length > 255
  ) {
    errors.note = params.note
      ? 'note maksimal 255 karakter.'
      : 'note wajib diisi untuk aksi ini.';
  }

  const currency = params.currency ?? row?.originalCurrency ?? 'IDR';

  if (!['IDR', 'SAR'].includes(currency)) {
    errors.currency = 'currency harus salah satu dari IDR, SAR.';
  }

  if (currency === 'SAR') {
    if (params.amount !== undefined && params.amount !== null) {
      errors.amount = 'amount harus dikosongkan untuk pembayaran SAR.';
    }
    const originalAmount = params.originalAmount ?? row?.originalAmount;
    if (
      typeof originalAmount !== 'number' ||
      !Number.isFinite(originalAmount) ||
      originalAmount <= 0 ||
      Math.round(originalAmount * 100) !== originalAmount * 100
    ) {
      errors.originalAmount = 'originalAmount harus berupa angka lebih dari 0.';
    }
  } else {
    const amount = params.amount ?? row?.amount;
    if (!Number.isInteger(amount) || amount < 1) {
      errors.amount = 'amount harus bilangan bulat positif.';
    } else if (
      row &&
      amount >
        row.amount + (findObligation(row.obligationId)?.remainingAmount ?? 0)
    ) {
      errors.amount = 'Nominal pembayaran melebihi sisa kewajiban.';
    }
  }

  if (
    params.paidAt !== undefined &&
    params.paidAt !== null &&
    !isDateOrTimestamp(params.paidAt)
  ) {
    errors.paidAt =
      'paidAt harus berupa tanggal berformat YYYY-MM-DD atau timestamp ISO-8601.';
  }

  if (
    params.method !== undefined &&
    params.method !== null &&
    (typeof params.method !== 'string' || params.method.length > 60)
  ) {
    errors.method = 'method maksimal 60 karakter.';
  }

  if (
    params.notes !== undefined &&
    params.notes !== null &&
    (typeof params.notes !== 'string' || params.notes.length > 255)
  ) {
    errors.notes = 'notes maksimal 255 karakter.';
  }

  if (hasAnyError(errors)) return failed(errors);

  if (role === 'leader' && row.zone !== SESSION_ZONE) {
    return unauthorized(LEADER_ZONE_ERROR);
  }

  const obligation = findObligation(row.obligationId);
  const beforeValues = buildPaymentSnapshot(row);
  const previousAmount = row.amount;
  const wasCounted = ['posted', 'corrected'].includes(row.paymentStatus);

  if (currency === 'SAR') {
    row.originalCurrency = 'SAR';
    row.originalAmount = params.originalAmount ?? row.originalAmount;
    row.exchangeRate = row.exchangeRate ?? MOCK_FINANCE_FX_RATE;
    row.exchangeRateDate = row.exchangeRateDate ?? row.date;
    row.amount = Math.round(row.originalAmount * row.exchangeRate);
  } else {
    row.amount = params.amount ?? row.amount;
    row.originalCurrency = null;
    row.originalAmount = null;
    row.exchangeRate = null;
    row.exchangeRateDate = null;
  }

  if (params.paidAt !== undefined && params.paidAt !== null) {
    row.paidAt = toWibTimestamp(params.paidAt);
    row.date = params.paidAt.slice(0, 10);
  }

  row.method = params.method ?? row.method;
  row.notes = params.notes ?? row.notes;
  row.paymentStatus = 'corrected';

  if (wasCounted) {
    obligation.paidAmount = Math.max(
      obligation.paidAmount - previousAmount + row.amount,
      0,
    );
    recalculateObligation(obligation);
  }

  row.status = obligation.status;

  const afterValues = buildPaymentSnapshot(row);
  const auditId = appendAuditLog({
    actionType: 'correct',
    entityType: 'jamaah_payment',
    entityId: row.id,
    referenceNo: row.referenceNo,
    zone: row.zone,
    beforeValues,
    afterValues,
    changedKeys: buildChangedKeys(beforeValues, afterValues),
    note: params.note,
    actorRole: role,
  });

  return succeed('Pembayaran jamaah berhasil dikoreksi.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    transaction: buildMutationTransaction(row),
    obligation: buildObligationSummary(obligation),
    auditId,
  });
};

const handleVerifyJamaahPayment = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.transactionId) || params.transactionId < 1) {
    errors.transactionId = 'transactionId harus bilangan bulat positif.';
  }

  const row = findTransaction(params.transactionId);
  if (!errors.transactionId && !row) {
    errors.transactionId = 'Transaksi tidak ditemukan.';
  }

  if (row && row.paymentStatus === 'cancelled') {
    errors.transactionId = 'Transaksi yang ditolak tidak dapat diverifikasi.';
  }

  if (
    params.note !== undefined &&
    params.note !== null &&
    (typeof params.note !== 'string' || params.note.length > 255)
  ) {
    errors.note = 'note maksimal 255 karakter.';
  }

  if (hasAnyError(errors)) return failed(errors);

  if (role === 'leader' && row.zone !== SESSION_ZONE) {
    return unauthorized(LEADER_ZONE_ERROR);
  }

  const obligation = findObligation(row.obligationId);
  let auditId = nextAuditId - 1;

  if (row.paymentStatus !== 'posted') {
    const previousStatus = row.paymentStatus;
    row.paymentStatus = 'posted';
    obligation.paidAmount += row.amount;
    recalculateObligation(obligation);
    row.status = obligation.status;

    auditId = appendAuditLog({
      actionType: 'verify',
      entityType: 'jamaah_payment',
      entityId: row.id,
      referenceNo: row.referenceNo,
      zone: row.zone,
      beforeValues: { status: previousStatus },
      afterValues: { status: 'posted' },
      changedKeys: ['status'],
      note: params.note ?? null,
      actorRole: role,
    });
  }

  return succeed('Pembayaran jamaah berhasil diverifikasi.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    transaction: buildMutationTransaction(row),
    obligation: buildObligationSummary(obligation),
    auditId,
  });
};

const handleRejectJamaahPayment = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.transactionId) || params.transactionId < 1) {
    errors.transactionId = 'transactionId harus bilangan bulat positif.';
  }

  const row = findTransaction(params.transactionId);
  if (!errors.transactionId && !row) {
    errors.transactionId = 'Transaksi tidak ditemukan.';
  }

  if (
    typeof params.note !== 'string' ||
    !params.note.trim() ||
    params.note.length > 255
  ) {
    errors.note = params.note
      ? 'note maksimal 255 karakter.'
      : 'note wajib diisi untuk aksi ini.';
  }

  if (hasAnyError(errors)) return failed(errors);

  if (role === 'leader' && row.zone !== SESSION_ZONE) {
    return unauthorized(LEADER_ZONE_ERROR);
  }

  const obligation = findObligation(row.obligationId);
  let auditId = nextAuditId - 1;

  if (row.paymentStatus !== 'cancelled') {
    const previousStatus = row.paymentStatus;
    const wasCounted = ['posted', 'corrected'].includes(previousStatus);

    row.paymentStatus = 'cancelled';
    if (wasCounted) {
      obligation.paidAmount = Math.max(obligation.paidAmount - row.amount, 0);
      recalculateObligation(obligation);
    }
    row.status = obligation.status;

    auditId = appendAuditLog({
      actionType: 'reject',
      entityType: 'jamaah_payment',
      entityId: row.id,
      referenceNo: row.referenceNo,
      zone: row.zone,
      beforeValues: { status: previousStatus },
      afterValues: { status: 'cancelled' },
      changedKeys: ['status'],
      note: params.note,
      actorRole: role,
    });
  }

  return succeed('Pembayaran jamaah berhasil ditolak.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    transaction: buildMutationTransaction(row),
    obligation: buildObligationSummary(obligation),
    auditId,
  });
};

const handleOverrideObligationStatus = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.obligationId) || params.obligationId < 1) {
    errors.obligationId = 'obligationId harus bilangan bulat positif.';
  }

  const obligation = findObligation(params.obligationId);
  if (!errors.obligationId && !obligation) {
    errors.obligationId = 'Kewajiban pembayaran tidak ditemukan.';
  }

  if (!['paid', 'partial', 'unpaid'].includes(params.status)) {
    errors.status = 'status harus salah satu dari paid, partial, unpaid.';
  }

  const statusNote =
    typeof params.statusNote === 'string' ? params.statusNote.trim() : '';
  if (!statusNote) {
    errors.statusNote = 'statusNote wajib diisi untuk perubahan status manual.';
  } else if (statusNote.length > 255) {
    errors.statusNote = 'statusNote maksimal 255 karakter.';
  }

  if (hasAnyError(errors)) return failed(errors);

  if (role === 'leader' && obligation.zone !== SESSION_ZONE) {
    return unauthorized(LEADER_ZONE_ERROR);
  }

  const beforeValues = buildObligationSnapshot(obligation);
  obligation.status = params.status;
  obligation.statusNote = statusNote;
  const afterValues = buildObligationSnapshot(obligation);

  const auditId = appendAuditLog({
    actionType: 'manual_override',
    entityType: 'jamaah_obligation',
    entityId: obligation.obligationId,
    referenceNo: `OPB-2026-${String(obligation.obligationId).padStart(4, '0')}`,
    zone: obligation.zone,
    beforeValues,
    afterValues,
    changedKeys: buildChangedKeys(beforeValues, afterValues),
    note: statusNote,
    actorRole: role,
  });

  return succeed('Status kewajiban berhasil diperbarui.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    obligation: buildObligationSummary(obligation),
    auditId,
  });
};

// ORGANIZATION MUTATION HANDLERS
const handleRecordOrganizationTransaction = (params, role) => {
  const errors = {};
  const zone = role === 'leader' ? SESSION_ZONE : params.zone;

  if (role === 'admin' && !ZONE_VALUES.includes(zone)) {
    errors.zone = "zone harus 'all' atau salah satu dari A, B, C, D, E, F.";
  }

  if (!['income', 'expense'].includes(params.type)) {
    errors.type = 'type harus salah satu dari income, expense.';
  }

  if (!Number.isInteger(params.amount) || params.amount < 1) {
    errors.amount = 'amount harus bilangan bulat positif.';
  }

  const description =
    typeof params.description === 'string' ? params.description.trim() : '';
  if (!description) {
    errors.description = 'description wajib diisi.';
  } else if (description.length > 255) {
    errors.description = 'description maksimal 255 karakter.';
  }

  if (
    params.party !== undefined &&
    params.party !== null &&
    (typeof params.party !== 'string' || params.party.length > 150)
  ) {
    errors.party = 'party maksimal 150 karakter.';
  }

  if (!isDateOrTimestamp(params.occurredAt)) {
    errors.occurredAt =
      'occurredAt harus berupa tanggal berformat YYYY-MM-DD atau timestamp ISO-8601.';
  }

  if (
    params.notes !== undefined &&
    params.notes !== null &&
    (typeof params.notes !== 'string' || params.notes.length > 255)
  ) {
    errors.notes = 'notes maksimal 255 karakter.';
  }

  const relatedUserId = params.relatedUserId ?? null;
  const relatedJamaah = relatedUserId
    ? (MOCK_FINANCE_JAMAAH[relatedUserId] ?? null)
    : null;

  if (relatedUserId !== null) {
    if (!Number.isInteger(relatedUserId) || relatedUserId < 1) {
      errors.relatedUserId = 'relatedUserId harus bilangan bulat positif.';
    } else if (!relatedJamaah) {
      errors.relatedUserId = 'Jamaah tidak ditemukan.';
    } else if (role === 'leader' && relatedJamaah.zone !== SESSION_ZONE) {
      return unauthorized(LEADER_ZONE_ERROR);
    }
  }

  if (hasAnyError(errors)) return failed(errors);

  const id = nextOrganizationTransactionId;
  nextOrganizationTransactionId += 1;
  const date = params.occurredAt.slice(0, 10);

  const row = buildOrganizationTransaction({
    id,
    date,
    type: params.type,
    description,
    party: params.party ?? null,
    amount: params.amount,
    zone,
    status: 'posted',
    notes: params.notes ?? null,
    relatedUserId: relatedJamaah ? relatedJamaah.userId : null,
    recordedBy:
      role === 'leader' ? LEADER_ACTOR.fullName : ADMIN_ACTOR.fullName,
  });

  MOCK_FINANCE_ORGANIZATION_TRANSACTIONS.push(row);

  const auditId = appendAuditLog({
    actionType: 'create',
    entityType: 'organization_transaction',
    entityId: id,
    referenceNo: row.referenceNo,
    zone,
    beforeValues: null,
    afterValues: buildOrganizationSnapshot(row),
    changedKeys: [],
    note: params.note ?? null,
    actorRole: role,
  });

  return succeed('Transaksi keuangan organisasi berhasil dicatat.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    transaction: { ...row },
    auditId,
  });
};

const handleUpdateOrganizationTransaction = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.transactionId) || params.transactionId < 1) {
    errors.transactionId = 'transactionId harus bilangan bulat positif.';
  }

  const row = findOrganizationTransaction(params.transactionId);
  if (!errors.transactionId && !row) {
    errors.transactionId = 'Transaksi tidak ditemukan.';
  }

  if (row && row.status === 'cancelled') {
    errors.transactionId = 'Transaksi yang dibatalkan tidak dapat diubah.';
  }

  if (
    typeof params.note !== 'string' ||
    !params.note.trim() ||
    params.note.length > 255
  ) {
    errors.note = params.note
      ? 'note maksimal 255 karakter.'
      : 'note wajib diisi untuk aksi ini.';
  }

  if (role === 'admin' && params.zone !== undefined) {
    if (!ZONE_VALUES.includes(params.zone)) {
      errors.zone = "zone harus 'all' atau salah satu dari A, B, C, D, E, F.";
    }
  }

  if (
    params.type !== undefined &&
    !['income', 'expense'].includes(params.type)
  ) {
    errors.type = 'type harus salah satu dari income, expense.';
  }

  if (
    params.amount !== undefined &&
    (!Number.isInteger(params.amount) || params.amount < 1)
  ) {
    errors.amount = 'amount harus bilangan bulat positif.';
  }

  if (params.description !== undefined) {
    const description =
      typeof params.description === 'string' ? params.description.trim() : '';
    if (!description) errors.description = 'description wajib diisi.';
    else if (description.length > 255) {
      errors.description = 'description maksimal 255 karakter.';
    }
  }

  if (
    params.party !== undefined &&
    params.party !== null &&
    (typeof params.party !== 'string' || params.party.length > 150)
  ) {
    errors.party = 'party maksimal 150 karakter.';
  }

  if (
    params.occurredAt !== undefined &&
    !isDateOrTimestamp(params.occurredAt)
  ) {
    errors.occurredAt =
      'occurredAt harus berupa tanggal berformat YYYY-MM-DD atau timestamp ISO-8601.';
  }

  if (
    params.notes !== undefined &&
    params.notes !== null &&
    (typeof params.notes !== 'string' || params.notes.length > 255)
  ) {
    errors.notes = 'notes maksimal 255 karakter.';
  }

  if (params.relatedUserId !== undefined && params.relatedUserId !== null) {
    if (!Number.isInteger(params.relatedUserId) || params.relatedUserId < 1) {
      errors.relatedUserId = 'relatedUserId harus bilangan bulat positif.';
    } else if (!MOCK_FINANCE_JAMAAH[params.relatedUserId]) {
      errors.relatedUserId = 'Jamaah tidak ditemukan.';
    }
  }

  if (hasAnyError(errors)) return failed(errors);

  if (role === 'leader' && row.zone !== SESSION_ZONE) {
    return unauthorized(LEADER_ZONE_ERROR);
  }

  const beforeValues = buildOrganizationSnapshot(row);

  if (role === 'admin' && params.zone !== undefined) row.zone = params.zone;
  if (params.type !== undefined) {
    row.type = params.type;
    row.direction = params.type === 'income' ? 'in' : 'out';
  }
  if (params.amount !== undefined) row.amount = params.amount;
  if (params.description !== undefined) {
    row.description = params.description.trim();
  }
  if (params.party !== undefined) row.party = params.party ?? null;
  if (params.relatedUserId !== undefined) {
    const relatedJamaah = params.relatedUserId
      ? MOCK_FINANCE_JAMAAH[params.relatedUserId]
      : null;
    row.relatedJamaah = relatedJamaah
      ? { userId: relatedJamaah.userId, fullName: relatedJamaah.fullName }
      : null;
  }
  if (params.occurredAt !== undefined) {
    row.occurredAt = toWibTimestamp(params.occurredAt);
    row.date = params.occurredAt.slice(0, 10);
  }
  if (params.notes !== undefined) row.notes = params.notes ?? null;

  row.isCorrected = true;
  row.status = 'corrected';

  const afterValues = buildOrganizationSnapshot(row);
  const auditId = appendAuditLog({
    actionType: 'correct',
    entityType: 'organization_transaction',
    entityId: row.id,
    referenceNo: row.referenceNo,
    zone: row.zone,
    beforeValues,
    afterValues,
    changedKeys: buildChangedKeys(beforeValues, afterValues),
    note: params.note,
    actorRole: role,
  });

  return succeed('Transaksi keuangan organisasi berhasil dikoreksi.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    transaction: { ...row },
    auditId,
  });
};

const handleVoidOrganizationTransaction = (params, role) => {
  const errors = {};

  if (!Number.isInteger(params.transactionId) || params.transactionId < 1) {
    errors.transactionId = 'transactionId harus bilangan bulat positif.';
  }

  const row = findOrganizationTransaction(params.transactionId);
  if (!errors.transactionId && !row) {
    errors.transactionId = 'Transaksi tidak ditemukan.';
  }

  if (
    typeof params.note !== 'string' ||
    !params.note.trim() ||
    params.note.length > 255
  ) {
    errors.note = params.note
      ? 'note maksimal 255 karakter.'
      : 'note wajib diisi untuk aksi ini.';
  }

  if (hasAnyError(errors)) return failed(errors);

  if (role === 'leader' && row.zone !== SESSION_ZONE) {
    return unauthorized(LEADER_ZONE_ERROR);
  }

  let auditId = nextAuditId - 1;

  if (row.status !== 'cancelled') {
    const previousStatus = row.status;
    row.status = 'cancelled';
    row.rawStatus = 'void';
    row.isCorrected = false;

    auditId = appendAuditLog({
      actionType: 'void',
      entityType: 'organization_transaction',
      entityId: row.id,
      referenceNo: row.referenceNo,
      zone: row.zone,
      beforeValues: { status: previousStatus },
      afterValues: { status: 'cancelled' },
      changedKeys: ['status'],
      note: params.note,
      actorRole: role,
    });
  }

  return succeed('Transaksi keuangan organisasi berhasil dibatalkan.', {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: buildScope(role),
    transaction: { ...row },
    auditId,
  });
};

const ADMIN_ONLY_ACTIONS = [
  'get_payment_items',
  'create_payment_item',
  'update_payment_item',
  'set_payment_item_active',
  'get_holy_land_payment_report',
];

/**
 * SINGLE MOCK DISPATCHER — ACTION IN, CONTRACT ENVELOPE OUT
 * Example: mockFinanceAdminOnlyResponse('get_payment_items', {}, { role: 'admin' })
 *   → { status: 'success', message: 'Daftar item pembayaran berhasil diambil.', data: { … } }
 */
export function mockFinanceAdminOnlyResponse(
  action,
  params = {},
  options = {},
) {
  const role =
    String(options?.role ?? 'admin').toLowerCase() === 'leader'
      ? 'leader'
      : 'admin';

  if (ADMIN_ONLY_ACTIONS.includes(action) && role === 'leader') {
    return unauthorized('Aksi ini hanya dapat diakses oleh admin.');
  }

  switch (action) {
    case 'get_payment_items':
      return handleGetPaymentItems(params, role);
    case 'create_payment_item':
      return handleCreatePaymentItem(params, role);
    case 'update_payment_item':
      return handleUpdatePaymentItem(params, role);
    case 'set_payment_item_active':
      return handleSetPaymentItemActive(params, role);
    case 'get_holy_land_payment_report':
      return handleGetHolyLandPaymentReport(params, role);
    case 'get_finance_audit_logs':
      return handleGetFinanceAuditLogs(params, role);
    case 'record_jamaah_payment':
      return handleRecordJamaahPayment(params, role);
    case 'update_jamaah_payment':
      return handleUpdateJamaahPayment(params, role);
    case 'verify_jamaah_payment':
      return handleVerifyJamaahPayment(params, role);
    case 'reject_jamaah_payment':
      return handleRejectJamaahPayment(params, role);
    case 'override_obligation_status':
      return handleOverrideObligationStatus(params, role);
    case 'record_organization_transaction':
      return handleRecordOrganizationTransaction(params, role);
    case 'update_organization_transaction':
      return handleUpdateOrganizationTransaction(params, role);
    case 'void_organization_transaction':
      return handleVoidOrganizationTransaction(params, role);
    default:
      return failed({ action: 'action tidak dikenali.' });
  }
}
