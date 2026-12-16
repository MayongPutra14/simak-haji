import { NavLink } from 'react-router';
import {
  IconQr as IconQrOutline,
  IconQrFill,
} from '../../../utils/helpers/decorations';

/**
 * JAMAAH-ONLY FLOATING SCAN QR ACTION
 *
 * Rendered outside the bottom navigation list. It must never become a
 * bottom nav item, a hamburger drawer item, or a desktop sidebar item.
 */
export default function ScanQrFab({ role = 'user' }) {
  // scan qr is only available for jamaah
  if (role !== 'user') return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-end px-4 pb-safe md:hidden">
      <NavLink
        to="/user/scan"
        end
        aria-label="Scan QR kehadiran"
        className="pointer-events-auto mb-20 flex h-14 w-14 items-center justify-center rounded-full border-4 border-sea-green-800 bg-linear-to-tr from-sea-green-600 to-sea-green-500 text-white shadow-xl transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sea-green-300 focus-visible:ring-offset-2 focus-visible:ring-offset-sea-green-900"
      >
        {({ isActive }) => {
          const Icon = isActive ? IconQrFill : IconQrOutline;

          return <Icon className="h-6 w-6 stroke-2" aria-hidden="true" />;
        }}
      </NavLink>
    </div>
  );
}
