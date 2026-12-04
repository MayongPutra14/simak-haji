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
  IconTrendingUp,
  IconReceiptOutline,
  IconHistoryArrow,
} from './decorations';

// JAMAAH FINANCE SUBMENU (USER / JAMAAH ONLY)
const FINANCE_SUB_ITEMS = [
  {
    id: 'finance-dashboard',
    label: 'Ringkasan',
    path: '/user/finance',
    IconOutline: IconTrendingUp,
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
      path: role === 'user' ? '/user/finance' : '/maintenance',
      IconOutline: IconWalletOutline,
      IconFill: IconWalletFill,
      ...(role === 'user' ? { subItems: FINANCE_SUB_ITEMS } : {}),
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
