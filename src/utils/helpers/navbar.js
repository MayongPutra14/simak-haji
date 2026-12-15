import {
  IconHome as IconHomeOutline,
  IconHomeFill,
  IconCalendar as IconCalendarOutline,
  IconCalendarFill,
  IconPerson as IconPersonOutline,
  IconPersonFill,
  IconQr as IconQrOutline,
  IconQrFill,
  IconWallet as IconWalletOutline,
  IconWalletFill,
  IconPeopleOutline,
  IconPeopleFill,
  IconPeople,
  IconReceiptOutline,
  IconMecah,
  IconHistoryArrow,
  IconSpreadsheet,
  IconLandmark,
  IconDashboard,
} from './decorations';

// JAMAAH FINANCE SUBMENU (USER / JAMAAH ONLY)
const FINANCE_SUB_ITEMS = [
  {
    id: 'finance-dashboard',
    label: 'Ringkasan',
    path: '/user/finance',
    IconOutline: IconDashboard,
  },
  {
    id: 'finance-obligations',
    label: 'Tagihan',
    path: '/user/finance/obligations',
    IconOutline: IconReceiptOutline,
  },
  {
    id: 'finance-history',
    label: 'Riwayat',
    path: '/user/finance/history',
    IconOutline: IconHistoryArrow,
  },
];

// ADMIN & LEADER FINANCE SUBMENU (DESKTOP ONLY) — PATHS RESOLVED PER ROLE BELOW
const FINANCE_ADMIN_LEADER_SUB_ITEM_CONFIG = [
  {
    id: 'finance-overview',
    label: 'Ringkasan',
    segment: '',
    IconOutline: IconDashboard,
  },
  {
    id: 'finance-organization',
    label: 'Keuangan Zona',
    segment: 'zones',
    IconOutline: IconLandmark,
  },
  {
    id: 'finance-jamaah',
    label: 'Transaksi Jamaah',
    segment: 'jamaah',
    IconOutline: IconPeople,
  },
  {
    id: 'finance-zone-summary',
    label: 'Laporan Zona',
    segment: 'zone-summary',
    IconOutline: IconSpreadsheet,
  },
  {
    id: 'finance-transaction-history',
    label: 'Riwayat Transaksi',
    segment: 'history',
    IconOutline: IconHistoryArrow,
  },
];

// FINANCE ROOT PER ROLE — KEEPS THE MOBILE BOTTOM NAV ON A SINGLE LINK
const FINANCE_ROOT_BY_ROLE = {
  admin: '/admin/finance',
  leader: '/leader/finance',
  user: '/user/finance',
};

// ROLE EXTRAS — APPENDED AFTER THE SHARED FIVE, DESKTOP SUBMENU ONLY
const FINANCE_ADMIN_LEADER_ROLE_EXTRA_CONFIG = {
  admin: [
    {
      id: 'finance-payment-items',
      label: 'Item Pembayaran',
      segment: 'payment-items',
      IconOutline: IconReceiptOutline,
    },
    {
      id: 'finance-holy-land',
      label: 'Tanah Suci',
      segment: 'holy-land',
      IconOutline: IconMecah,
    },
    {
      id: 'finance-audit-log',
      label: 'Log Audit',
      segment: 'audit-log',
      IconOutline: IconHistoryArrow,
    },
  ],
  leader: [
    {
      id: 'finance-audit-log',
      label: 'Log Audit',
      segment: 'audit-log',
      IconOutline: IconHistoryArrow,
    },
  ],
};

// BUILD ROLE-AWARE FINANCE SUB-ITEMS FOR ADMIN & LEADER
const getFinanceAdminLeaderSubItems = (role) => {
  const rootPath = FINANCE_ROOT_BY_ROLE[role] ?? FINANCE_ROOT_BY_ROLE.leader;
  const roleExtras = FINANCE_ADMIN_LEADER_ROLE_EXTRA_CONFIG[role] ?? [];

  return [...FINANCE_ADMIN_LEADER_SUB_ITEM_CONFIG, ...roleExtras].map(
    ({ segment, ...subItem }) => ({
      ...subItem,
      path: segment ? `${rootPath}/${segment}` : rootPath,
    }),
  );
};

export default function getNavItems(role) {
  const commonItems = {
    home: {
      id: 'home',
      label: 'Beranda',
      path:
        role === 'admin'
          ? '/admin/home'
          : role === 'leader'
            ? '/leader/home'
            : '/user/home',
      IconOutline: IconHomeOutline,
      IconFill: IconHomeFill,
    },
    schedule: {
      id: 'schedule',
      label: 'Event',
      path:
        role === 'admin'
          ? '/admin/events'
          : role === 'leader'
            ? '/leader/events'
            : '/user/events',
      IconOutline: IconCalendarOutline,
      IconFill: IconCalendarFill,
    },
    finance: {
      id: 'finance',
      label: 'Keuangan',
      path: FINANCE_ROOT_BY_ROLE[role] ?? FINANCE_ROOT_BY_ROLE.leader,
      IconOutline: IconWalletOutline,
      IconFill: IconWalletFill,
      subItems:
        role === 'user'
          ? FINANCE_SUB_ITEMS
          : getFinanceAdminLeaderSubItems(role),
    },
    profile: {
      id: 'profile',
      label: 'Profil',
      path:
        role === 'admin'
          ? '/admin/profile'
          : role === 'leader'
            ? '/leader/profile'
            : '/user/profile',
      IconOutline: IconPersonOutline,
      IconFill: IconPersonFill,
    },
  };

  // MENU SCAN QR (only for jamaah / user)
  const qrItem = {
    id: 'scan-qr',
    label: 'Scan QR',
    path: '/user/scan',
    IconOutline: IconQrOutline,
    IconFill: IconQrFill,
    isPrimary: true, // Floating button for mobile
  };

  // MENU JAMAAH (only for admin)
  const jamaahItem = {
    id: 'jamaah',
    label: 'Jamaah',
    path:
      role === 'admin'
        ? '/admin/users'
        : role === 'leader'
          ? '/leader/users'
          : '',
    IconOutline: IconPeopleOutline,
    IconFill: IconPeopleFill,
  };

  if (role === 'admin') {
    return [
      commonItems.home,
      jamaahItem,
      commonItems.schedule,
      commonItems.finance,
      commonItems.profile,
    ];
  }

  if (role === 'leader') {
    return [
      commonItems.home,
      jamaahItem,
      commonItems.schedule,
      commonItems.finance,
      commonItems.profile,
    ];
  }

  // DEFAULT ROLE = USER / JAMAAH
  return [
    commonItems.home,
    commonItems.schedule,
    qrItem,
    commonItems.finance,
    commonItems.profile,
  ];
}
