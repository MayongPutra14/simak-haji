// SHARED ADMIN & LEADER FINANCE — DETERMINISTIC MOCK DATASET
// CONTRACT: docs/finance-simak/admin-leader/documents/api-contract.md
// EVERY NUMBER IS FIXED: NO Math.random, NO Date.now, NO LOCALE FORMATTING.

import { FINANCE_ADMIN_LEADER_PER_PAGE } from '../../utils/helpers/constant';

const ALL = 'all';
const ZONES = ['A', 'B', 'C', 'D', 'E', 'F'];
const BATCHES = ['14', '15'];
const LEADER_ZONE = 'A';
const LEADER_BATCH = '14';

const JAMAAH_STATUS_ORDER = { unpaid: 0, partial: 1, paid: 2 };
const HISTORY_TYPES = [
  'jamaah_payment',
  'organization_income',
  'organization_expense',
];
const TRANSACTION_STATUSES = ['posted', 'pending', 'corrected', 'cancelled'];
const JAMAAH_STATUSES = ['paid', 'partial', 'unpaid'];
const ORGANIZATION_TYPES = ['income', 'expense'];

// DETAIL OBLIGATION TEMPLATES — SHARES SUM TO 100 PERCENT
const DETAIL_OBLIGATION_TEMPLATES = [
  {
    paymentItemId: 12,
    name: 'Setoran Awal Porsi Haji',
    description: 'Setoran awal pendaftaran porsi haji',
    category: 'pilgrim_payment',
    share: 20,
    dueDate: '2026-01-15',
  },
  {
    paymentItemId: 13,
    name: 'Bipih 1447H',
    description: 'Biaya perjalanan ibadah haji tahap pelunasan',
    category: 'pilgrim_payment',
    share: 50,
    dueDate: '2026-04-10',
  },
  {
    paymentItemId: 14,
    name: 'Akomodasi Maktab Mina-Arafah',
    description: 'Tenda ber-AC dan fasilitas maktab Armuzna',
    category: 'holy_land_payment',
    share: 30,
    dueDate: '2026-05-20',
  },
];

// DESCENDING PAYMENT TIMESTAMPS — INDEX MATCHES THE OBLIGATION INDEX
const DETAIL_TRANSACTION_DATES = [
  '2026-06-18T10:15:00+07:00',
  '2026-05-21T14:05:00+07:00',
  '2026-04-27T08:20:00+07:00',
];

const EXCHANGE_RATE_SAR_TO_IDR = 4250;

// FREEZE THE WHOLE MOCK TREE SO NO CONSUMER CAN MUTATE IT
function deepFreeze(value) {
  if (Array.isArray(value)) {
    value.forEach(deepFreeze);
    return Object.freeze(value);
  }

  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }

  return value;
}

function sumAmount(rows) {
  return rows.reduce((total, row) => total + row.amount, 0);
}

function isEffectiveStatus(status) {
  return status === 'posted' || status === 'corrected';
}

function isEffectiveRow(row) {
  return isEffectiveStatus(row.status);
}

// JAMAHA PAYMENT LIST — 12 ROWS ACROSS ZONES A–F
const JAMAAH_PAYMENT_ROWS = [
  {
    userId: 42,
    fullName: 'H. Ahmad Dahlan',
    nomorPorsi: '1234567890',
    zone: 'A',
    batch: '14',
    totalObligation: 55000000,
    totalPaid: 55000000,
    totalOutstanding: 0,
    paidPercentage: 100,
    status: 'paid',
    lastPaymentAt: '2026-05-14T14:22:00+07:00',
  },
  {
    userId: 43,
    fullName: 'Hj. Siti Aminah',
    nomorPorsi: '1234567891',
    zone: 'B',
    batch: '14',
    totalObligation: 55000000,
    totalPaid: 35000000,
    totalOutstanding: 20000000,
    paidPercentage: 63.6,
    status: 'partial',
    lastPaymentAt: '2026-05-10T10:00:00+07:00',
  },
  {
    userId: 44,
    fullName: 'Budi Santoso',
    nomorPorsi: '1234567892',
    zone: 'C',
    batch: '14',
    totalObligation: 45000000,
    totalPaid: 15000000,
    totalOutstanding: 30000000,
    paidPercentage: 33.3,
    status: 'partial',
    lastPaymentAt: '2026-04-18T09:45:00+07:00',
  },
  {
    userId: 45,
    fullName: 'Hj. Nur Aisyah',
    nomorPorsi: '1234567893',
    zone: 'D',
    batch: '15',
    totalObligation: 60000000,
    totalPaid: 60000000,
    totalOutstanding: 0,
    paidPercentage: 100,
    status: 'paid',
    lastPaymentAt: '2026-06-01T13:10:00+07:00',
  },
  {
    userId: 46,
    fullName: 'H. Sulaiman',
    nomorPorsi: '1234567894',
    zone: 'E',
    batch: '14',
    totalObligation: 55000000,
    totalPaid: 0,
    totalOutstanding: 55000000,
    paidPercentage: 0,
    status: 'unpaid',
    lastPaymentAt: null,
  },
  {
    userId: 47,
    fullName: 'Dewi Lestari',
    nomorPorsi: '1234567895',
    zone: 'F',
    batch: '15',
    totalObligation: 45000000,
    totalPaid: 0,
    totalOutstanding: 45000000,
    paidPercentage: 0,
    status: 'unpaid',
    lastPaymentAt: null,
  },
  {
    userId: 48,
    fullName: 'H. Yusuf Maulana',
    nomorPorsi: '1234567896',
    zone: 'A',
    batch: '14',
    totalObligation: 55000000,
    totalPaid: 27500000,
    totalOutstanding: 27500000,
    paidPercentage: 50,
    status: 'partial',
    lastPaymentAt: '2026-05-22T11:30:00+07:00',
  },
  {
    userId: 49,
    fullName: 'Siti Khadijah',
    nomorPorsi: '1234567897',
    zone: 'B',
    batch: '15',
    totalObligation: 45000000,
    totalPaid: 45000000,
    totalOutstanding: 0,
    paidPercentage: 100,
    status: 'paid',
    lastPaymentAt: '2026-06-09T10:05:00+07:00',
  },
  {
    userId: 50,
    fullName: 'Ahmad Fauzi',
    nomorPorsi: '1234567898',
    zone: 'C',
    batch: '14',
    totalObligation: 55000000,
    totalPaid: 0,
    totalOutstanding: 55000000,
    paidPercentage: 0,
    status: 'unpaid',
    lastPaymentAt: null,
  },
  {
    userId: 51,
    fullName: 'Hj. Maryam',
    nomorPorsi: '1234567899',
    zone: 'D',
    batch: '14',
    totalObligation: 60000000,
    totalPaid: 30000000,
    totalOutstanding: 30000000,
    paidPercentage: 50,
    status: 'partial',
    lastPaymentAt: '2026-04-30T15:20:00+07:00',
  },
  {
    userId: 52,
    fullName: 'Rizki Pratama',
    nomorPorsi: '1234567900',
    zone: 'E',
    batch: '15',
    totalObligation: 45000000,
    totalPaid: 0,
    totalOutstanding: 45000000,
    paidPercentage: 0,
    status: 'unpaid',
    lastPaymentAt: null,
  },
  {
    userId: 53,
    fullName: 'H. Ibrahim',
    nomorPorsi: '1234567901',
    zone: 'F',
    batch: '14',
    totalObligation: 55000000,
    totalPaid: 55000000,
    totalOutstanding: 0,
    paidPercentage: 100,
    status: 'paid',
    lastPaymentAt: '2026-05-28T09:00:00+07:00',
  },
];

// ORGANIZATION ROW BUILDER — PERIOD IS DERIVED FROM `date`
function buildOrganizationRow({
  id,
  zone,
  type,
  amount,
  date,
  description,
  party,
  status = 'posted',
  notes = null,
}) {
  return {
    id,
    referenceNo: `ORG-${date.replaceAll('-', '')}-${String(id).padStart(4, '0')}`,
    occurredAt: `${date}T00:00:00+07:00`,
    date,
    type,
    description,
    party,
    amount,
    direction: type === 'income' ? 'in' : 'out',
    relatedJamaah: null,
    zone,
    status,
    notes,
    recordedBy: 'Admin SIMAK',
  };
}

// ORGANIZATION LIST — 14 ROWS; POSTED TOTALS MATCH THE CONTRACT SAMPLE
const ORGANIZATION_ROWS = [
  buildOrganizationRow({
    id: 501,
    zone: 'A',
    type: 'income',
    amount: 85000000,
    date: '2026-04-08',
    description: 'Iuran & Donasi Operasional Zona A',
    party: 'H. Ahmad Fauzi (Donatur)',
  }),
  buildOrganizationRow({
    id: 502,
    zone: 'A',
    type: 'expense',
    amount: 42000000,
    date: '2026-04-15',
    description: 'Sewa Kantor Sekretariat Zona A',
    party: 'CV Berkah Properti',
  }),
  buildOrganizationRow({
    id: 503,
    zone: 'A',
    type: 'income',
    amount: 12500000,
    date: '2026-06-12',
    description: 'Iuran Kegiatan Manasik Zona A',
    party: 'Keluarga Bpk. Rahmat',
    status: 'pending',
  }),
  buildOrganizationRow({
    id: 504,
    zone: 'B',
    type: 'income',
    amount: 72500000,
    date: '2026-04-20',
    description: 'Iuran & Donasi Operasional Zona B',
    party: 'Hj. Latifah (Donatur)',
  }),
  buildOrganizationRow({
    id: 505,
    zone: 'B',
    type: 'expense',
    amount: 38500000,
    date: '2026-05-02',
    description: 'Konsumsi & Perlengkapan Manasik Zona B',
    party: 'CV Berkah Catering Karawang',
  }),
  buildOrganizationRow({
    id: 506,
    zone: 'C',
    type: 'income',
    amount: 64000000,
    date: '2026-05-06',
    description: 'Iuran & Donasi Operasional Zona C',
    party: 'Bpk. Hendra Wijaya (Donatur)',
  }),
  buildOrganizationRow({
    id: 507,
    zone: 'C',
    type: 'expense',
    amount: 35000000,
    date: '2026-05-09',
    description: 'Transportasi Bus Manasik Zona C',
    party: 'PO Sinar Jaya',
  }),
  buildOrganizationRow({
    id: 508,
    zone: 'D',
    type: 'income',
    amount: 58500000,
    date: '2026-05-12',
    description: 'Iuran & Donasi Operasional Zona D',
    party: 'H. Mahmud Salim (Donatur)',
  }),
  buildOrganizationRow({
    id: 509,
    zone: 'D',
    type: 'expense',
    amount: 34000000,
    date: '2026-05-16',
    description: 'Perlengkapan Jamaah Zona D',
    party: 'Toko Amanah pilgrims',
  }),
  buildOrganizationRow({
    id: 510,
    zone: 'E',
    type: 'income',
    amount: 55000000,
    date: '2026-05-20',
    description: 'Iuran & Donasi Operasional Zona E',
    party: 'Hj. Rohmah (Donatur)',
  }),
  buildOrganizationRow({
    id: 511,
    zone: 'E',
    type: 'expense',
    amount: 33000000,
    date: '2026-05-24',
    description: 'Konsumsi Rapat Koordinasi Zona E',
    party: 'Dapur Bu Siti',
  }),
  buildOrganizationRow({
    id: 512,
    zone: 'F',
    type: 'income',
    amount: 50000000,
    date: '2026-06-01',
    description: 'Iuran & Donasi Operasional Zona F',
    party: 'Bpk. Syamsul Arifin (Donatur)',
  }),
  buildOrganizationRow({
    id: 513,
    zone: 'F',
    type: 'expense',
    amount: 32000000,
    date: '2026-06-04',
    description: 'Sewa Tenda Kegiatan Zona F',
    party: 'CV Tenda Barokah',
  }),
  buildOrganizationRow({
    id: 514,
    zone: 'F',
    type: 'expense',
    amount: 7500000,
    date: '2026-06-08',
    description: 'Transportasi Kunjungan Lapangan Zona F',
    party: 'PO Sinar Jaya',
    status: 'cancelled',
  }),
];

// JAMAHA LEDGER ROWS — ALL FOUR NORMALIZED STATUSES ARE REPRESENTED
const JAMAAH_LEDGER_ROWS = [
  {
    id: 'TRX-2026-0128',
    sourceId: 9001,
    type: 'jamaah_payment',
    occurredAt: '2026-06-18T10:15:00+07:00',
    date: '2026-06-18',
    party: 'H. Ahmad Dahlan',
    zone: 'A',
    description: 'Pelunasan Bipih 1447H',
    direction: 'in',
    amount: 24500000,
    status: 'posted',
    jamaah: { userId: 42, fullName: 'H. Ahmad Dahlan' },
    paymentItemName: 'Bipih 1447H',
    notes: null,
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 'TRX-2026-0125',
    sourceId: 9002,
    type: 'jamaah_payment',
    occurredAt: '2026-05-11T10:00:00+07:00',
    date: '2026-05-11',
    party: 'Hj. Siti Aminah',
    zone: 'B',
    description: 'Cicilan Setoran Awal Porsi Haji',
    direction: 'in',
    amount: 15000000,
    status: 'pending',
    jamaah: { userId: 43, fullName: 'Hj. Siti Aminah' },
    paymentItemName: 'Setoran Awal Porsi Haji',
    notes: null,
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 'TRX-2026-0120',
    sourceId: 9003,
    type: 'jamaah_payment',
    occurredAt: '2026-05-04T09:20:00+07:00',
    date: '2026-05-04',
    party: 'H. Yusuf Maulana',
    zone: 'A',
    description: 'Angsuran Bipih 1447H',
    direction: 'in',
    amount: 27500000,
    status: 'corrected',
    jamaah: { userId: 48, fullName: 'H. Yusuf Maulana' },
    paymentItemName: 'Bipih 1447H',
    notes: 'Koreksi tanggal setor',
    recordedBy: 'Admin SIMAK',
  },
  {
    id: 'TRX-2026-0114',
    sourceId: 9004,
    type: 'jamaah_payment',
    occurredAt: '2026-04-22T11:40:00+07:00',
    date: '2026-04-22',
    party: 'Budi Santoso',
    zone: 'C',
    description: 'Setoran Awal Porsi Haji',
    direction: 'in',
    amount: 15000000,
    status: 'cancelled',
    jamaah: { userId: 44, fullName: 'Budi Santoso' },
    paymentItemName: 'Setoran Awal Porsi Haji',
    notes: 'Bukti transfer tidak valid',
    recordedBy: 'Admin SIMAK',
  },
];

// SHARED AGGREGATORS
function summarizeJamaah(rows) {
  return {
    totalObligation: rows.reduce(
      (total, row) => total + row.totalObligation,
      0,
    ),
    totalPaid: rows.reduce((total, row) => total + row.totalPaid, 0),
    totalOutstanding: rows.reduce(
      (total, row) => total + row.totalOutstanding,
      0,
    ),
    totalJamaah: rows.length,
    paidJamaah: rows.filter((row) => row.status === 'paid').length,
    partialJamaah: rows.filter((row) => row.status === 'partial').length,
    unpaidJamaah: rows.filter((row) => row.status === 'unpaid').length,
  };
}

function summarizeOrganization(rows) {
  const effectiveRows = rows.filter(isEffectiveRow);
  const totalIncome = sumAmount(
    effectiveRows.filter((row) => row.type === 'income'),
  );
  const totalExpense = sumAmount(
    effectiveRows.filter((row) => row.type === 'expense'),
  );

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    transactionCount: rows.length,
  };
}

function summarizeLedger(rows) {
  const effectiveRows = rows.filter(isEffectiveRow);

  return {
    totalTransactions: rows.length,
    totalIncome: sumAmount(
      effectiveRows.filter((row) => row.type === 'organization_income'),
    ),
    totalExpense: sumAmount(
      effectiveRows.filter((row) => row.type === 'organization_expense'),
    ),
    totalJamaahPayment: sumAmount(
      effectiveRows.filter((row) => row.type === 'jamaah_payment'),
    ),
  };
}

function sumZoneTotals(rows) {
  const totalIncome = rows.reduce((total, row) => total + row.totalIncome, 0);
  const totalExpense = rows.reduce((total, row) => total + row.totalExpense, 0);

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
  };
}

// SORTING HELPERS — PLAIN STRING COMPARISON, NO LOCALE COMPARISON
function sortByOccurredAtDesc(rows) {
  return [...rows].sort((first, second) => {
    if (first.occurredAt !== second.occurredAt) {
      return first.occurredAt < second.occurredAt ? 1 : -1;
    }

    return String(first.id) < String(second.id) ? 1 : -1;
  });
}

function sortJamaahRows(rows) {
  return [...rows].sort((first, second) => {
    const statusDiff =
      JAMAAH_STATUS_ORDER[first.status] - JAMAAH_STATUS_ORDER[second.status];

    if (statusDiff !== 0) return statusDiff;
    if (first.fullName !== second.fullName) {
      return first.fullName < second.fullName ? -1 : 1;
    }

    return first.userId - second.userId;
  });
}

// DETAIL BUILDERS — DERIVED FROM THE LIST ROW, NEVER RANDOM
function buildObligations(row) {
  let allocatedAmount = 0;
  let remainingPaid = row.totalPaid;

  return DETAIL_OBLIGATION_TEMPLATES.map((template, index) => {
    const isLast = index === DETAIL_OBLIGATION_TEMPLATES.length - 1;
    const amount = isLast
      ? row.totalObligation - allocatedAmount
      : Math.round((row.totalObligation * template.share) / 100);
    allocatedAmount += amount;

    const paidAmount = Math.min(remainingPaid, amount);
    remainingPaid -= paidAmount;

    let status = 'unpaid';
    if (paidAmount >= amount) status = 'paid';
    else if (paidAmount > 0) status = 'partial';

    return {
      id: row.userId * 10 + index + 1,
      paymentItemId: template.paymentItemId,
      name: template.name,
      description: template.description,
      category: template.category,
      amount,
      paidAmount,
      remainingAmount: amount - paidAmount,
      status,
      dueDate: template.dueDate,
      lastPaymentAt: paidAmount > 0 ? DETAIL_TRANSACTION_DATES[index] : null,
    };
  });
}

function buildTransactions(row, obligations) {
  return obligations
    .map((obligation, index) => {
      if (obligation.paidAmount <= 0) return null;

      const paidAt = DETAIL_TRANSACTION_DATES[index];
      const isSettlement = obligation.paidAmount >= obligation.amount;

      return {
        id: row.userId * 100 + index + 1,
        referenceNo: `TRX-2026-${String(row.userId).padStart(4, '0')}-${index + 1}`,
        obligationId: obligation.id,
        paymentItemName: obligation.name,
        category: obligation.category,
        amount: obligation.paidAmount,
        currency: 'IDR',
        originalCurrency: 'SAR',
        originalAmount:
          Math.round((obligation.paidAmount / EXCHANGE_RATE_SAR_TO_IDR) * 100) /
          100,
        exchangeRate: EXCHANGE_RATE_SAR_TO_IDR,
        exchangeRateDate: paidAt.slice(0, 10),
        method: 'Transfer Bank BSI',
        paidAt,
        status: 'posted',
        notes: isSettlement ? 'Pelunasan' : 'Angsuran',
        recordedBy: 'Ust. H. Ridwan',
      };
    })
    .filter(Boolean)
    .sort((first, second) => {
      if (first.paidAt !== second.paidAt) {
        return first.paidAt < second.paidAt ? 1 : -1;
      }

      return second.id - first.id;
    });
}

function buildJamaahDetail(row) {
  const obligations = buildObligations(row);
  const transactions = buildTransactions(row, obligations);
  const paidItems = obligations.filter((item) => item.status === 'paid').length;
  const partialItems = obligations.filter(
    (item) => item.status === 'partial',
  ).length;
  const unpaidItems = obligations.filter(
    (item) => item.status === 'unpaid',
  ).length;
  const nextDue = obligations.find((item) => item.status !== 'paid');

  return {
    jamaah: {
      userId: row.userId,
      fullName: row.fullName,
      nomorPorsi: row.nomorPorsi,
      zone: row.zone,
      batch: row.batch,
    },
    summary: {
      totalObligation: row.totalObligation,
      totalPaid: row.totalPaid,
      totalOutstanding: row.totalOutstanding,
      paidPercentage: row.paidPercentage,
      totalItems: obligations.length,
      paidItems,
      partialItems,
      unpaidItems,
      nextDueDate: nextDue ? nextDue.dueDate : null,
    },
    obligations,
    transactions,
    transactionsTotal: transactions.length,
  };
}

// LEDGER BUILDER — ORGANIZATION ROWS BECOME UNIFIED HISTORY ROWS
function buildLedgerFromOrganization(row) {
  return {
    id: row.referenceNo,
    sourceId: row.id,
    type:
      row.type === 'income' ? 'organization_income' : 'organization_expense',
    occurredAt: row.occurredAt,
    date: row.date,
    party: row.party,
    zone: row.zone,
    description: row.description,
    direction: row.direction,
    amount: row.amount,
    status: row.status,
    jamaah: row.relatedJamaah,
    paymentItemName: null,
    notes: row.notes,
    recordedBy: row.recordedBy,
  };
}

// ---------------------------------------------------------------------------
// FROZEN DATASETS
// ---------------------------------------------------------------------------

export const MOCK_FINANCE_JAMAAH_PAYMENTS = deepFreeze(
  JAMAAH_PAYMENT_ROWS.map((row) => ({ ...row })),
);

export const MOCK_FINANCE_JAMAAH_DETAILS = deepFreeze(
  JAMAAH_PAYMENT_ROWS.reduce((details, row) => {
    details[row.userId] = buildJamaahDetail(row);
    return details;
  }, {}),
);

export const MOCK_FINANCE_ORGANIZATION = deepFreeze({
  items: ORGANIZATION_ROWS,
  summary: summarizeOrganization(ORGANIZATION_ROWS),
  filterOptions: {
    zones: [...ZONES],
    periods: [...new Set(ORGANIZATION_ROWS.map((row) => row.date.slice(0, 7)))]
      .sort()
      .reverse(),
  },
});

export const MOCK_FINANCE_ZONES = deepFreeze(
  ZONES.map((zone) => ({
    zone,
    ...summarizeOrganization(
      ORGANIZATION_ROWS.filter((row) => row.zone === zone),
    ),
  })),
);

const HISTORY_ROWS = sortByOccurredAtDesc([
  ...ORGANIZATION_ROWS.filter((row) => row.status === 'posted').map(
    buildLedgerFromOrganization,
  ),
  ...JAMAAH_LEDGER_ROWS,
]);

export const MOCK_FINANCE_HISTORY = deepFreeze({
  items: HISTORY_ROWS,
  summary: summarizeLedger(HISTORY_ROWS),
  filteredSummary: summarizeLedger(HISTORY_ROWS),
});

export const MOCK_FINANCE_OVERVIEW = deepFreeze({
  pilgrimSummary: {
    totalObligation: 2450000000,
    totalPaid: 1820000000,
    totalOutstanding: 630000000,
    paidPercentage: 74.3,
    totalJamaah: 178,
    paidJamaah: 118,
    partialJamaah: 42,
    unpaidJamaah: 18,
  },
  organizationSummary: {
    totalIncome: 385000000,
    totalExpense: 214500000,
    balance: 170500000,
  },
  monthlyActivity: [
    { month: '2026-07', income: 55000000, expense: 30000000 },
    { month: '2026-08', income: 60000000, expense: 32000000 },
    { month: '2026-09', income: 65000000, expense: 35000000 },
    { month: '2026-10', income: 70000000, expense: 38000000 },
    { month: '2026-11', income: 72500000, expense: 40000000 },
    { month: '2026-12', income: 62500000, expense: 39500000 },
  ],
  recentTransactions: HISTORY_ROWS.slice(0, 5),
});

export const MOCK_FINANCE_CAPABILITIES = deepFreeze({
  admin: {
    role: 'admin',
    canManage: true,
    canViewAllZones: true,
    canViewAuditLog: true,
    writeActionsEnabled: false,
  },
  leader: {
    role: 'leader',
    canManage: false,
    canViewAllZones: false,
    canViewAuditLog: false,
    writeActionsEnabled: false,
  },
});

export const MOCK_FINANCE_SCOPE = deepFreeze({
  admin: { zone: ALL, batch: ALL, zoneLocked: false, batchLocked: false },
  adminFiltered: {
    zone: 'A',
    batch: '14',
    zoneLocked: false,
    batchLocked: false,
  },
  leader: {
    zone: LEADER_ZONE,
    batch: LEADER_BATCH,
    zoneLocked: true,
    batchLocked: true,
  },
});

// ---------------------------------------------------------------------------
// DISPATCHER HELPERS
// ---------------------------------------------------------------------------

function success(message, data) {
  return { status: 'success', message, data };
}

function resolveRole(params) {
  return params?.role === 'leader' ? 'leader' : 'admin';
}

function isValidZone(value) {
  return value === ALL || ZONES.includes(value);
}

function isNonEmptyText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

// LEADER SCOPE IS FORCED FROM THE SESSION; BODY zone/batch ARE IGNORED
function resolveScope(role, params) {
  if (role === 'leader') {
    return { zone: LEADER_ZONE, batch: LEADER_BATCH };
  }

  return {
    zone: isValidZone(params?.zone) ? params.zone : ALL,
    batch: isNonEmptyText(params?.batch) ? params.batch.trim() : ALL,
  };
}

function buildAccess(role, zone, batch) {
  return {
    capabilities: MOCK_FINANCE_CAPABILITIES[role],
    scope: {
      zone,
      batch,
      zoneLocked: role === 'leader',
      batchLocked: role === 'leader' && batch !== ALL,
    },
  };
}

function normalizePaging(params) {
  const page =
    Number.isInteger(params?.page) && params.page > 0 ? params.page : 1;

  let perPage = Number.isInteger(params?.perPage)
    ? params.perPage
    : FINANCE_ADMIN_LEADER_PER_PAGE;

  if (perPage < 5) perPage = 5;
  if (perPage > 50) perPage = 50;

  return { page, perPage };
}

function clampInteger(value, min, max, fallback) {
  if (!Number.isInteger(value)) return fallback;
  if (value < min) return min;
  if (value > max) return max;

  return value;
}

function paginateRows(rows, page, perPage) {
  const total = rows.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / perPage);
  const start = (page - 1) * perPage;

  return {
    items: rows.slice(start, start + perPage),
    pagination: { page, perPage, total, totalPages },
  };
}

function normalizeKeyword(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function includesText(value, keyword) {
  return String(value ?? '')
    .toLowerCase()
    .includes(keyword);
}

function isJamaahStatus(value) {
  return JAMAAH_STATUSES.includes(value);
}

function isHistoryType(value) {
  return HISTORY_TYPES.includes(value);
}

function isHistoryStatus(value) {
  return TRANSACTION_STATUSES.includes(value);
}

function isOrganizationType(value) {
  return ORGANIZATION_TYPES.includes(value);
}

function isValidDate(value) {
  return value === ALL || /^\d{4}-\d{2}-\d{2}$/.test(String(value ?? ''));
}

function isValidPeriod(value) {
  if (value === ALL) return true;
  if (typeof value !== 'string') return false;

  const year = Number(value.slice(0, 4));
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return false;

  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) || /^\d{4}-Q[1-4]$/.test(value);
}

function matchesPeriod(date, period) {
  if (period === ALL) return true;

  if (period.includes('-Q')) {
    const [year, quarterPart] = period.split('-Q');
    const quarter = Number(quarterPart);
    const month = Number(date.slice(5, 7));

    return date.slice(0, 4) === year && Math.ceil(month / 3) === quarter;
  }

  return date.startsWith(period);
}

function matchesDateRange(date, startDate, endDate) {
  if (startDate !== ALL && date < startDate) return false;
  if (endDate !== ALL && date > endDate) return false;

  return true;
}

function getZoneRows(zone) {
  return MOCK_FINANCE_ZONES.filter((row) => zone === ALL || row.zone === zone);
}

function zeroPilgrimSummary() {
  return {
    totalObligation: 0,
    totalPaid: 0,
    totalOutstanding: 0,
    paidPercentage: 0,
    totalJamaah: 0,
    paidJamaah: 0,
    partialJamaah: 0,
    unpaidJamaah: 0,
  };
}

function zeroJamaahSummary() {
  return {
    totalObligation: 0,
    totalPaid: 0,
    totalOutstanding: 0,
    totalJamaah: 0,
    paidJamaah: 0,
    partialJamaah: 0,
    unpaidJamaah: 0,
  };
}

function zeroOrganizationSummary() {
  return {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    transactionCount: 0,
  };
}

function zeroDetailSummary() {
  return {
    totalObligation: 0,
    totalPaid: 0,
    totalOutstanding: 0,
    paidPercentage: 0,
    totalItems: 0,
    paidItems: 0,
    partialItems: 0,
    unpaidItems: 0,
    nextDueDate: null,
  };
}

// ---------------------------------------------------------------------------
// ACTION HANDLERS
// ---------------------------------------------------------------------------

function getOverview(params) {
  const role = resolveRole(params);
  const { zone, batch } = resolveScope(role, params);
  const access = buildAccess(role, zone, batch);
  const recentLimit = clampInteger(params?.recentLimit, 1, 20, 5);

  if (params?.empty === true) {
    return success('Ringkasan keuangan berhasil diambil.', {
      ...access,
      pilgrimSummary: zeroPilgrimSummary(),
      organizationSummary: { totalIncome: 0, totalExpense: 0, balance: 0 },
      monthlyActivity: MOCK_FINANCE_OVERVIEW.monthlyActivity.map((row) => ({
        month: row.month,
        income: 0,
        expense: 0,
      })),
      recentTransactions: [],
    });
  }

  const recentTransactions = sortByOccurredAtDesc(
    MOCK_FINANCE_HISTORY.items.filter(
      (row) => zone === ALL || row.zone === zone,
    ),
  ).slice(0, recentLimit);

  return success('Ringkasan keuangan berhasil diambil.', {
    ...access,
    pilgrimSummary: MOCK_FINANCE_OVERVIEW.pilgrimSummary,
    organizationSummary: sumZoneTotals(getZoneRows(zone)),
    monthlyActivity: MOCK_FINANCE_OVERVIEW.monthlyActivity,
    recentTransactions,
  });
}

function getJamaahPaymentSummary(params) {
  const role = resolveRole(params);
  const { zone, batch } = resolveScope(role, params);
  const access = buildAccess(role, zone, batch);
  const { page, perPage } = normalizePaging(params);
  const search = normalizeKeyword(params?.search);
  const status = isJamaahStatus(params?.status) ? params.status : ALL;

  const filterOptions = {
    zones: role === 'leader' ? [LEADER_ZONE] : [...ZONES],
    batches: role === 'leader' ? [LEADER_BATCH] : [...BATCHES],
  };

  if (params?.empty === true) {
    return success('Ringkasan pembayaran jamaah berhasil diambil.', {
      ...access,
      summary: MOCK_FINANCE_OVERVIEW.pilgrimSummary,
      filteredSummary: zeroJamaahSummary(),
      items: [],
      filterOptions,
      pagination: { page, perPage, total: 0, totalPages: 0 },
    });
  }

  const filteredRows = MOCK_FINANCE_JAMAAH_PAYMENTS.filter(
    (row) =>
      (zone === ALL || row.zone === zone) &&
      (batch === ALL || row.batch === batch) &&
      (status === ALL || row.status === status) &&
      (search === '' ||
        includesText(row.fullName, search) ||
        includesText(row.nomorPorsi, search)),
  );
  const { items, pagination } = paginateRows(
    sortJamaahRows(filteredRows),
    page,
    perPage,
  );

  return success('Ringkasan pembayaran jamaah berhasil diambil.', {
    ...access,
    summary: MOCK_FINANCE_OVERVIEW.pilgrimSummary,
    filteredSummary: summarizeJamaah(filteredRows),
    items,
    filterOptions,
    pagination,
  });
}

function getJamaahPaymentDetail(params) {
  const role = resolveRole(params);
  const { zone, batch } = resolveScope(role, params);
  const access = buildAccess(role, zone, batch);
  const userId = Number(params?.userId);
  const detail = Number.isInteger(userId)
    ? MOCK_FINANCE_JAMAAH_DETAILS[userId]
    : undefined;

  if (!detail) {
    return { status: 'failed', message: 'Data jamaah tidak ditemukan.' };
  }

  // LEADER MAY ONLY READ JAMAHA INSIDE THE SESSION ZONE
  if (role === 'leader' && detail.jamaah.zone !== LEADER_ZONE) {
    return {
      status: 'failed',
      message: 'Anda tidak memiliki akses ke data di luar zona Anda.',
    };
  }

  if (params?.empty === true) {
    return success('Detail pembayaran jamaah berhasil diambil.', {
      ...access,
      jamaah: detail.jamaah,
      summary: zeroDetailSummary(),
      obligations: [],
      transactions: [],
      transactionsTotal: 0,
    });
  }

  const transactionLimit = clampInteger(params?.transactionLimit, 1, 50, 20);

  return success('Detail pembayaran jamaah berhasil diambil.', {
    ...access,
    jamaah: detail.jamaah,
    summary: detail.summary,
    obligations: detail.obligations,
    transactions: detail.transactions.slice(0, transactionLimit),
    transactionsTotal: detail.transactions.length,
  });
}

function getOrganizationFinance(params) {
  const role = resolveRole(params);
  const { zone, batch } = resolveScope(role, params);
  const access = buildAccess(role, zone, batch);
  const { page, perPage } = normalizePaging(params);
  const search = normalizeKeyword(params?.search);
  const type = isOrganizationType(params?.type) ? params.type : ALL;
  const period = isValidPeriod(params?.period) ? params.period : ALL;

  const roleScopedRows = MOCK_FINANCE_ORGANIZATION.items.filter(
    (row) => zone === ALL || row.zone === zone,
  );

  const filterOptions = {
    zones: role === 'leader' ? [LEADER_ZONE] : [...ZONES],
    periods: [...new Set(roleScopedRows.map((row) => row.date.slice(0, 7)))]
      .sort()
      .reverse(),
  };

  if (params?.empty === true) {
    return success('Daftar keuangan organisasi berhasil diambil.', {
      ...access,
      summary: MOCK_FINANCE_ORGANIZATION.summary,
      filteredSummary: zeroOrganizationSummary(),
      items: [],
      filterOptions,
      pagination: { page, perPage, total: 0, totalPages: 0 },
    });
  }

  const filteredRows = roleScopedRows.filter(
    (row) =>
      (type === ALL || row.type === type) &&
      matchesPeriod(row.date, period) &&
      (search === '' ||
        includesText(row.description, search) ||
        includesText(row.party, search) ||
        includesText(row.referenceNo, search)),
  );
  const { items, pagination } = paginateRows(
    sortByOccurredAtDesc(filteredRows),
    page,
    perPage,
  );

  return success('Daftar keuangan organisasi berhasil diambil.', {
    ...access,
    summary: MOCK_FINANCE_ORGANIZATION.summary,
    filteredSummary: summarizeOrganization(filteredRows),
    items,
    filterOptions,
    pagination,
  });
}

function getZoneFinanceSummary(params) {
  const role = resolveRole(params);
  const { zone, batch } = resolveScope(role, params);
  const access = buildAccess(role, zone, batch);
  const period = isValidPeriod(params?.period) ? params.period : ALL;

  if (params?.empty === true) {
    return success('Ringkasan keuangan zona berhasil diambil.', {
      ...access,
      summary: { ...zeroOrganizationSummary(), zoneCount: 0 },
      zones: [],
    });
  }

  // PERIOD 'all' REUSES THE FROZEN ZONE ROWS; A PERIOD SUBSET IS RECOMPUTED
  let zones = getZoneRows(zone);

  if (period !== ALL) {
    zones = ZONES.filter((letter) => zone === ALL || letter === zone).map(
      (letter) => ({
        zone: letter,
        ...summarizeOrganization(
          MOCK_FINANCE_ORGANIZATION.items.filter(
            (row) => row.zone === letter && matchesPeriod(row.date, period),
          ),
        ),
      }),
    );
  }

  return success('Ringkasan keuangan zona berhasil diambil.', {
    ...access,
    summary: { ...sumZoneTotals(zones), zoneCount: zones.length },
    zones,
  });
}

function getFinanceTransactionHistory(params) {
  const role = resolveRole(params);
  const { zone, batch } = resolveScope(role, params);
  const access = buildAccess(role, zone, batch);
  const { page, perPage } = normalizePaging(params);
  const search = normalizeKeyword(params?.search);
  const type = isHistoryType(params?.type) ? params.type : ALL;
  const status = isHistoryStatus(params?.status) ? params.status : ALL;
  const startDate = isValidDate(params?.startDate) ? params.startDate : ALL;
  const endDate = isValidDate(params?.endDate) ? params.endDate : ALL;

  const filterOptions = {
    zones: role === 'leader' ? [LEADER_ZONE] : [...ZONES],
  };

  if (params?.empty === true) {
    return success('Riwayat transaksi berhasil diambil.', {
      ...access,
      summary: MOCK_FINANCE_HISTORY.summary,
      filteredSummary: summarizeLedger([]),
      items: [],
      filterOptions,
      pagination: { page, perPage, total: 0, totalPages: 0 },
    });
  }

  const filteredRows = MOCK_FINANCE_HISTORY.items.filter(
    (row) =>
      (zone === ALL || row.zone === zone) &&
      (type === ALL || row.type === type) &&
      (status === ALL || row.status === status) &&
      matchesDateRange(row.date, startDate, endDate) &&
      (search === '' ||
        includesText(row.id, search) ||
        includesText(row.description, search) ||
        includesText(row.party, search)),
  );
  const { items, pagination } = paginateRows(
    sortByOccurredAtDesc(filteredRows),
    page,
    perPage,
  );

  return success('Riwayat transaksi berhasil diambil.', {
    ...access,
    summary: MOCK_FINANCE_HISTORY.summary,
    filteredSummary: summarizeLedger(filteredRows),
    items,
    filterOptions,
    pagination,
  });
}

// ---------------------------------------------------------------------------
// PUBLIC DISPATCHER
// ---------------------------------------------------------------------------

/**
 * Mock dispatcher for the six shared Admin & Leader finance read actions.
 * Example: `mockFinanceAdminLeaderResponse('get_finance_overview', { role: 'leader' })`
 * Example (empty state): `mockFinanceAdminLeaderResponse('get_organization_finance', { search: 'tidak-ada' })`
 * // returns { status: 'success', data: { items: [], pagination: { totalPages: 0 } } }
 */
export function mockFinanceAdminLeaderResponse(action, params = {}) {
  if (action === 'get_finance_overview') return getOverview(params);
  if (action === 'get_jamaah_payment_summary') {
    return getJamaahPaymentSummary(params);
  }
  if (action === 'get_jamaah_payment_detail') {
    return getJamaahPaymentDetail(params);
  }
  if (action === 'get_organization_finance') {
    return getOrganizationFinance(params);
  }
  if (action === 'get_zone_finance_summary') {
    return getZoneFinanceSummary(params);
  }
  if (action === 'get_finance_transaction_history') {
    return getFinanceTransactionHistory(params);
  }

  return {
    status: 'failed',
    message: 'Parameter permintaan tidak valid.',
    errors: { action: 'action tidak dikenali.' },
  };
}
