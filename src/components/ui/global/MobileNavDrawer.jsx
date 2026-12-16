import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router';
import {
  IconChevronDown,
  IconClose,
  IconLogout,
} from '../../../utils/helpers/decorations';
import getNavItems from '../../../utils/helpers/navbar';
import {
  isChildRouteActive,
  isExactRoute,
  isHomeRoute,
  isParentGroupActive,
  isRouteActive,
} from '../../../utils/helpers/navigation';
import { useAuth } from '../../../features/auth/useAuth';

export const MOBILE_NAV_DRAWER_ID = 'mobile-nav-drawer';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// JOIN CLASSES WITHOUT MULTILINE TEMPLATE INTERPOLATION (KEEPS PRETTIER AND ESLINT ALIGNED)
const joinClass = (...classes) => classes.filter(Boolean).join(' ');

/**
 * MOBILE NAVIGATION DRAWER
 *
 * Secondary navigation surface for small screens. It reuses the single
 * getNavItems(role) config, supports nested finance groups, and keeps the
 * Scan QR action out of its list (it stays a separate FAB).
 */
export default function MobileNavDrawer({
  role = 'user',
  isOpen = false,
  onClose,
}) {
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    // lock background scrolling while the drawer is open
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = panelRef.current?.querySelectorAll(FOCUSABLE_SELECTOR);
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navItems = getNavItems(role);

  return (
    <div className="fixed inset-0 z-60 md:hidden">
      {/* BACKDROP (CLOSES THE DRAWER) */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* DRAWER PANEL */}
      <div
        ref={panelRef}
        id={MOBILE_NAV_DRAWER_ID}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${MOBILE_NAV_DRAWER_ID}-title`}
        className="relative flex h-full w-80 max-w-[85vw] flex-col overflow-x-hidden border-r bg-sea-green-900 shadow-2xl border-sea-green-800/80"
      >
        {/* DRAWER HEADER (FIXED) */}
        <div className="flex shrink-0 items-center justify-between border-b border-sea-green-800/60 px-4 py-4">
          <h2
            id={`${MOBILE_NAV_DRAWER_ID}-title`}
            className="text-base font-bold text-white"
          >
            SIMAK Navigasi
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup menu navigasi"
            className="rounded-lg p-2 text-sea-green-200 transition-colors hover:bg-sea-green-800/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sea-green-300"
          >
            <IconClose className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* DRAWER NAVIGATION AREA (INDEPENDENTLY SCROLLABLE) */}
        <nav
          aria-label="Menu navigasi seluler"
          className="min-h-0 flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3 py-4 sidebar-scrollbar"
        >
          {navItems.map((item) =>
            item.subItems?.length ? (
              <DrawerNavGroup key={item.id} item={item} onNavigate={onClose} />
            ) : (
              <DrawerNavLink key={item.id} item={item} onNavigate={onClose} />
            ),
          )}
        </nav>

        {/* DRAWER FOOTER (FIXED LOGOUT) */}
        <div className="shrink-0 border-t border-sea-green-800/60 px-3 pt-3 pb-safe">
          <LogoutDrawerItem />
        </div>
      </div>
    </div>
  );
}

/**
 * STANDALONE DRAWER LINK
 */
function DrawerNavLink({ item, onNavigate }) {
  const { path, label, IconOutline, IconFill } = item;
  const { pathname } = useLocation();
  const isActive = isHomeRoute(path)
    ? isExactRoute(path, pathname)
    : isRouteActive(path, pathname);
  const Icon = isActive ? IconFill : IconOutline;

  return (
    <NavLink
      to={path}
      end={isHomeRoute(path)}
      onClick={onNavigate}
      aria-current={isActive ? 'page' : undefined}
      className={joinClass(
        'flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sea-green-300',
        isActive
          ? 'bg-linear-to-r from-sea-green-600 to-sea-green-400 font-medium text-white shadow-lg shadow-sea-green-950/50'
          : 'text-sea-green-200/80 hover:bg-sea-green-900/60 hover:text-white',
      )}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 truncate">{label}</span>
    </NavLink>
  );
}

/**
 * EXPANDABLE DRAWER GROUP (ITEMS WITH `subItems`, E.G. FINANCE)
 */
function DrawerNavGroup({ item, onNavigate }) {
  const { path, label, IconOutline, IconFill, subItems } = item;
  const { pathname } = useLocation();

  // MANUAL TOGGLE IS SCOPED TO THE CURRENT ROUTE; A ROUTE CHANGE RE-APPLIES AUTO-EXPAND
  const [manualState, setManualState] = useState({
    pathname: null,
    isOpen: false,
  });

  const hasActiveChild = isParentGroupActive(subItems, path, pathname);
  const isFollowingRoute = manualState.pathname !== pathname;
  const isOpen = isFollowingRoute ? hasActiveChild : manualState.isOpen;
  const Icon = hasActiveChild ? IconFill : IconOutline;
  const submenuId = `drawer-submenu-${item.id}`;

  return (
    <div>
      <button
        type="button"
        onClick={() => setManualState({ pathname, isOpen: !isOpen })}
        aria-expanded={isOpen}
        aria-controls={submenuId}
        className={joinClass(
          'flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sea-green-300',
          hasActiveChild
            ? 'bg-linear-to-r from-sea-green-600 to-sea-green-400 font-medium text-white shadow-lg shadow-sea-green-950/50'
            : 'text-sea-green-200/80 hover:bg-sea-green-900/60 hover:text-white',
        )}
      >
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-left">{label}</span>
        <IconChevronDown
          className={joinClass(
            'h-4 w-4 shrink-0 transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul id={submenuId} className="mt-1 w-full min-w-0 space-y-1 pl-4">
          {subItems.map((subItem) => {
            const isSubItemActive = isChildRouteActive(
              subItem.path,
              path,
              pathname,
            );

            return (
              <li key={subItem.id} className="min-w-0">
                <NavLink
                  to={subItem.path}
                  end={subItem.path === path}
                  onClick={onNavigate}
                  aria-current={isSubItemActive ? 'page' : undefined}
                  className={joinClass(
                    'flex w-full min-w-0 items-center gap-2 rounded-none border-l-2 px-3 py-3 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sea-green-300',
                    isSubItemActive
                      ? 'border-sea-green-400 bg-sea-green-800/40 font-medium text-white'
                      : 'border-slate-600/50 text-sea-green-200/70 hover:bg-sea-green-900/60 hover:text-white',
                  )}
                >
                  <span className="shrink-0">
                    <subItem.IconOutline aria-hidden="true" />
                  </span>
                  <span className="min-w-0 truncate">{subItem.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/**
 * DRAWER LOGOUT ACTION (SAME BEHAVIOR AS DESKTOP)
 */
function LogoutDrawerItem() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
    >
      <IconLogout className="h-5 w-5" aria-hidden="true" />
      <span>Keluar</span>
    </button>
  );
}
