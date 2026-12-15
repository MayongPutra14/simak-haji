import {
  IconWhatsappFill,
  IconInstagram,
  IconFacebook,
  IconYoutube,
  IconLinkedin,
} from './decorations';

// HELPER FOR useUserFilter.js
export const ADMIN_DOC_FIELDS = [
  { key: 'statusGoogleForm', label: 'G-Form' },
  { key: 'statusPhoto', label: 'Photo' },
  { key: 'statusSpph', label: 'SPPH' },
  { key: 'statusMutasi', label: 'Mutasi' },
  { key: 'statusBiometrik', label: 'Biometrik' },
  { key: 'statusPuskesmas', label: 'Puskesmas' },
  { key: 'statusMCU', label: 'MCU' },
  { key: 'statusPelunasan', label: 'Pelunasan' },
  { key: 'statusPassport', label: 'Passport' },
  { key: 'statusVisa', label: 'Visa' },
];

// GALLERY LANDING PAGE
export const DESKTOP_SPANS = [
  'col-span-2 row-span-2', // item 0
  'col-span-1 row-span-1', // item 1
  'col-span-1 row-span-2', // item 2
  'col-span-1 row-span-1', // item 3
  'col-span-2 row-span-1', // item 4
  'col-span-1 row-span-1', // item 5
];

// EDIT MENU LANDING PAGE: ADMIN
export const SECTIONS_LANDING_PAGE = [
  { key: 'hero', label: 'Hero Section' },
  { key: 'about', label: 'About Us' },
  { key: 'statistics', label: 'Statistics' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'documentation', label: 'Documentation' },
  { key: 'faq', label: 'FAQ' },
  { key: 'footer', label: 'Footer' },
];

// MAP SOCIAL MEDIA ICONS AND BRAND COLORS
export const SOCIAL_MEDIA_CONFIG = {
  instagram: {
    icon: IconInstagram,
    // Menggunakan trik background gradient dengan masking agar ikon tetap terlihat ber-gradient
    hoverColor: 'hover:text-[#E4405F]',
    borderColor: 'group-hover:border-[#E4405F]',
  },
  facebook: {
    icon: IconFacebook,
    hoverColor: 'hover:text-[#1877F2]',
    borderColor: 'group-hover:border-[#1877F2]',
  },
  youtube: {
    icon: IconYoutube,
    hoverColor: 'hover:text-[#FF0000]',
    borderColor: 'group-hover:border-[#FF0000]',
  },
  whatsapp: {
    icon: IconWhatsappFill,
    hoverColor: 'hover:text-[#25D366]',
    borderColor: 'group-hover:border-[#25D366]',
  },
  linkedin: {
    icon: IconLinkedin,
    hoverColor: 'hover:text-[#0A66C2]',
    borderColor: 'group-hover:border-[#0A66C2]',
  },
};

// MAPPING FOR READ HADITH BOOK DISPLAY NAMES (FALLBACK IF API DOES NOT PROVIDE IT AT ROOT)
export const BOOKS_NAME = {
  shahih_bukhari: 'Sahih al-Bukhari',
  shahih_muslim: 'Sahih Muslim',
  sunan_abu_daud: 'Sunan Abu Daud',
  sunan_tirmidzi: 'Sunan Tirmidzi',
  sunan_nasai: 'Sunan Nasai',
  sunan_ibnu_majah: 'Sunan Ibnu Majah',
  musnad_ahmad: 'Musnad Ahmad',
  musnad_syafii: 'Musnad Syafii',
  riyadhus_shalihin: 'Riyadhus Shalihin',
};

// KITAB METADATA MAPPING FOR HERO SECTION
export const KITAB_METADATA = {
  shahih_bukhari: {
    arabicName: 'صحيح البخاري',
    subTitle: "Al-Jami' al-Musnad as-Sahih",
    author: 'Abu Abdullah Muhammad bin Ismail al-Bukhari',
  },
  shahih_muslim: {
    arabicName: 'صحيح مسلم',
    subTitle: 'Al-Musnad as-Sahih Al-Mukhtasar',
    author: 'Abu al-Husain Muslim bin al-Hajjaj',
  },
  sunan_abu_daud: {
    arabicName: 'سنن أبي داود',
    subTitle: 'Sunan Abi Dawud',
    author: "Sulaiman bin al-Asy'ats Abu Daud",
  },
  sunan_tirmidzi: {
    arabicName: 'سنن الترمذي',
    subTitle: "Al-Jami' at-Tirmidzi",
    author: 'Muhammad bin Isa at-Tirmidzi',
  },
  sunan_nasai: {
    arabicName: 'سنن النسائي',
    subTitle: 'Al-Mujtaba min as-Sunan',
    author: "Ahmad bin Syu'aib an-Nasa'i",
  },
  sunan_ibnu_majah: {
    arabicName: 'سنن ابن ماجه',
    subTitle: 'Sunan Ibnu Majah',
    author: 'Abu Abdullah Muhammad bin Yazid Ibnu Majah',
  },
  musnad_ahmad: {
    arabicName: 'مسند أحمد',
    subTitle: 'Musnad Al-Imam Ahmad bin Hanbal',
    author: 'Ahmad bin Hanbal al-Syaibani',
  },
  musnad_syafii: {
    arabicName: 'مسند الشافعي',
    subTitle: "Musnad Al-Imam ash-Syafi'i",
    author: "Muhammad bin Idris ash-Syafi'i",
  },
  riyadhus_shalihin: {
    arabicName: 'رياض الصالحين',
    subTitle: 'Riyadhus Shalihin min Kalami Sayyidil Mursalin',
    author: 'Yahya bin Syaraf an-Nawawi',
  },
  riyadhus_shalihin_arab: {
    arabicName: 'رياض الصالحين (عربي)',
    subTitle: 'Riyadhus Shalihin (Matan Arab)',
    author: 'Yahya bin Syaraf an-Nawawi',
  },
};

// CENTRALIZED CATEGORY CONFIGURATION
export const CATEGORY_CONFIG = {
  'doa-praktis': {
    id: 'doa-praktis',
    title: 'Kumpulan Doa Praktis',
    description:
      'Berbagai doa praktis untuk menemani aktivitas dan kebutuhan selama ibadah.',
    fetchData: () =>
      import('../jsons/practiceDuas.json').then((module) => module.default),
  },
  'doa-haji': {
    id: 'doa-haji',
    title: 'Doa dan Dzikir Haji / Umroh',
    description:
      'Panduan lengkap doa dan dzikir selama menjalankan rukun ibadah.',
    fetchData: () =>
      import('../jsons/hajjUmrahDuas.json').then((module) => module.default),
  },
  'masjidil-haram': {
    id: 'masjidil-haram',
    title: 'Masjidil Haram',
    description:
      'Kumpulan doa khusus ketika berada di dalam kawasan Masjidil Haram.',
    fetchData: () =>
      import('../jsons/masjidHaramDuas.json').then((module) => module.default),
  },
  perjalanan: {
    id: 'perjalanan',
    title: 'Perjalanan',
    description:
      'Doa dan dzikir yang dibaca selama dalam perjalanan ibadah Anda.',
    fetchData: () =>
      import('../jsons/travelDuas.json').then((module) => module.default),
  },
};

// CENTRALIZED CATEGORY CONFIGURATION FOR DETAIL PAGE DUA
export const CATEGORY_ORDER = [
  'doa-praktis',
  'doa-haji',
  'masjidil-haram',
  'perjalanan',
];

// CENTRALIZED FILTERS FOR ENVENT
export const MONTH_OPTIONS = [
  { value: 'Semua Bulan', label: 'Semua Bulan' },
  { value: '01', label: 'Januari' },
  { value: '02', label: 'Februari' },
  { value: '03', label: 'Maret' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mei' },
  { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' },
  { value: '08', label: 'Agustus' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

export const TYPE_OPTIONS = [
  { value: 'Semua Tipe', label: 'Semua Kategori' },
  { value: 'jamaah', label: 'Jamaah' },
  { value: 'leader', label: 'Leader' },
];

export const STATUS_OPTIONS = [
  { value: 'Semua Status', label: 'Semua Status' },
  { value: 'mendatang', label: 'Mendatang' },
  { value: 'live', label: 'Live' },
  { value: 'selesai', label: 'Selesai' },
];

// ZONE TO SUB-DISTRICT MAPPING
export const DISTRICT_BY_ZONE = {
  A: [
    { label: 'Cikampek', value: 'CIKAMPEK' },
    { label: 'Jatisari', value: 'JATISARI' },
    { label: 'Kotabaru', value: 'KOTABARU' },
    { label: 'Purwasari', value: 'PURWASARI' },
    { label: 'Tirtamulya', value: 'TIRTAMULYA' },
  ],
  B: [
    { label: 'Banyusari', value: 'BANYUSARI' },
    { label: 'Cilamaya Kulon', value: 'CILAMAYA KULON' },
    { label: 'Cilamaya Wetan', value: 'CILAMAYA WETAN' },
    { label: 'Lemahabang', value: 'LEMAHABANG' },
    { label: 'Majalaya', value: 'MAJALAYA' },
    { label: 'Rawamerta', value: 'RAWAMERTA' },
    { label: 'Telagasari', value: 'TELAGASARI' },
    { label: 'Tempuran', value: 'TEMPURAN' },
  ],
  C: [
    { label: 'Ciampel', value: 'CIAMPEL' },
    { label: 'Karawang Timur', value: 'KARAWANG TIMUR' },
    { label: 'Klari', value: 'KLARI' },
  ],
  D: [
    { label: 'Karawang Barat', value: 'KARAWANG BARAT' },
    { label: 'Telukjambe Barat', value: 'TELUKJAMBE BARAT' },
    { label: 'Telukjambe Timur', value: 'TELUKJAMBE TIMUR' },
  ],
  E: [
    { label: 'Pangkalan', value: 'PANGKALAN' },
    { label: 'Tegalwaru', value: 'TEGALWARU' },
  ],
  F: [
    { label: 'Batujaya', value: 'BATUJAYA' },
    { label: 'Cibuaya', value: 'CIBUAYA' },
    { label: 'Cilebar', value: 'CILEBAR' },
    { label: 'Jayakerta', value: 'JAYAKERTA' },
    { label: 'Kutawaluya', value: 'KUTAWALUYA' },
    { label: 'Pakisjaya', value: 'PAKISJAYA' },
    { label: 'Pedes', value: 'PEDES' },
    { label: 'Rengasdengklok', value: 'RENGASDENGKLOK' },
    { label: 'Tirtajaya', value: 'TIRTAJAYA' },
  ],
};

// HELPR IMAGE RULE
export const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1 MB in Bytes

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

// ENDPOINT MAPPING BY USER ROLE
export const ENDPOINT_BY_ROLE = {
  user: 'user.php',
  leader: 'leader.php',
  admin: 'admin.php',
};

// FILTER LABEL FOR USER EVENT MENU
export const EVENT_FILTER_TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'mendatang', label: 'Menunggu' },
  { key: 'live', label: 'Berlangsung' },
  { key: 'selesai', label: 'Selesai' },
];

// HELPER ATTENDANCE FOT USER(Absensi Saya)
export const ATTENDANCE_STATUS = {
  PRESENT: 'hadir',
  ABSENT: 'absen',
};

export const ATTENDANCE_ALL_VALUE = 'all';

// ADMIN-ONLY ZONE FILTER OPTIONS FOR THE EVENT DETAIL PARTICIPANT LIST
export const ATTENDANCE_ZONE_OPTIONS = [
  { value: ATTENDANCE_ALL_VALUE, label: 'Semua Zona' },
  ...Object.keys(DISTRICT_BY_ZONE).map((zone) => ({
    value: zone,
    label: `Zona ${zone}`,
  })),
];

// MINIMUM ATTENDANCE FOR THE ISTITHA'AH RECOMMENDATION (PRD / MOCKUP FOOTER NOTE)
export const ATTENDANCE_MIN_PERCENTAGE = 75;

export const ATTENDANCE_STATUS_OPTIONS = [
  { value: ATTENDANCE_ALL_VALUE, label: 'Semua Status' },
  { value: ATTENDANCE_STATUS.PRESENT, label: 'Hadir' },
  { value: ATTENDANCE_STATUS.ABSENT, label: 'Tidak Hadir' },
];

export const MONTH_LABELS = [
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

// STATISTIC VALUES FOR ATTENDANCE PAGES (USER + ADMIN/LEADER RECAP)
export const CARD_TONES = {
  event: {
    card: 'border-transparent bg-gradient-to-br from-teal-400 to-emerald-600 hover:shadow-emerald-600/40',
    label: 'text-white',
    value: 'text-white',
    iconWrap: 'border-white/25 bg-white/20 backdrop-blur-xs text-white',
    hint: 'text-white/90',
    hintIcon: 'text-white',
  },
  rate: {
    card: 'border-transparent bg-gradient-to-br from-sky-600 to-blue-700 hover:shadow-sky-700/40',
    label: 'text-white',
    value: 'text-white',
    iconWrap: 'border-white/20 bg-white/20 backdrop-blur-xs text-white',
    hint: 'text-white/90',
    hintIcon: 'text-white',
  },
  present: {
    card: 'border-orange-200 bg-orange-400 hover:shadow-orange-200/80',
    label: 'text-white',
    value: 'text-white',
    iconWrap: 'border-orange-200/60 bg-orange-50/60 text-white',
    hint: 'text-white/90',
    hintIcon: 'text-white',
  },
  absent: {
    card: 'border-transparent bg-gradient-to-br from-pink-500 to-rose-600 hover:shadow-pink-600/40',
    label: 'text-white',
    value: 'text-white',
    iconWrap: 'border-white/20 bg-white/20 backdrop-blur-xs text-white',
    hint: 'text-white/90',
    hintIcon: 'text-white',
  },
};

// JAMAAH FINANCE (docs/finance-simak/jamaah/api-contract.md §4.1)
export const FINANCE_ALL_VALUE = 'all';

export const FINANCE_PER_PAGE = 10;

export const FINANCE_SEARCH_MAX = 100;

// API ENUM MAPS — VALUES MUST MATCH THE CONTRACT EXACTLY
export const FINANCE_CATEGORY = {
  PILGRIM_PAYMENT: 'pilgrim_payment',
  HOLY_LAND_PAYMENT: 'holy_land_payment',
};

const OBLIGATION_STATUS = {
  PAID: 'paid',
  PARTIAL: 'partial',
  UNPAID: 'unpaid',
};

export const TRANSACTION_STATUS = {
  VERIFIED: 'verified',
  PENDING: 'pending',
  REJECTED: 'rejected',
};

// OBLIGATION STATUS TABS (ORDER = UNPAID → PARTIAL → PAID)
export const FINANCE_STATUS_TABS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Status' },
  { value: OBLIGATION_STATUS.UNPAID, label: 'Belum Lunas' },
  { value: OBLIGATION_STATUS.PARTIAL, label: 'Dibayar Sebagian' },
  { value: OBLIGATION_STATUS.PAID, label: 'Lunas' },
];

export const FINANCE_CATEGORY_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Kategori' },
  { value: FINANCE_CATEGORY.PILGRIM_PAYMENT, label: 'Pembayaran Jamaah' },
  {
    value: FINANCE_CATEGORY.HOLY_LAND_PAYMENT,
    label: 'Pembayaran Tanah Suci',
  },
];

// ADMIN & LEADER FINANCE — PAGE SIZE (LIVE API, MOCK REMOVED)
export const FINANCE_ADMIN_LEADER_PER_PAGE = 10;

// ADMIN & LEADER FINANCE — CONTRACT §5 ENUMS (docs/finance-simak/admin-leader/documents/api-contract.md)
const FINANCE_AGGREGATE_STATUS = {
  PAID: 'paid',
  PARTIAL: 'partial',
  UNPAID: 'unpaid',
};

const FINANCE_TX_STATUS = {
  POSTED: 'posted',
  PENDING: 'pending',
  CORRECTED: 'corrected',
  CANCELLED: 'cancelled',
};

const FINANCE_ORG_TYPE = {
  INCOME: 'income',
  EXPENSE: 'expense',
};

const FINANCE_LEDGER_TYPE = {
  JAMAAH_PAYMENT: 'jamaah_payment',
  ORGANIZATION_INCOME: 'organization_income',
  ORGANIZATION_EXPENSE: 'organization_expense',
};

// ZONE FILTER OPTIONS — REUSES THE EXISTING DISTRICT_BY_ZONE KEYS (A–F)
export const FINANCE_ZONE_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Zona' },
  ...Object.keys(DISTRICT_BY_ZONE).map((zone) => ({
    value: zone,
    label: `Zona ${zone}`,
  })),
];

export const FINANCE_ORG_TYPE_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Tipe' },
  { value: FINANCE_ORG_TYPE.INCOME, label: 'Pemasukan' },
  { value: FINANCE_ORG_TYPE.EXPENSE, label: 'Pengeluaran' },
];

export const FINANCE_HISTORY_TYPE_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Tipe' },
  {
    value: FINANCE_LEDGER_TYPE.JAMAAH_PAYMENT,
    label: 'Pembayaran Jamaah',
  },
  {
    value: FINANCE_LEDGER_TYPE.ORGANIZATION_INCOME,
    label: 'Pemasukan Organisasi',
  },
  {
    value: FINANCE_LEDGER_TYPE.ORGANIZATION_EXPENSE,
    label: 'Pengeluaran Organisasi',
  },
];

export const FINANCE_HISTORY_STATUS_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Status' },
  { value: FINANCE_TX_STATUS.POSTED, label: 'Berhasil' },
  { value: FINANCE_TX_STATUS.PENDING, label: 'Menunggu' },
  { value: FINANCE_TX_STATUS.CORRECTED, label: 'Dikoreksi' },
  { value: FINANCE_TX_STATUS.CANCELLED, label: 'Dibatalkan' },
];

// ORDER = UNPAID → PARTIAL → PAID, MATCHING THE CONTRACT LIST ORDERING
export const FINANCE_JAMAAH_STATUS_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Status' },
  { value: FINANCE_AGGREGATE_STATUS.UNPAID, label: 'Belum Lunas' },
  { value: FINANCE_AGGREGATE_STATUS.PARTIAL, label: 'Dibayar Sebagian' },
  { value: FINANCE_AGGREGATE_STATUS.PAID, label: 'Lunas' },
];

// ADMIN & LEADER FINANCE — PER-PAGE FILTER DEFAULTS (CONTRACT §11 RESET LIST)
// ONLY THE KEYS EACH PAGE ACTUALLY SENDS; `zone` / `batch` STAY IN STATE FOR THE LEADER LOCKED CHIPS
export const FINANCE_DEFAULT_OVERVIEW_FILTERS = Object.freeze({
  zone: FINANCE_ALL_VALUE,
  batch: FINANCE_ALL_VALUE,
});

// VIEW 02 — `period` OPTIONS COME FROM `filterOptions.periods`, NEVER HARDCODED
export const FINANCE_DEFAULT_ORGANIZATION_FILTERS = Object.freeze({
  search: '',
  type: FINANCE_ALL_VALUE,
  zone: FINANCE_ALL_VALUE,
  period: FINANCE_ALL_VALUE,
  page: 1,
  perPage: FINANCE_ADMIN_LEADER_PER_PAGE,
});

// VIEW 03 — `summary` IGNORES THESE FILTERS, ONLY `filteredSummary` FOLLOWS THEM
export const FINANCE_DEFAULT_JAMAAH_FILTERS = Object.freeze({
  search: '',
  zone: FINANCE_ALL_VALUE,
  batch: FINANCE_ALL_VALUE,
  status: FINANCE_ALL_VALUE,
  page: 1,
  perPage: FINANCE_ADMIN_LEADER_PER_PAGE,
});

// VIEW 04 — NO PAGINATION (THE ACTION RETURNS AT MOST SIX ZONE ROWS)
export const FINANCE_DEFAULT_ZONE_SUMMARY_FILTERS = Object.freeze({
  zone: FINANCE_ALL_VALUE,
  period: FINANCE_ALL_VALUE,
});

// VIEW 05 — DATE BOUNDS USE THE `all` SENTINEL, NEVER AN EMPTY STRING
export const FINANCE_DEFAULT_HISTORY_FILTERS = Object.freeze({
  search: '',
  type: FINANCE_ALL_VALUE,
  zone: FINANCE_ALL_VALUE,
  status: FINANCE_ALL_VALUE,
  startDate: FINANCE_ALL_VALUE,
  endDate: FINANCE_ALL_VALUE,
  page: 1,
  perPage: FINANCE_ADMIN_LEADER_PER_PAGE,
});

// ADMIN-ONLY FINANCE — PAGE SIZES (CONTRACT §8.1, §9.1, §11.1)
export const FINANCE_ADMIN_ONLY_PAYMENT_ITEM_PER_PAGE = 10;
export const FINANCE_ADMIN_ONLY_HOLY_LAND_TX_PER_PAGE = 10;
export const FINANCE_ADMIN_ONLY_HOLY_LAND_OBLIGATION_PER_PAGE = 10;

// PAGE SIZE CHOICES — CONTRACT §9.1 ACCEPTS 5–50, THE DESIGN OFFERS FOUR OPTIONS
export const FINANCE_PER_PAGE_OPTIONS = Object.freeze([8, 10, 20, 50]);

export const FINANCE_ADMIN_ONLY_AUDIT_PER_PAGE = 10;

// INTERACTION HINTS RENDERED ABOVE EVERY FINANCE TABLE / LIST
export const FINANCE_TABLE_ACTION_HINT =
  'Ketuk baris yang diinginkan atau gunakan tombol pada kolom Aksi untuk melihat rincian lengkap dan mengelola data.';

export const FINANCE_TABLE_DETAIL_HINT =
  'Ketuk salah satu baris data pada tabel di bawah ini untuk melihat rincian lengkap.';

/* ---------------------------------------------------------------------------
 * ADMIN-ONLY FINANCE — SUB-PHASE 1.3 CONSTANTS (APPEND-ONLY)
 * Contract: docs/finance-simak/admin_only/documents/api-contract.md (enums §6).
 * Existing exports above are reused; none of them is renamed or duplicated.
 * ------------------------------------------------------------------------- */

// PAYMENT ITEM STATUS — CONTRACT §6
export const FINANCE_PAYMENT_ITEM_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

export const FINANCE_PAYMENT_ITEM_STATUS_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Status' },
  { value: FINANCE_PAYMENT_ITEM_STATUS.ACTIVE, label: 'Aktif' },
  { value: FINANCE_PAYMENT_ITEM_STATUS.INACTIVE, label: 'Tidak Aktif' },
];

// AUDIT ENTITY TYPE — CONTRACT §6.2 (LABELS ARE READY TO RENDER)
export const FINANCE_AUDIT_ENTITY_TYPE = {
  PAYMENT_ITEM: 'payment_item',
  JAMAAH_PAYMENT: 'jamaah_payment',
  JAMAAH_OBLIGATION: 'jamaah_obligation',
  ORGANIZATION_TRANSACTION: 'organization_transaction',
};

export const FINANCE_AUDIT_ENTITY_TYPE_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Entitas' },
  { value: FINANCE_AUDIT_ENTITY_TYPE.PAYMENT_ITEM, label: 'Pos Tagihan' },
  {
    value: FINANCE_AUDIT_ENTITY_TYPE.JAMAAH_PAYMENT,
    label: 'Pembayaran Jamaah',
  },
  {
    value: FINANCE_AUDIT_ENTITY_TYPE.JAMAAH_OBLIGATION,
    label: 'Kewajiban Jamaah',
  },
  {
    value: FINANCE_AUDIT_ENTITY_TYPE.ORGANIZATION_TRANSACTION,
    label: 'Kas Organisasi',
  },
];

// AUDIT ACTION TYPE — CONTRACT §6.1 (LABELS ARE READY TO RENDER)
export const FINANCE_AUDIT_ACTION_TYPE = {
  CREATE: 'create',
  UPDATE: 'update',
  CORRECT: 'correct',
  MANUAL_OVERRIDE: 'manual_override',
  DEACTIVATE: 'deactivate',
  REACTIVATE: 'reactivate',
  VERIFY: 'verify',
  REJECT: 'reject',
  VOID: 'void',
};

export const FINANCE_AUDIT_ACTION_TYPE_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Aksi' },
  { value: FINANCE_AUDIT_ACTION_TYPE.CREATE, label: 'Pembuatan' },
  { value: FINANCE_AUDIT_ACTION_TYPE.UPDATE, label: 'Pembaruan' },
  { value: FINANCE_AUDIT_ACTION_TYPE.CORRECT, label: 'Koreksi' },
  {
    value: FINANCE_AUDIT_ACTION_TYPE.MANUAL_OVERRIDE,
    label: 'Manual Override',
  },
  { value: FINANCE_AUDIT_ACTION_TYPE.DEACTIVATE, label: 'Penonaktifan' },
  { value: FINANCE_AUDIT_ACTION_TYPE.REACTIVATE, label: 'Pengaktifan' },
  { value: FINANCE_AUDIT_ACTION_TYPE.VERIFY, label: 'Verifikasi' },
  { value: FINANCE_AUDIT_ACTION_TYPE.REJECT, label: 'Penolakan' },
  { value: FINANCE_AUDIT_ACTION_TYPE.VOID, label: 'Pembatalan Transaksi' },
];

// AUDIT ZONE FILTER — `global` IS THE ADMIN-ONLY SENTINEL FOR `zone = null` ROWS
export const FINANCE_AUDIT_GLOBAL_ZONE = 'global';

export const FINANCE_AUDIT_ZONE_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Zona' },
  { value: FINANCE_AUDIT_GLOBAL_ZONE, label: 'Global' },
  ...Object.keys(DISTRICT_BY_ZONE).map((zone) => ({
    value: zone,
    label: `Zona ${zone}`,
  })),
];

// PAYMENT CURRENCY — CONTRACT §10.1 (`IDR` STORES `amount`, `SAR` STORES `originalAmount`)
export const FINANCE_CURRENCY_OPTIONS = [
  { value: 'IDR', label: 'IDR' },
  { value: 'SAR', label: 'SAR' },
];

// PAGE FILTER DEFAULTS — ONE RESET TARGET PER NEW VIEW (CONTRACT §8.1, §9.1, §11.1)
export const FINANCE_DEFAULT_PAYMENT_ITEM_FILTERS = Object.freeze({
  search: '',
  category: FINANCE_ALL_VALUE,
  status: FINANCE_ALL_VALUE,
  page: 1,
  perPage: FINANCE_ADMIN_ONLY_PAYMENT_ITEM_PER_PAGE,
});

export const FINANCE_DEFAULT_HOLY_LAND_FILTERS = Object.freeze({
  searchJamaah: '',
  searchItem: '',
  zone: FINANCE_ALL_VALUE,
  status: FINANCE_ALL_VALUE,
  startDate: FINANCE_ALL_VALUE,
  endDate: FINANCE_ALL_VALUE,
  page: 1,
  perPage: FINANCE_ADMIN_ONLY_HOLY_LAND_TX_PER_PAGE,
  obligationPage: 1,
  obligationPerPage: FINANCE_ADMIN_ONLY_HOLY_LAND_OBLIGATION_PER_PAGE,
});

export const FINANCE_DEFAULT_AUDIT_FILTERS = Object.freeze({
  search: '',
  zone: FINANCE_ALL_VALUE,
  entityType: FINANCE_ALL_VALUE,
  actionType: FINANCE_ALL_VALUE,
  startDate: FINANCE_ALL_VALUE,
  endDate: FINANCE_ALL_VALUE,
  page: 1,
  perPage: FINANCE_ADMIN_ONLY_AUDIT_PER_PAGE,
});
