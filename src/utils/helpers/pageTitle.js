/**
 * PAGE TITLE RESOLVER
 *
 * Maps the current route pathname to a document title so every page gets a
 * stable title without per-route configuration. Pure functions only.
 */

const APP_NAME = 'SIMAK';

export const LANDING_TITLE = 'SIMAK — Sistem Informasi Manajemen Haji & Umrah';
export const NOT_FOUND_TITLE = `Halaman Tidak Ditemukan | ${APP_NAME}`;

export const formatPageTitle = (label) => `${label} | ${APP_NAME}`;

// STATIC ROUTES
const EXACT_TITLES = {
  '/': LANDING_TITLE,
  '/quran': formatPageTitle("Al-Qur'an"),
  '/hadiths': formatPageTitle('Hadits'),
  '/duas': formatPageTitle('Doa & Dzikir'),
  '/login': formatPageTitle('Masuk'),
  '/register': formatPageTitle('Daftar Akun'),
  '/maintenance': formatPageTitle('Dalam Pengembangan'),
  '/hajj': formatPageTitle('Doa Haji & Umrah'),

  '/admin': formatPageTitle('Beranda Admin'),
  '/admin/home': formatPageTitle('Beranda Admin'),
  '/admin/profile': formatPageTitle('Profil Admin'),
  '/admin/users': formatPageTitle('Daftar Jamaah'),
  '/admin/users/create': formatPageTitle('Tambah Jamaah'),
  '/admin/events': formatPageTitle('Daftar Event'),
  '/admin/events/create': formatPageTitle('Tambah Event'),
  '/admin/finance': formatPageTitle('Keuangan'),
  '/admin/finance/zones': formatPageTitle('Keuangan Zona'),
  '/admin/finance/jamaah': formatPageTitle('Transaksi Jamaah'),
  '/admin/finance/zone-summary': formatPageTitle('Laporan Zona'),
  '/admin/finance/history': formatPageTitle('Riwayat Transaksi'),
  '/admin/finance/payment-items': formatPageTitle('Item Pembayaran'),
  '/admin/finance/holy-land': formatPageTitle('Tanah Suci'),
  '/admin/finance/audit-log': formatPageTitle('Audit Log'),

  '/leader': formatPageTitle('Beranda Leader'),
  '/leader/home': formatPageTitle('Beranda Leader'),
  '/leader/profile': formatPageTitle('Profil Leader'),
  '/leader/users': formatPageTitle('Daftar Jamaah'),
  '/leader/users/create': formatPageTitle('Tambah Jamaah'),
  '/leader/events': formatPageTitle('Daftar Event'),
  '/leader/events/create': formatPageTitle('Tambah Event'),
  '/leader/finance': formatPageTitle('Keuangan'),
  '/leader/finance/zones': formatPageTitle('Keuangan Zona'),
  '/leader/finance/jamaah': formatPageTitle('Transaksi Jamaah'),
  '/leader/finance/zone-summary': formatPageTitle('Laporan Zona'),
  '/leader/finance/history': formatPageTitle('Riwayat Transaksi'),
  '/leader/finance/audit-log': formatPageTitle('Audit Log'),

  '/attendance': formatPageTitle('Rekap Absensi'),
  '/attendance/recaps': formatPageTitle('Rekap Absensi'),

  '/user': formatPageTitle('Beranda'),
  '/user/home': formatPageTitle('Beranda'),
  '/user/profile': formatPageTitle('Profil'),
  '/user/events': formatPageTitle('Event Saya'),
  '/user/scan': formatPageTitle('Scan QR'),
  '/user/attendance': formatPageTitle('Absensi Saya'),
  '/user/finance': formatPageTitle('Ringkasan Keuangan'),
  '/user/finance/obligations': formatPageTitle('Tagihan'),
  '/user/finance/history': formatPageTitle('Riwayat Pembayaran'),
  '/user/form': formatPageTitle('Lengkapi Identitas'),
};

// DYNAMIC ROUTES, CHECKED IN ORDER (MOST SPECIFIC FIRST)
const PATTERN_TITLES = [
  [/^\/quran\/read\/[^/]+$/, formatPageTitle('Baca Surah')],
  [/^\/hadiths\/list\/[^/]+$/, formatPageTitle('Daftar Hadits')],
  [/^\/hajj\/categories\/[^/]+$/, formatPageTitle('Kategori Doa Haji')],
  [/^\/hajj\/categories\/[^/]+\/[^/]+$/, formatPageTitle('Detail Doa Haji')],
  [
    /^\/admin\/landing-page\/edit(?:\/[^/]+)?$/,
    formatPageTitle('Kelola Landing Page'),
  ],
  [/^\/admin\/users\/detail\/[^/]+$/, formatPageTitle('Detail Jamaah')],
  [/^\/admin\/users\/edit\/[^/]+$/, formatPageTitle('Edit Jamaah')],
  [/^\/admin\/events\/detail\/[^/]+$/, formatPageTitle('Detail Event')],
  [/^\/admin\/events\/edit\/[^/]+$/, formatPageTitle('Edit Event')],
  [/^\/leader\/users\/detail\/[^/]+$/, formatPageTitle('Detail Jamaah')],
  [/^\/leader\/users\/edit\/[^/]+$/, formatPageTitle('Edit Jamaah')],
  [/^\/leader\/events\/detail\/[^/]+$/, formatPageTitle('Detail Event')],
  [/^\/leader\/events\/edit\/[^/]+$/, formatPageTitle('Edit Event')],
  [/^\/attendance\/recaps\/[^/]+$/, formatPageTitle('Detail Rekap Absensi')],
  [/^\/attendance\/members\/[^/]+$/, formatPageTitle('Riwayat Absensi Jamaah')],
  [/^\/user\/materi\/[^/]+$/, formatPageTitle('Materi')],
];

export const normalizePath = (pathname = '') => {
  const [path] = String(pathname).split(/[?#]/);
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;

  if (withLeadingSlash.length > 1) {
    return withLeadingSlash.replace(/\/+$/, '');
  }

  return '/';
};

export const getPageTitle = (pathname) => {
  const path = normalizePath(pathname);
  const exactTitle = EXACT_TITLES[path];

  if (exactTitle) return exactTitle;

  const pattern = PATTERN_TITLES.find(([matcher]) => matcher.test(path));

  return pattern ? pattern[1] : NOT_FOUND_TITLE;
};
