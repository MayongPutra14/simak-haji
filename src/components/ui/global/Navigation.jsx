import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router';
import {
  IconChevronDown,
  IconLogout,
} from '../../../utils/helpers/decorations';
import getNavItems from '../../../utils/helpers/navbar';
import {
  isChildRouteActive,
  isHomeRoute,
  isParentGroupActive,
} from '../../../utils/helpers/navigation';
import SimakLogo from '../../../assets/images/simak-logo.webp';
import { useAuth } from '../../../features/auth/useAuth';

// JOIN CLASSES WITHOUT MULTILINE TEMPLATE INTERPOLATION (KEEPS PRETTIER AND ESLINT ALIGNED)
const joinClass = (...classes) => classes.filter(Boolean).join(' ');

const SIDEBAR_ITEM_BASE_CLASS =
  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-300';
const SIDEBAR_ITEM_ACTIVE_CLASS =
  'bg-linear-to-r from-sea-green-600 to-sea-green-400 text-white shadow-lg shadow-sea-green-950/50 scale-[1.02]';
const SIDEBAR_ITEM_IDLE_CLASS =
  'text-sea-green-200/80 hover:bg-sea-green-900/60 hover:text-white';

// VISIBLE KEYBOARD FOCUS FOR EVERY DESKTOP SIDEBAR CONTROL
const SIDEBAR_FOCUS_CLASS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sea-green-300 focus-visible:ring-offset-2 focus-visible:ring-offset-sea-green-900';
const SIDEBAR_CHILD_FOCUS_CLASS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sea-green-300';

const PRIMARY_ITEM_BASE_CLASS =
  'relative flex flex-col items-center justify-center transition-transform duration-200 ease-in-out cursor-pointer group -top-6 active:scale-95';
const PRIMARY_ITEM_ACTIVE_CLASS =
  'bg-linear-to-tr from-sea-green-500 via-sea-green-400 to-sea-green-300 text-sea-green-950 scale-110 shadow-sea-green-500/40 ring-2 ring-sea-green-400';
const PRIMARY_ITEM_IDLE_CLASS =
  'bg-linear-to-tr from-sea-green-600 to-sea-green-500 text-white hover:scale-105';

export default function Navigation({ role = 'user' }) {
  const navItems = getNavItems(role);

  return (
    <>
      {/* DESKTOP SIDEBAR (md size ke atas) */}
      <aside
        className="fixed top-0 bottom-0 left-0 z-40 hidden h-screen w-55 flex-col border-r bg-sea-green-900 p-4 shadow-2xl border-sea-green-800/80 md:flex"
        aria-label="Navigasi utama desktop"
      >
        {/* SIDEBAR HEADER (FIXED) */}
        <div className="shrink-0">
          {/* BRAND & LOGO SIDEBAR */}
          <div className="flex items-center gap-3 px-3 py-4 mb-6 border-b border-sea-green-800/60">
            <img
              src={SimakLogo}
              alt="SIMAK Logo"
              className="object-contain w-10 h-10 shrink-0"
            />
            <div>
              <h1 className=" font-bold leading-tight text-white">
                {role === 'admin'
                  ? 'SIMAK Admin'
                  : role === 'leader'
                    ? 'SIMAK Leader'
                    : 'SIMAK Jamaah'}
              </h1>
            </div>
          </div>
        </div>

        {/* SIDEBAR NAVIGATION AREA (INDEPENDENTLY SCROLLABLE) */}
        <nav
          className="min-h-0 flex-1 space-y-2 overflow-y-auto"
          aria-label="Menu navigasi"
        >
          {navItems.map((item) => (
            <SidebarNavItem key={item.id} item={item} />
          ))}
        </nav>

        {/* SIDEBAR FOOTER (FIXED LOGOUT) */}
        <div className="mt-4 shrink-0 border-t border-sea-green-800/60 pt-4">
          <LogoutNavItem />
        </div>
      </aside>

      {/* MOBILE BOTTOM NAVBAR */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 px-2 border-t shadow-2xl md:hidden bg-sea-green-900 backdrop-blur-md border-sea-green-800/80 pb-safe"
        aria-label="Mobile Navigation"
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {navItems.map((item) => {
            if (item.isPrimary) {
              return <PrimaryNavItem key={item.id} item={item} />;
            }
            return <StandardNavItem key={item.id} item={item} />;
          })}
        </div>
      </nav>
    </>
  );
}

/**
 * SIDEBAR NAV ITEM (DESKTOP)
 */
function SidebarNavItem({ item }) {
  const { path, label, IconOutline, IconFill } = item;

  // EXPANDABLE GROUP ONLY WHEN THE ITEM HAS SUB-ITEMS; EVERY OTHER ITEM KEEPS ITS LINK
  if (Array.isArray(item.subItems) && item.subItems.length > 0) {
    return <SidebarNavGroup item={item} />;
  }

  return (
    <NavLink
      to={path}
      end={isHomeRoute(path)}
      className={({ isActive }) =>
        joinClass(
          SIDEBAR_ITEM_BASE_CLASS,
          SIDEBAR_FOCUS_CLASS,
          isActive ? SIDEBAR_ITEM_ACTIVE_CLASS : SIDEBAR_ITEM_IDLE_CLASS,
        )
      }
    >
      {({ isActive }) => {
        const Icon = isActive ? IconFill : IconOutline;
        return (
          <>
            <Icon
              className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-sea-green-300'}`}
            />
            <span>{label}</span>
          </>
        );
      }}
    </NavLink>
  );
}

/**
 * EXPANDABLE DESKTOP SIDEBAR GROUP (ITEMS WITH `subItems`)
 */
function SidebarNavGroup({ item }) {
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
  const submenuId = `sidebar-submenu-${item.id}`;

  return (
    <div>
      <button
        type="button"
        onClick={() => setManualState({ pathname, isOpen: !isOpen })}
        aria-expanded={isOpen}
        aria-controls={submenuId}
        className={joinClass(
          'flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-300',
          SIDEBAR_FOCUS_CLASS,
          hasActiveChild
            ? 'bg-linear-to-r from-sea-green-600 to-sea-green-400 text-white shadow-lg shadow-sea-green-950/50 ring-1 ring-inset ring-sea-green-300/70'
            : 'text-sea-green-200/80 hover:bg-sea-green-900/60 hover:text-white',
        )}
      >
        <Icon
          className={joinClass(
            'h-5 w-5 shrink-0',
            hasActiveChild ? 'text-white' : 'text-sea-green-300',
          )}
        />
        <span className="flex-1 text-left">{label}</span>
        <IconChevronDown
          className={joinClass(
            'h-4 w-4 shrink-0 transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen && (
        <ul id={submenuId} className="mt-1 space-y-1 pl-4">
          {subItems.map((subItem) => {
            const isSubItemActive = isChildRouteActive(
              subItem.path,
              path,
              pathname,
            );

            return (
              <li key={subItem.id}>
                <NavLink
                  to={subItem.path}
                  end={subItem.path === path}
                  aria-current={isSubItemActive ? 'page' : undefined}
                  className={joinClass(
                    'flex items-center gap-2 rounded-lg border-l-4 px-3 py-2 text-xs transition-colors',
                    SIDEBAR_CHILD_FOCUS_CLASS,
                    isSubItemActive
                      ? 'border-sea-green-400 bg-sea-green-800/60 font-medium text-white'
                      : 'border-transparent text-sea-green-200/80 hover:bg-sea-green-900/60 hover:text-white',
                  )}
                >
                  <span>
                    <subItem.IconOutline />
                  </span>
                  <span>{subItem.label}</span>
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
 * LOGOUT NAV ITEM (DESKTOP ONLY)
 *
 */
function LogoutNavItem() {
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
      className="group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-red-400 transition-all duration-200 cursor-pointer hover:bg-red-500/10 hover:text-red-300 active:bg-linear-to-r active:from-red-600 active:to-red-500 active:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-sea-green-900"
    >
      <IconLogout className="w-5 h-5 text-red-400 transition-colors group-active:text-white" />
      <span>Keluar</span>
    </button>
  );
}

/**
 * STANDARD NAV ITEM (MOBILE)
 */
function StandardNavItem({ item }) {
  const { path, label, IconOutline, IconFill } = item;

  return (
    <NavLink
      to={path}
      end={isHomeRoute(path)}
      className={({ isActive }) => `
        group relative flex flex-col items-center justify-center min-w-14 px-2 py-3 rounded-xl
        transition-all duration-200 ease-in-out select-none cursor-pointer
        ${isActive ? 'text-white' : 'text-sea-green-300 hover:text-sea-green-100'}
      `}
    >
      {({ isActive }) => {
        const Icon = isActive ? IconFill : IconOutline;
        return (
          <>
            <div
              className={`p-2 rounded-xl transition-all duration-300 ${
                isActive
                  ? 'bg-linear-to-r from-sea-green-600 to-sea-green-400 text-white shadow-md'
                  : ''
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <span
              className={`text-[12px] tracking-tight mt-0.5 leading-tight ${
                isActive ? 'font-medium text-white' : ' text-sea-green-300'
              }`}
            >
              {label}
            </span>
          </>
        );
      }}
    </NavLink>
  );
}

/**
 * PRIMARY SCAN QR NAV ITEM (MOBILE FLOATING)
 */
function PrimaryNavItem({ item }) {
  const { path, label, IconOutline, IconFill } = item;

  return (
    <NavLink to={path} end className={PRIMARY_ITEM_BASE_CLASS}>
      {({ isActive }) => {
        const Icon = isActive ? IconFill : IconOutline;
        return (
          <>
            <div
              className={joinClass(
                'rounded-full border-4 border-sea-green-800 p-3.5 shadow-xl transition-all duration-300 ease-out',
                isActive ? PRIMARY_ITEM_ACTIVE_CLASS : PRIMARY_ITEM_IDLE_CLASS,
              )}
            >
              <Icon className="w-6 h-6 stroke-2" />
            </div>
            <span
              className={`
                text-[10px] font-semibold tracking-tight mt-0.5 leading-tight
                ${isActive ? 'text-sea-green-300 font-bold' : 'text-sea-green-200'}
              `}
            >
              {label}
            </span>
          </>
        );
      }}
    </NavLink>
  );
}
