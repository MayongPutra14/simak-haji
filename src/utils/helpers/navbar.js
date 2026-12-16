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
  IconLayout,
  IconLayoutFIll,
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
const FINANCE_ADMIN_LEADER_SUB_ITEM_MAP = {
  overview: {
    id: 'finance-overview',
    label: 'Ringkasan',
    segment: '',
    IconOutline: IconDashboard,
  },
  paymentItems: {
    id: 'finance-payment-items',
    label: 'Item Pembayaran',
    segment: 'payment-items',
    IconOutline: IconReceiptOutline,
  },
  holyLand: {
    id: 'finance-holy-land',
    label: 'Tanah Suci',
    segment: 'holy-land',
    IconOutline: IconMecah,
  },
  jamaah: {
    id: 'finance-jamaah',
    label: 'Transaksi Jamaah',
    segment: 'jamaah',
    IconOutline: IconPeople,
  },
  transactionHistory: {
    id: 'finance-transaction-history',
    label: 'Riwayat Transaksi',
    segment: 'history',
    IconOutline: IconHistoryArrow,
  },
  organization: {
    id: 'finance-organization',
    label: 'Keuangan Zona',
    segment: 'zones',
    IconOutline: IconLandmark,
  },
  zoneSummary: {
    id: 'finance-zone-summary',
    label: 'Laporan Zona',
    segment: 'zone-summary',
    IconOutline: IconSpreadsheet,
  },
  auditLog: {
    id: 'finance-audit-log',
    label: 'Audit Log',
    segment: 'audit-log',
    IconOutline: IconHistoryArrow,
  },
};

// ONE ORDER PER ROLE: LEADER DROPS THE ADMIN-ONLY PAYMENT ITEMS AND HOLY LAND
const FINANCE_ADMIN_LEADER_SUB_ITEM_ORDER = {
  admin: [
    'overview',
    'paymentItems',
    'holyLand',
    'jamaah',
    'transactionHistory',
    'organization',
    'zoneSummary',
    'auditLog',
  ],
  leader: [
    'overview',
    'jamaah',
    'transactionHistory',
    'organization',
    'zoneSummary',
    'auditLog',
  ],
};

// FINANCE ROOT PER ROLE — KEEPS THE MOBILE BOTTOM NAV ON A SINGLE LINK
const FINANCE_ROOT_BY_ROLE = {
  admin: '/admin/finance',
  leader: '/leader/finance',
  user: '/user/finance',
};

// BUILD ROLE-AWARE FINANCE SUB-ITEMS IN THE ORDER ABOVE
const getFinanceAdminLeaderSubItems = (role) => {
  const rootPath = FINANCE_ROOT_BY_ROLE[role] ?? FINANCE_ROOT_BY_ROLE.leader;
  const order =
    FINANCE_ADMIN_LEADER_SUB_ITEM_ORDER[role] ??
    FINANCE_ADMIN_LEADER_SUB_ITEM_ORDER.leader;

  return order.map((key) => {
    const { segment, ...subItem } = FINANCE_ADMIN_LEADER_SUB_ITEM_MAP[key];

    return {
      ...subItem,
      path: segment ? `${rootPath}/${segment}` : rootPath,
    };
  });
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
    // ATTENDANCE: RECAP FOR ADMIN/LEADER, PERSONAL ATTENDANCE FOR JAMAAH
    attendance: {
      id: 'attendance',
      label:
        role === 'admin' || role === 'leader' ? 'Rekap Absensi' : 'Absensi Saya',
      path:
        role === 'admin' || role === 'leader'
          ? '/attendance/recaps'
          : '/user/attendance',
      IconOutline: IconQrOutline,
      IconFill: IconQrFill,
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
    // LANDING PAGE MANAGEMENT (ADMIN ONLY)
    landing: {
      id: 'landing',
      label: 'Landing Page',
      path: '/admin/landing-page/edit',
      IconOutline: IconLayout,
      IconFill: IconLayoutFIll,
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

  // STANDARD GLOBAL ORDERING: BERANDA, JAMAAH, EVENT, REKAP ABSENSI, KEUANGAN,
  // LANDING PAGE (ADMIN ONLY), PROFIL
  if (role === 'admin') {
    return [
      commonItems.home,
      jamaahItem,
      commonItems.schedule,
      commonItems.attendance,
      commonItems.finance,
      commonItems.landing,
      commonItems.profile,
    ];
  }

  if (role === 'leader') {
    return [
      commonItems.home,
      jamaahItem,
      commonItems.schedule,
      commonItems.attendance,
      commonItems.finance,
      commonItems.profile,
    ];
  }

  // DEFAULT ROLE = USER / JAMAAH (JAMAAH MENU HIDDEN, SCAN QR KEPT AS PRIMARY)
  return [
    commonItems.home,
    commonItems.schedule,
    qrItem,
    commonItems.attendance,
    commonItems.finance,
    commonItems.profile,
  ];
}
