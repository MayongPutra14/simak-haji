import { useCallback, useState } from 'react';
import { useLocation } from 'react-router';
import Header from './Header';
import Navigation from './Navigation';
import MobileNavDrawer from './MobileNavDrawer';
import ScanQrFab from './ScanQrFab';

/**
 * SHARED AUTHENTICATED NAVIGATION SHELL
 *
 * Owns the mobile drawer state so every role layout renders the same
 * navigation surfaces: desktop sidebar, header trigger, mobile drawer,
 * and the Jamaah-only Scan QR FAB.
 */
export default function NavigationShell({ role = 'user', children }) {
  const { pathname } = useLocation();

  // ROUTE-SCOPED DRAWER STATE: A PATHNAME CHANGE AUTOMATICALLY CLOSES IT
  const [drawerState, setDrawerState] = useState({
    pathname: null,
    isOpen: false,
  });

  const isDrawerOpen = drawerState.pathname === pathname && drawerState.isOpen;

  const openDrawer = useCallback(() => {
    setDrawerState({ pathname, isOpen: true });
  }, [pathname]);

  const closeDrawer = useCallback(() => {
    setDrawerState({ pathname, isOpen: false });
  }, [pathname]);

  return (
    <>
      <Navigation role={role} />

      <div className="flex flex-col flex-1 min-w-0 transition-all duration-300 md:pl-64">
        <Header onOpenDrawer={openDrawer} isDrawerOpen={isDrawerOpen} />
        {children}
      </div>

      <MobileNavDrawer
        role={role}
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
      />

      <ScanQrFab role={role} />
    </>
  );
}
