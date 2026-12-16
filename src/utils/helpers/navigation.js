import getNavItems from './navbar';

/**
 * SHARED NAVIGATION HELPERS
 *
 * Pure route active-state checks and menu selectors used by every
 * navigation surface (desktop sidebar, mobile bottom bar, mobile drawer)
 * so navigation logic is never duplicated between them.
 */

// NORMALIZE PATHS: KEEP A LEADING SLASH, DROP TRAILING SLASHES
const normalizePath = (path = '') => {
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;

  if (withLeadingSlash.length > 1) {
    return withLeadingSlash.replace(/\/+$/, '');
  }

  return withLeadingSlash;
};

// HOME ROUTES MATCH EXACTLY SO SIBLING ROUTES DO NOT KEEP THEM ACTIVE
const HOME_ROUTES = ['/admin/home', '/leader/home', '/user/home'];

// exact route match
export function isExactRoute(path, pathname) {
  return normalizePath(path) === normalizePath(pathname);
}

// home routes need exact matching on their NavLink
export function isHomeRoute(path) {
  return HOME_ROUTES.includes(normalizePath(path));
}

// generic active check: exact match or any nested path below the target
// (dynamic segments such as /attendance/recaps/:eventId match by prefix)
export function isRouteActive(path, pathname) {
  const target = normalizePath(path);
  const current = normalizePath(pathname);

  return current === target || current.startsWith(`${target}/`);
}

// a child path is active on its exact route; nested paths also match,
// except the parent's own path (keeps the group root from staying active)
export function isChildRouteActive(childPath, parentPath, pathname) {
  const child = normalizePath(childPath);
  const parent = normalizePath(parentPath);

  if (!isRouteActive(child, pathname)) return false;

  return child !== parent || isExactRoute(child, pathname);
}

// parent group is active when any of its sub items is active
export function isParentGroupActive(subItems = [], parentPath, pathname) {
  return subItems.some((subItem) =>
    isChildRouteActive(subItem.path, parentPath, pathname),
  );
}

// FALLBACK IDS THAT ALWAYS EXIST FOR EVERY ROLE (KEEPS THE BOTTOM BAR NON-EMPTY)
const BOTTOM_NAV_FALLBACK_IDS = ['home', 'schedule', 'finance', 'profile'];

// approved bottom navigation composition per role; scan qr is a separate fab
export function getBottomNavItems(role) {
  const navItems = getNavItems(role);
  const bottomNavItems = navItems.filter(
    (item) => item.isBottomNav && item.id !== 'scan-qr',
  );

  if (bottomNavItems.length > 0) return bottomNavItems;

  return navItems.filter((item) => BOTTOM_NAV_FALLBACK_IDS.includes(item.id));
}
