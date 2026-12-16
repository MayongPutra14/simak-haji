# Navigation Architecture & Responsive Navigation — Task Breakdown

Source PRD: `docs/layouts/prd-navigation-architecture.md`

## Hard Rules (Apply to Every Sub-Phase)

- **Frontend UI/UX only:** React 19, Vite, Tailwind CSS v4, React Router. Zero backend, PHP, SQL, or API changes.
- **No auth/permission changes:** Menu visibility is presentation only; keep existing `ProtectedRoute`, `MaterialGuardRoute`, guards, and backend authorization intact.
- **Standard global ordering:** `Beranda` → `Jamaah` → `Event` → `Rekap Absensi` (Admin/Leader) or `Absensi Saya` (Jamaah) → `Keuangan` → `Landing Page` (Admin-only) → `Profil` → `Keluar`.
- **Single source of truth:** One role-aware menu configuration in `src/utils/helpers/navbar.js`; never define separate desktop/mobile menus.
- **Desktop Sidebar:** Full-height flex column with 3 zones: fixed header, independently scrollable navigation area, fixed non-scrolling logout footer. Logout must never scroll out of view or overlap menu content.
- **Mobile split:** Keep 3 separate elements — (1) role-optimized, non-empty Bottom Navigation, (2) Hamburger Menu + slide-over drawer with nested submenus, reachable logout, Escape/backdrop/close-button dismissal, and scrollable menu list with fixed footer, (3) floating Scan QR FAB.
- **Scan QR non-negotiable:** Keep it as a floating action button (FAB), Jamaah-only. Do NOT turn it into a Bottom Nav item, drawer item, or sidebar item, and do not change its behavior.
- **Feature Hub:** Keep layout and supporting modules (Al-Qur'an, Hadits, Doa & Dzikir, Doa Haji & Umrah). Remove duplicated shortcuts for globally promoted features.
- **Landing Page CMS:** Preserve existing horizontal internal navigation and all editing workflows. Only add the Admin parent menu entry to global navigation.
- **Language:** English code, comments, and docs; Indonesian user-facing UI labels.
- **Code placement:** Pure route/menu helpers go in `src/utils/helpers/`; shared navigation UI in `src/components/ui/global/`. Import React Router APIs from `react-router` only.
- **Per-phase reporting:** Report findings after each PRD phase before starting the next phase.

---

## Phase 1 — Navigation Architecture Review

> Phase 1 changes no application source code. It confirms the mapping below against the current codebase before implementation starts.

### 1.1 Verify current routes, guards, and layouts

- [x] Inventory all role routes in `src/routes/AppRoutes.jsx`: `/admin/*`, `/leader/*`, `/user/*`, `/attendance/*`, `/user/form`, `/user/materi/:id`, `/hajj`.
- [x] Confirm which routes are rendered inside `AdminLayout`, `LeaderLayout`, `UserLayout`, and `AttendanceLayout`.
- [x] Flag authenticated routes that render outside the global navigation shell (`/hajj/*`, `/user/materi/:id`, `/user/form`) for individual review in Phase 4.
- [x] Files reviewed: `src/routes/AppRoutes.jsx`, `src/layouts/*.jsx` (read-only).

### 1.2 Verify current navigation and Feature Hub configuration

- [x] Audit current items in `src/utils/helpers/navbar.js`: Admin/Leader items, Jamaah items, Finance submenu order and role filtering, Scan QR `isPrimary`.
- [x] Audit duplicated globally promoted shortcuts in `src/utils/helpers/featureMenu.js`: `Landing Page`, `Rekap Absen`, `Absensi Saya`.
- [x] Confirm existing `Navigation.jsx` desktop sidebar and mobile bottom-nav rendering, including the current `PrimaryNavItem` Scan QR usage.
- [x] Files reviewed: `src/utils/helpers/navbar.js`, `src/utils/helpers/featureMenu.js`, `src/components/ui/global/Navigation.jsx` (read-only).

#### Phase 1.1–1.2 Audit Notes

**Routes & guards (`AppRoutes.jsx`)**

- Admin: `ProtectedRoute(['admin'])` → `/admin` `AdminLayout` → index→`home`, `home`, `profile`, `landing-page/edit` (+`:sectionKey`), `users` (index/create/detail/:userId/edit/:userId), `events` (index/create/detail/:eventId/edit/:eventId), `finance`, `finance/{zones,jamaah,zone-summary,history,payment-items,holy-land,audit-log}`.
- Leader: `ProtectedRoute(['leader'])` → `/leader` `LeaderLayout` → index→`home`, `home`, `profile`, `users/*` CRUD, `events/*` CRUD, `finance` + `{zones,jamaah,zone-summary,history,audit-log}`.
- Attendance: `ProtectedRoute(['admin','leader'])` → `/attendance` `AttendanceLayout` → index→`recaps`, `recaps`, `recaps/:eventId`, `members/:userId`.
- Jamaah: `ProtectedRoute(['user'])` → `RequiredCompletedIdentity` → `/user` `UserLayout` → index→`home`, `home`, `profile`, `events`, `scan`, `attendance`, `finance`, `finance/{obligations,history}`.
- Outside the shell (flagged for Phase 4): `/hajj/*` (ProtectedRoute all roles, no layout), `/user/materi/:id` (`MaterialGuardRoute`, fullscreen PDF), `/user/form` (`RequiredInCompletedIdentity`, onboarding).
- Public: `/`, `/quran`, `/hadiths`, `/duas`, `/login`, `/register` (`PublicRoute`), `/maintenance`, `*`.
- `AttendanceLayout` has no bottom padding (`pb-20`) unlike the other layouts, so the fixed mobile Bottom Nav can obscure content (Phase 4.1).

**Navigation config (`navbar.js`)**

- Admin/Leader: `Beranda`, `Jamaah`, `Event`, `Keuangan`, `Profil`. Jamaah: `Beranda`, `Event`, `Scan QR` (`isPrimary`), `Keuangan`, `Profil`.
- Missing from global config: `Rekap Absensi` (`/attendance/recaps`, Admin/Leader), `Absensi Saya` (`/user/attendance`, Jamaah), `Landing Page` (`/admin/landing-page/edit`, Admin-only).
- Finance order matches the PRD: Jamaah `Ringkasan/Tagihan/Riwayat`; Admin 8 items; Leader 6 items. Role filtering uses `FINANCE_ADMIN_LEADER_SUB_ITEM_ORDER` + `FINANCE_ROOT_BY_ROLE`; an unknown role falls back to the Leader root/order. `jamaahItem.path` is `''` for Jamaah but the item is not returned for that role.
- `Scan QR` is flagged `isPrimary` and rendered inside the Bottom Nav flex as `PrimaryNavItem` (`-top-6`, not a true standalone FAB).

**Feature Hub (`featureMenu.js`)**

- Duplicates to remove in 4.4: Admin `Landing Page` + `Rekap Absen`, Leader `Rekap Absen`, Jamaah `Absensi Saya`.
- Supporting modules to retain: `Al-Qur'an`, `Hadits`, `Doa & Dzikir`, `Doa Haji & Umrah`. `_moreItem` is defined but unused, and the role ternaries on the Islamic item paths return identical values.

**Navigation rendering (`Navigation.jsx`)**

- Desktop: fixed `aside` (`w-55`, `hidden md:flex`, `justify-between`) with brand header, `<nav>` menu (no `overflow-y-auto`) and logout footer; submenus render only here via `SidebarNavGroup`.
- Mobile: fixed Bottom Nav (`md:hidden`, `pb-safe`) mapping all `navItems`; `isPrimary` → `PrimaryNavItem`, else `StandardNavItem` (subItems ignored, parent links to finance root). No Hamburger Menu/drawer exists yet, and `Keluar` is desktop-only.
- Active-state logic is inline in the components (hardcoded home `isExact` paths, local `isChildRouteActive`), a candidate for extraction into `src/utils/helpers/navigation.js` (2.2).

### 1.3 Confirm role-specific global menu mapping

Final mapping based on the current codebase and PRD standard ordering:

| Order | Global Item (UI Label)           | Admin                                     | Leader                                      | Jamaah                                       |
| ----- | -------------------------------- | ----------------------------------------- | ------------------------------------------- | -------------------------------------------- |
| 1     | `Beranda`                        | `/admin/home`                             | `/leader/home`                              | `/user/home`                                 |
| 2     | `Jamaah`                         | `/admin/users`                            | `/leader/users`                             | Hidden (unauthorized; current path is empty) |
| 3     | `Event`                          | `/admin/events`                           | `/leader/events`                            | `/user/events`                               |
| 4     | `Rekap Absensi` / `Absensi Saya` | `Rekap Absensi` → `/attendance/recaps`    | `Rekap Absensi` → `/attendance/recaps`      | `Absensi Saya` → `/user/attendance`          |
| 5     | `Keuangan`                       | `/admin/finance` + Admin finance submenus | `/leader/finance` + Leader finance submenus | `/user/finance` + Jamaah finance submenus    |
| 6     | `Landing Page`                   | `/admin/landing-page/edit`                | Hidden (Admin-only)                         | Hidden                                       |
| 7     | `Profil`                         | `/admin/profile`                          | `/leader/profile`                           | `/user/profile`                              |
| 8     | `Keluar`                         | Logout action                             | Logout action                               | Logout action                                |

Finance submenus (unchanged):

- **Jamaah:** `Ringkasan` (`/user/finance`), `Tagihan` (`/user/finance/obligations`), `Riwayat` (`/user/finance/history`).
- **Admin:** `Ringkasan`, `Item Pembayaran`, `Tanah Suci`, `Transaksi Jamaah`, `Riwayat Transaksi`, `Keuangan Zona`, `Laporan Zona`, `Audit Log`.
- **Leader:** `Ringkasan`, `Transaksi Jamaah`, `Riwayat Transaksi`, `Keuangan Zona`, `Laporan Zona`, `Audit Log`.

- [x] Verify every mapped path exists in `src/routes/AppRoutes.jsx` and that Finance paths match existing role routes.
- [x] Confirm `Landing Page` is Admin-only and `Rekap Absensi` appears only for Admin/Leader.
- [x] Confirm Jamaah cannot see Admin/Leader management items or other users' attendance.

### 1.4 Confirm proposed role-based Bottom Navigation composition

Each role has a non-empty Bottom Navigation; secondary items live in the Hamburger Drawer. Scan QR stays a separate FAB, not a Bottom Nav item.

| Role       | Bottom Navigation (primary)                                             | Hamburger Drawer (secondary / full access)           |
| ---------- | ----------------------------------------------------------------------- | ---------------------------------------------------- |
| **Admin**  | `Beranda`, `Jamaah`, `Event`, `Rekap Absensi`, `Keuangan`               | `Profil`, `Landing Page`, Finance submenus, `Keluar` |
| **Leader** | `Beranda`, `Jamaah`, `Event`, `Rekap Absensi`, `Keuangan`               | `Profil`, Finance submenus, `Keluar`                 |
| **Jamaah** | `Beranda`, `Event`, `Absensi Saya`, `Keuangan` + floating `Scan QR` FAB | `Profil`, Finance submenus, `Keluar`                 |

Notes:

- `Keuangan` in Bottom Nav navigates to the role's finance root; submenus remain accessible in the drawer.
- Drawer ordering follows the standard global ordering with unauthorized items filtered out.
- `Keuangan` remains an expandable group in both Sidebar and Drawer.

- [x] Review and approve the bottom-nav composition above with the client before Phase 3.
- [x] Confirm the floating Scan QR FAB remains separate and Jamaah-only.

#### Phase 1.3–1.4 Verification Notes

**1.3 Route mapping (verified against `src/routes/AppRoutes.jsx`)**

- All mapped paths exist with the expected guards: `/admin/*` under `ProtectedRoute(['admin'])`, `/leader/*` under `ProtectedRoute(['leader'])`, `/user/*` under `ProtectedRoute(['user'])` + `RequiredCompletedIdentity`, `/attendance/*` under `ProtectedRoute(['admin','leader'])`.
- Finance paths match: Admin `/admin/finance` + `zones, jamaah, zone-summary, history, payment-items, holy-land, audit-log`; Leader `/leader/finance` + `zones, jamaah, zone-summary, history, audit-log`; Jamaah `/user/finance`, `/user/finance/obligations`, `/user/finance/history`.
- `Landing Page` (`/admin/landing-page/edit`) is Admin-only; `Rekap Absensi` (`/attendance/recaps`) is Admin/Leader-only; `Absensi Saya` (`/user/attendance`) is Jamaah-only. Jamaah's `Jamaah` item stays hidden (empty path, not returned for the role).
- Note: the `/attendance/*` guard is route-level; `JamaahAttendanceHistoryPage` (`/attendance/members/:userId`) is reachable only by Admin/Leader, so Jamaah cannot see other users' attendance.

**1.4 Bottom-nav composition (approved 2026-12-16 via this request)**

- Approved: Admin `Beranda, Jamaah, Event, Rekap Absensi, Keuangan`; Leader `Beranda, Jamaah, Event, Rekap Absensi, Keuangan`; Jamaah `Beranda, Event, Absensi Saya, Keuangan` + separate floating `Scan QR`.
- Decision: `Scan QR` stays an isolated Jamaah-only FAB, never in Bottom Nav, drawer, or sidebar. Current code still renders it inside the Bottom Nav as `PrimaryNavItem`; extraction is planned in 3.3.
- Caveat: client sign-off is recorded from this request; the agent cannot independently verify it.

### 1.5 Confirm shared component architecture and file boundaries

- [x] Confirm `getNavItems(role)` remains the central configuration; add only presentation metadata (e.g., bottom-nav surface flag) if needed.
- [x] Confirm shared helpers/subcomponents for route active-state checks and nested menu rendering to avoid desktop/mobile duplication.
- [x] Confirm mobile drawer state ownership between `Header` (hamburger trigger) and layouts/navigation shells.
- [x] Files reviewed: `src/components/ui/global/Navigation.jsx`, `src/components/ui/global/Header.jsx`, `src/layouts/*.jsx` (read-only).

#### Phase 1.5 Architecture Notes

- **Single config:** `getNavItems(role)` in `navbar.js` already feeds both the desktop sidebar and mobile bottom nav. Keep it as the only menu source; Phase 3.1 may add presentation-only metadata (e.g., a bottom-nav surface flag) without duplicating menus.
- **Active-state duplication:** `isExact` (hardcoded home paths) is repeated in `SidebarNavItem` and `StandardNavItem`, and `isChildRouteActive` lives inside `SidebarNavGroup`. Extract these pure helpers into `src/utils/helpers/navigation.js` (2.2) and reuse them for the drawer (3.4).
- **Nested rendering:** only `SidebarNavGroup` renders submenus; the mobile bottom nav ignores `subItems` (parent links to the finance root). The drawer needs its own nested renderer built on the shared helpers, not a copy of the sidebar markup.
- **Drawer state ownership:** no drawer exists today. `Header.jsx` renders the avatar and a mobile-only `Keluar` button (no hamburger), and each layout renders `Header` + `Navigation` independently. Decision: a shared shell (`NavigationShell`/`NavigationProvider`, 3.6) owns the drawer open state; `Header` only triggers open/close, and the drawer is rendered once at layout level.
- **Layout inconsistency:** `AdminLayout`/`LeaderLayout`/`UserLayout` add `pb-20` for the fixed bottom nav; `AttendanceLayout` does not (Phase 4.1). Header mobile logout should be reconciled with the drawer footer logout (3.5).

---

## Phase 2 — Desktop Sidebar Improvements

### 2.1 Centralize global menu ordering and new entries in `navbar.js`

- [x] Reorder menu config to the standard order: `Beranda`, `Jamaah`, `Event`, `Rekap Absensi`/`Absensi Saya`, `Keuangan`, `Landing Page` (Admin), `Profil`.
- [x] Add `Rekap Absensi` (`/attendance/recaps`) for Admin/Leader; add `Absensi Saya` (`/user/attendance`) for Jamaah.
- [x] Add Admin-only `Landing Page` (`/admin/landing-page/edit`); keep it hidden for Leader/Jamaah.
- [x] Preserve existing finance submenu structures, labels, paths, and role filtering; add icons from `decorations.js` if needed.
- [x] Files: `src/utils/helpers/navbar.js`, `src/utils/helpers/decorations.js` (only if new icons are required).

### 2.2 Extract pure route active-state helpers

- [x] Create pure helpers for: exact route matching (home routes), child-route active matching, and active parent group detection from `useLocation().pathname`.
- [x] Support dynamic nested routes (e.g., `/attendance/recaps/:eventId`, `/admin/users/detail/:userId`, `/admin/landing-page/edit/:sectionKey`).
- [x] Files: `src/utils/helpers/navigation.js` (new), `src/components/ui/global/Navigation.jsx` (use helper).

### 2.3 Restructure desktop Sidebar into 3 fixed-height zones

- [x] Make the `<aside>` a full-viewport-height flex column (`h-screen`, `flex flex-col`, hidden below `md`) that does not grow beyond the viewport.
- [x] Keep the brand/logo block fixed as the sidebar header.
- [x] Wrap the menu list in a `min-h-0 flex-1 overflow-y-auto` region; use semantic `<nav>` with accessible label.
- [x] Render the logout block as a non-shrinking footer outside the scroll container.
- [x] Files: `src/components/ui/global/Navigation.jsx`.

### 2.4 Finalize fixed Logout footer styling and behavior

- [x] Anchor `Keluar` in the fixed sidebar footer with a top divider and `shrink-0`; keep existing `logout()` + `navigate('/login', { replace: true })` behavior.
- [x] Ensure footer never overlaps menu content and remains visible with long finance submenu lists expanded.
- [x] Maintain existing visual identity (sea-green tokens, red logout accent).
- [x] Files: `src/components/ui/global/Navigation.jsx`.

### 2.5 Refine expandable submenu groups and active states

- [x] Auto-expand parent group when a child route is active; keep manual toggle scoped to route changes.
- [x] Show active parent styling and active child indicator (not color alone — include border/indicator + `aria-current`).
- [x] Ensure expanded/collapsed chevron and `aria-expanded` / `aria-controls` stay correct.
- [x] Support keyboard focus styles and semantic list markup.
- [x] Files: `src/components/ui/global/Navigation.jsx`, `src/utils/helpers/navigation.js`.

### 2.6 Add desktop hover/focus/accessibility states

- [x] Add visible `focus-visible` rings for sidebar links, group buttons, and logout.
- [x] Add accessible labels where icon-only controls exist; ensure meaty touch/click targets remain.
- [x] Verify active icons use `IconFill` and idle icons use `IconOutline` consistently.
- [x] Files: `src/components/ui/global/Navigation.jsx`.

---

## Phase 3 — Mobile Navigation

### 3.1 Add role-specific bottom-nav composition metadata

- [x] Extend `getNavItems(role)` (or add a filtered selector helper) to mark which items render in Bottom Navigation per the approved Phase 1 composition.
- [x] Keep one centralized config; do not duplicate menus in mobile components.
- [x] Ensure Bottom Navigation is never empty for any role.
- [x] Files: `src/utils/helpers/navbar.js`, `src/utils/helpers/navigation.js`.

### 3.2 Update Bottom Navigation rendering and safe-area handling

- [x] Render only bottom-nav-marked items in the mobile bottom bar; exclude `Keuangan` submenus as separate items (link to finance root).
- [x] Keep concise labels, recognizable icons, active indicators, and `aria-current`/focus styles.
- [x] Account for mobile safe-area insets (`pb-safe`) and ensure fixed bar does not obscure page content.
- [x] Add bottom padding on shared layouts/main content if needed (coordinate with 4.1).
- [x] Files: `src/components/ui/global/Navigation.jsx`.

### 3.3 Preserve floating Scan QR as a standalone FAB

- [x] Move the mobile Scan QR rendering into a dedicated floating action component (e.g., `ScanQrFab.jsx`) or an isolated floating block that is not a child item of the Bottom Navigation list.
- [x] Keep it visible only where currently available (Jamaah), with existing route `/user/scan`, active styling, behavior, and accessible label.
- [x] Position above the Bottom Navigation accounting for safe-area; do not obscure essential controls.
- [x] Keep it out of the Sidebar and Hamburger Drawer.
- [x] Files: `src/components/ui/global/ScanQrFab.jsx` (new), `src/components/ui/global/Navigation.jsx`.

### 3.4 Create shared mobile navigation drawer component

- [x] Build `MobileNavDrawer` using the same `getNavItems(role)` config and standard ordering.
- [x] Render standalone items and expandable nested groups (Finance submenus) with active route highlighting and auto-expand for active child.
- [x] Make the menu list independently scrollable (`min-h-0 flex-1 overflow-y-auto`) with a fixed footer containing separated `Keluar` action (same logout behavior).
- [x] Support close button, backdrop click, Escape key, focus handling/focus return, background scroll lock/inert behavior, and `aria-modal` semantics; close on route selection.
- [x] Prevent horizontal overflow and ensure usable at short viewport heights.
- [x] Files: `src/components/ui/global/MobileNavDrawer.jsx` (new), `src/utils/helpers/navigation.js`, `src/utils/helpers/navbar.js` (if metadata needed).

### 3.5 Add Hamburger button to mobile Header

- [x] Add a recognizable icon-only hamburger button with Indonesian accessible label (e.g., `Buka menu navigasi`) visible on `<md` screens.
- [x] Wire button to open the mobile drawer via shared navigation state; preserve existing Header profile/logout layout (review existing mobile logout button placement vs PRD mobile logout in drawer).
- [x] Add focus-visible styling and `aria-controls` / `aria-expanded` attributes.
- [x] Files: `src/components/ui/global/Header.jsx`.

### 3.6 Coordinate drawer state across authenticated layouts

- [x] Introduce lightweight shared navigation shell/state (e.g., `AppShell`/`NavigationProvider`) that owns drawer open state and renders `Navigation`, `Header`, and `MobileNavDrawer` consistently.
- [x] Keep existing layout wrapper responsibilities (main content padding, background) intact.
- [x] Update layouts to use the shared shell/state so the drawer closes on route change and navigation remains global.
- [x] Files: `src/components/ui/global/NavigationShell.jsx` (new), `src/layouts/AdminLayout.jsx`, `src/layouts/LeaderLayout.jsx`, `src/layouts/UserLayout.jsx`, `src/layouts/AttendanceLayout.jsx`.

### 3.7 Mobile active states, nested drawer interaction, and styling parity

- [x] Verify active standalone, active submenu, active parent, and expanded states in Bottom Nav and Drawer are derived from the current route.
- [x] Ensure expanded/collapsed indicators are not color-only; add `aria-expanded`, `aria-controls`, `aria-current`, and visible focus rings.
- [x] Ensure selecting a route closes the drawer; verify nested links are individually clickable with adequate tap targets.
- [x] Files: `src/components/ui/global/MobileNavDrawer.jsx`, `src/components/ui/global/Navigation.jsx`.

---

## Phase 4 — Global Layout Integration

### 4.1 Normalize authenticated layout shells

- [x] Ensure Admin, Leader, User, and Attendance layouts consistently render the global navigation shell (Sidebar, Header, Bottom Nav, Drawer) while retaining role-specific wrappers.
- [x] Fix insufficient bottom padding in `AttendanceLayout` so fixed Bottom Navigation does not hide content.
- [x] Preserve public/guest/unauthenticated page behavior (no authenticated navigation on landing/login/register).
- [x] Files: `src/layouts/AttendanceLayout.jsx`, `src/layouts/AdminLayout.jsx`, `src/layouts/LeaderLayout.jsx`, `src/layouts/UserLayout.jsx` (plus `NavigationShell.jsx` if introduced).

### 4.2 Review standalone authenticated pages and layout boundaries

- [x] Individually review `/user/materi/:id` (fullscreen PDF), `/user/form` (incomplete onboarding), and `/hajj/*` routes.
- [x] Integrate global navigation only where the PRD requires and where it does not break fullscreen/onboarding flows; document decisions in this file.
- [x] Verify submenu and detail routes keep the shell via existing layouts (Landing Page edit, attendance detail/history, user/event detail/edit).
- [x] Files: `src/routes/AppRoutes.jsx`, `src/layouts/AttendanceLayout.jsx` or relevant wrapper if a change is approved.

#### Phase 4.2 Standalone Page Decisions

- `/user/materi/:id` (`UserMaterialPage`, guarded by `MaterialGuardRoute`): keep standalone. It is a fullscreen PDF reader with its own back-to-dashboard action and watermark; the global shell would shrink the reading area. No change.
- `/user/form` (`IdentityPage`, guarded by `RequiredInCompletedIdentity`): keep standalone. It is a forced onboarding step for incomplete profiles; adding navigation would let users leave the onboarding flow. No change.
- `/hajj/*` (`HajjDuasPage`, `HajjDuaListPage`, `HajjDuaDetailPage`): keep standalone. All three are self-contained fullscreen content flows with their own sticky headers, back buttons, and a quick-navigation panel, styled on a distinct emerald theme. Global navigation is not required by PRD §10 and would conflict with their layout and nested drawers. No change.
- Nested routes confirmed to keep the shell through their layouts: `/admin/landing-page/edit/:sectionKey`, `/attendance/recaps` and `/attendance/recaps/:eventId`, `/attendance/members/:userId`, `/admin/users/*`, `/admin/events/*`, `/leader/*`, and `/user/*` (including `/user/finance/*`).

### 4.3 Verify Landing Page CMS horizontal navigation stays untouched

- [x] Confirm Admin `Landing Page` menu entry routes to `/admin/landing-page/edit` and opens the existing CMS without altering its horizontal section navigation, labels, fields, or editing workflows.
- [x] Make no changes to Landing Page CMS internal components unless a navigation regression requires a minimal fix.
- [x] Files reviewed (no planned edits): `src/pages/admin` Landing Page CMS files, `src/components/admin/...` landing sections.

#### Phase 4.3 Verification Notes

- `/admin/landing-page/edit` redirects to `hero`; `EditLandingPage` renders `LandingPageNav` (horizontal, sticky, scrollable `NavLink` list driven by `SECTIONS_LANDING_PAGE`) above the per-`sectionKey` section editors (`hero`, `about`, `statistics`, `testimonials`, `documentation`, `faq`, `footer`).
- Navbar `Landing Page` entry (`/admin/landing-page/edit`) was added by Phase 2; no Landing Page CMS component, label, field, or editing workflow was modified in this project.

### 4.4 Remove duplicated Feature Hub shortcuts

- [x] Remove `Landing Page` and `Rekap Absen` from Admin Feature Hub items; remove `Rekap Absen` from Leader Feature Hub items; remove `Absensi Saya` from Jamaah Feature Hub items.
- [x] Retain supporting modules: `Al-Qur'an`, `Hadits`, `Doa & Dzikir`, `Doa Haji & Umrah`.
- [x] Preserve Feature Hub layout, icon/grid rendering, and navigation behavior; clean unused imports.
- [x] Files: `src/utils/helpers/featureMenu.js`.

### 4.5 Verify global navigation availability and Feature Hub rendering

- [x] Confirm `FeatureHubMenu.jsx` still renders correctly for each role after shortcut removal and that all authenticated pages show their navigation surfaces.
- [x] Confirm Scan QR remains a FAB on authenticated mobile pages and is not duplicated in drawer/sidebar.
- [x] Files verified: `src/components/ui/global/FeatureHubMenu.jsx`, `src/pages/user/UserHomePages.jsx`, `src/pages/leader/LeaderHome.jsx`, `src/fragments/admin/HomeFragment.jsx`.

---

## Phase 5 — Testing & Refinement

### 5.1 Static checks and formatting

- [x] Run `npx prettier --write` on all modified files.
- [x] Run `npm run build` and confirm no new build errors or warnings beyond the known baseline.
- [x] Run `npm run lint` and confirm no new ESLint errors beyond the known baseline.
- [x] Files: all modified files.

### 5.2 Desktop sidebar regression (all roles)

- [x] Admin sees standard order plus `Rekap Absensi` and `Landing Page`; cannot see unauthorized items.
- [x] Leader sees standard order plus `Rekap Absensi`; no `Landing Page`.
- [x] Jamaah sees standard order with `Absensi Saya`; no Admin/Leader management items.
- [x] Long finance submenus expand while navigation area scrolls independently and `Keluar` footer stays fixed/visible.
- [x] Active standalone, submenu, and parent states update on navigation and refreshes.
- [x] Files verified: `Navbar` config + `Navigation.jsx` + all layouts.

### 5.3 Mobile navigation regression (all roles)

- [x] Bottom Navigation is non-empty for every role and uses the approved composition; `Keuangan` routes to the role finance root.
- [x] Hamburger button opens drawer; close button, backdrop, Escape, and route selection close it.
- [x] Drawer lists authorized secondary/all items in standard order, supports expandable Finance submenus, scrolls independently, and keeps logout reachable in its fixed footer.
- [x] Logout action in drawer matches desktop logout behavior.
- [x] Bottom Navigation accounts for safe-area insets and does not overlap content.
- [x] Floating Scan QR remains a FAB with existing Jamaah-only behavior and is not a Bottom Nav/drawer/sidebar item.
- [x] Files verified: mobile components and layouts.

### 5.4 Responsive and accessibility verification

- [x] Test desktop/tablet/mobile breakpoints and transitions between sidebar and mobile surfaces; check for horizontal overflow.
- [x] Verify semantic navigation landmarks, icon-button labels, focus-visible indicators, keyboard operation, and active/expanded states not conveyed by color alone.
- [x] Verify focus behavior and background interaction lock when drawer is open.
- [x] Files: shared navigation components.

### 5.5 Feature preservation regression

- [x] Landing Page CMS horizontal navigation, section switching, and editing workflows unchanged.
- [x] Finance functionality and all role-specific submenu routes unchanged.
- [x] Attendance recap (Admin/Leader) and personal attendance (Jamaah) routes/restrictions unchanged.
- [x] Feature Hub supporting modules work and duplicated shortcuts are gone.
- [x] Direct URL access and browser refresh work on nested routes (finance, attendance, Landing Page, user/event detail).
- [x] Public pages (landing, login, register) do not show authenticated navigation.
- [x] Files verified: all touched routes/features.

### 5.6 Final review report

- [x] Summarize changes, test results, and any deviations/decisions (e.g., standalone page review outcomes) in this file or final response.
- [x] Mark all completed checkboxes in `docs/layouts/tasks.md`.
- [x] Confirm no backend/API files were modified.
- [x] Files: `docs/layouts/tasks.md`.

---

## Phase 5 Final Review Report

**Scope delivered:** one role-aware menu config (`navbar.js`) feeding the desktop sidebar, mobile bottom bar, and mobile drawer; shared route/active-state helpers (`navigation.js`); a 3-zone desktop sidebar with fixed logout footer; a role-specific non-empty bottom bar; a new `MobileNavDrawer` with nested Finance groups; a new `NavigationShell` adopted by all four authenticated layouts; a Jamaah-only floating `ScanQrFab`; and a Feature Hub reduced to supporting modules.

**Static audit results:**

- No `console.log` / `console.debug` in touched navigation or layout files (the only `console.warn` is the pre-existing one in `src/routes/MaterialGuardRoute.jsx`, which was not modified).
- No dead imports found. `getFeatureItems` no longer takes a role, so role-specific shortcut branches are gone.
- ARIA coverage: sidebar/drawer/bottom nav landmarks are labelled; group toggles expose `aria-expanded`/`aria-controls`; active links expose `aria-current="page"`; the hamburger exposes `aria-label`, `aria-expanded`, and `aria-controls`; the drawer uses `role="dialog"` + `aria-modal` + `aria-labelledby`; icon-only controls have Indonesian labels.
- Spacing: all four layouts use `pb-20`; bottom bar, FAB and drawer footer use `pb-safe`.

**Fixes applied during Phase 5 (minimal, targeted):**

- Bottom Navigation overflow at narrow widths: `StandardNavItem` changed from `min-w-14 px-2` to `min-w-0 flex-1 px-1`, so five items can shrink inside a 320px viewport.
- `pb-safe` was an undefined utility (no-op). Added `@utility pb-safe { padding-bottom: env(safe-area-inset-bottom); }` to `src/index.css`.

**PRD §16 verification:** standard ordering with role filtering (1, 8, 9); persistent sidebar with fixed logout (2, 10); role-specific non-empty bottom nav (3, 4); Scan QR kept as a Jamaah-only FAB outside sidebar/drawer/bottom nav (5, 15); nested drawer groups with logout (6, 7, 11); Admin-only Landing Page and untouched CMS horizontal nav (12, 13); Rekap Absensi for Admin/Leader and Absensi Saya for Jamaah (14); Finance submenus preserved (16); Feature Hub supporting modules only (17, 18); no route guards or permissions changed (19).

**Known limitations / deviations:**

- `NavigationShell` keeps the drawer state route-scoped; the drawer closes on pathname change without an effect.
- Background inertness is handled by a focus trap plus body scroll lock (no `inert` attribute on the app root).
- `/user/materi/:id`, `/user/form`, and `/hajj/*` intentionally remain outside the navigation shell (decisions recorded under 4.2).
- `env(safe-area-inset-bottom)` is 0 on devices without a safe area, so `pb-safe` is a no-op there.
- Build, lint, and Prettier were executed by the user locally, not by the agent; the pre-existing baseline (6 `react-hooks/set-state-in-effect` errors, `bedgeVariants` export warning, >500 kB chunk) is unchanged and unrelated to this work.

**Backend:** no backend, PHP, SQL, or API files were modified, and no route paths or guards were changed.

**Post-review product decisions (supersede the bottom-navigation items above):**

- The mobile Bottom Navigation was removed completely with client approval. Mobile navigation now relies on the hamburger `MobileNavDrawer` (nested Finance groups, footer `Keluar`) plus the Jamaah-only floating `ScanQrFab`; Scan QR stays out of both the sidebar and the drawer.
- `getBottomNavItems`, the `isBottomNav` menu metadata, and the bottom-nav reservation padding were removed (`pb-20` → `pb-8` in all four layouts). `ScanQrFab` now sits at `bottom-5` above `env(safe-area-inset-bottom)`.
- Active-pill clipping in the sidebar and drawer was fixed by removing the active item `scale-[1.02]`, adding `w-full min-w-0` and `truncate` to items, and keeping gradient fills only on top-level/parent items while submenu items use a sharp, radius-free left border with a flat tint.
