# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# SIMAK — Navigation Architecture & Responsive Navigation Update

**Document Version:** 1.1  
**Status:** Draft for Review  
**Product:** SIMAK — Silaturahmi Haji Mandiri Karawang  
**Platform:** Web Application  
**Frontend:** React JS + Vite  
**Styling:** Tailwind CSS v4  
**Primary User Roles:** Admin, Leader, Jamaah

---

# 1. PRODUCT OVERVIEW

## 1.1 Background

SIMAK currently provides different navigation experiences for desktop and mobile.

On desktop, users access application features through a persistent sidebar. On mobile, the sidebar is replaced by a Bottom Navigation containing a limited number of primary menu items.

The current architecture creates several usability problems:

1. Some important features can only be accessed through the homepage Feature Hub.
2. Nested navigation is available on desktop but not properly accessible on mobile.
3. Users must return to the homepage to access certain features.
4. Finance submenu pages are difficult to access directly from mobile.
5. The desktop logout button can be pushed outside the visible sidebar when expandable menu groups contain many submenu items.
6. Some authenticated pages do not consistently display the global navigation shell.

These limitations create unnecessary navigation steps and inconsistent experiences across devices.

## 1.2 Product Vision

Create a consistent, accessible, and responsive navigation architecture that allows Admins, Leaders, and Jamaah to access their authorized application features from any relevant authenticated page.

Desktop and mobile must share the same information architecture while adapting their navigation presentation to the available screen size.

## 1.3 Objectives

1. Make important application features accessible through global navigation.
2. Establish a consistent menu hierarchy across desktop and mobile.
3. Introduce a mobile Hamburger Menu for secondary navigation.
4. Optimize Bottom Navigation based on each role's primary usage needs.
5. Make all authorized submenu routes accessible on mobile.
6. Keep desktop logout permanently accessible.
7. Improve navigation behavior when menu groups are expanded.
8. Preserve existing feature functionality, routes, permissions, and page structures unless explicitly stated otherwise.

---

# 2. SCOPE

## 2.1 In Scope

- Desktop sidebar navigation improvements.
- Mobile Bottom Navigation improvements.
- Mobile Hamburger Menu and navigation drawer.
- Nested menu and submenu behavior on mobile.
- Role-based navigation configuration.
- Global access for important standalone features.
- Fixed sidebar footer and independently scrollable menu area.
- Active route and submenu indicators.
- Feature Hub shortcut adjustments.
- Consistent navigation across authenticated pages.
- Responsive behavior and accessibility.
- Navigation regression testing across all three roles.

## 2.2 Out of Scope

1. Redesigning the Landing Page CMS.
2. Replacing or modifying the existing horizontal navigation inside Landing Page CMS.
3. Changing Landing Page content fields, editing workflows, or section-management functionality.
4. Redesigning Finance features or changing their business logic.
5. Changing Attendance functionality, statistics, or data permissions.
6. Redesigning the Feature Hub layout.
7. Changing authentication or the existing role and permission system.
8. Changing the application's visual identity or overall design system.
9. Moving the floating Scan QR action into the Sidebar or Hamburger Menu.

**Important:** This project focuses on global navigation architecture. It is not a redesign of individual feature pages.

---

# 3. USER ROLES & NAVIGATION PERMISSIONS

SIMAK has three primary user roles:

- Admin
- Leader
- Jamaah

Each role must only see menu items and submenu items authorized for that role.

Frontend menu visibility must not replace existing route guards or backend authorization.

## 3.1 Admin

Admin navigation includes the existing authorized features and the following global menu entries:

- Beranda
- Jamaah
- Event
- Rekap Absensi
- Keuangan
- Landing Page
- Profile
- Keluar

## 3.2 Leader

Leader navigation includes the existing authorized features and the following global menu entries where applicable:

- Beranda
- Jamaah
- Event
- Rekap Absensi
- Keuangan
- Profile
- Keluar

Landing Page management must remain Admin-only.

## 3.3 Jamaah

Jamaah navigation includes the existing authorized features and the following global menu entries where applicable:

- Beranda
- Jamaah, only if authorized by the existing role configuration.
- Event
- Keuangan
- Absensi Saya, subject to its existing authorization and placement in the role's navigation configuration.
- Profile
- Keluar

Admin-only and Leader-only management features must not become accessible to Jamaah.

The final role-specific menu mapping must be verified against the existing navigation configuration and route permissions before implementation.

---

# 4. GLOBAL INFORMATION ARCHITECTURE

## 4.1 Standard Menu Ordering

The following sequence is the authoritative global menu ordering:

1. Beranda
2. Jamaah
3. Event
4. Rekap Absensi
5. Keuangan
6. Landing Page
7. Profile
8. Keluar

This ordering must be used as the baseline for the desktop Sidebar and mobile Hamburger Menu.

Role-specific navigation must filter out unauthorized items while preserving the relative order of the remaining items.

The menu must not be independently reordered for different navigation surfaces.

## 4.2 Menu Hierarchy

The global navigation supports:

- Standalone menu items.
- Parent menu items with nested submenu items.
- System actions such as logout.

Keuangan remains a parent menu containing the existing role-specific Finance submenu structure.

The existing Finance submenu labels, routes, ordering, and authorization must be preserved.

## 4.3 Menu Ordering and Presentation

Requirements:

1. Preserve the standard global ordering defined in §4.1.
2. Display standalone features at their specified positions.
3. Keep submenu items nested under their parent menu.
4. Keep Keluar visually separated from ordinary navigation items.
5. Maintain consistent ordering between desktop and mobile.
6. Filter unauthorized items without exposing restricted routes.

---

# 5. DESKTOP SIDEBAR NAVIGATION

## 5.1 Persistent Sidebar

The desktop Sidebar must remain visible while users navigate between authenticated pages.

Requirements:

- Display role-specific SIMAK navigation.
- Display all authorized global menu items.
- Support expandable and collapsible submenu groups.
- Clearly indicate the active route.
- Clearly indicate the active parent menu when a submenu route is active.
- Preserve the existing SIMAK visual identity.
- Use the standard menu ordering defined in §4.1.

## 5.2 Independent Scrolling

The Sidebar must use three structural areas:

1. Sidebar Header
2. Scrollable Navigation Area
3. Fixed Sidebar Footer

The navigation list must scroll independently from the header and footer.

When a menu group expands:

- The navigation area becomes scrollable when necessary.
- The Sidebar must not grow beyond the viewport height.
- The footer must remain visible.
- The logout action must never be pushed outside the visible Sidebar.

## 5.3 Fixed Logout Footer

The logout button must remain anchored at the bottom of the Sidebar.

Requirements:

- Remain visible regardless of the number of expanded submenu items.
- Never move with the scrollable navigation content.
- Remain accessible while users scroll the navigation list.
- Preserve the existing logout behavior.
- Never overlap navigation content.

Recommended layout: full-height flex-column Sidebar, independently scrollable navigation region, and non-scrolling footer.

## 5.4 Submenu Behavior

- Parent menu items expand and collapse their submenu.
- The active submenu must be visually distinguishable.
- The parent menu automatically expands when its child route is active.
- Menu expansion must not hide important navigation controls.
- Existing route behavior must remain unchanged.

---

# 6. MOBILE NAVIGATION ARCHITECTURE

Mobile navigation consists of three separate elements:

1. Bottom Navigation for primary features.
2. Hamburger Menu for secondary global navigation.
3. Floating Scan QR action, where currently available.

These elements have different purposes and must not be merged into one navigation component.

## 6.1 Bottom Navigation

The Bottom Navigation provides quick access to the most important and frequently used features for each role.

Its composition is flexible and does not have to preserve the current five-item configuration.

Requirements:

- Review the existing menu items and determine their priority for each role.
- Select appropriate primary features for the Bottom Navigation.
- Move less frequently used features into the Hamburger Menu when appropriate.
- Keep the Bottom Navigation populated with usable navigation items.
- Do not render an empty Bottom Navigation.
- Maintain active route indicators.
- Use concise labels and recognizable icons.
- Account for mobile safe-area insets.
- Prevent page content from being obscured by the fixed Bottom Navigation.

The final Bottom Navigation composition must be role-specific where necessary.

### Non-Negotiable Scan QR Rule

The existing floating Scan QR action must remain a Floating Action Button (FAB).

It must not be:

- Converted into an ordinary Bottom Navigation item.
- Moved into the Hamburger Menu.
- Moved into the desktop Sidebar.
- Removed or functionally changed as part of this navigation update.

Its current behavior and role-specific availability must be preserved.

## 6.2 Hamburger Menu

A Hamburger Menu must be introduced as the secondary mobile navigation surface.

It provides access to authorized global menu items that are not displayed in the Bottom Navigation.

Requirements:

- Display a recognizable hamburger button in the mobile header.
- Open a navigation drawer or panel when activated.
- Display all authorized secondary global menu items.
- Support standalone menu items and nested submenu groups.
- Follow the standard global menu ordering.
- Include a logout action.
- Provide a clear close action.
- Remain accessible from authenticated pages.

## 6.3 Nested Navigation

The Hamburger Menu must support expandable submenu groups.

Requirements:

- Parent items with children display an expansion indicator.
- Users can expand and collapse groups.
- Submenu items are individually clickable.
- Active submenu routes are visually highlighted.
- Active parent groups automatically expand when appropriate.
- Long menu lists are vertically scrollable.
- Logout remains accessible independently from the scrolling menu list.

## 6.4 Drawer Interaction

The mobile drawer must support:

- Opening through the hamburger button.
- Closing through a dedicated close button.
- Closing through backdrop interaction.
- Closing through the Escape key when applicable.
- Closing after successful route selection.
- Preventing unintended background interaction while open.
- Predictable keyboard and focus behavior.

The drawer must not create horizontal overflow or obscure essential page controls.

## 6.5 Mobile Logout

The logout action must be included inside the Hamburger Menu.

Requirements:

- Preserve the existing logout logic.
- Use the same behavior as desktop logout.
- Keep the action visually separated from ordinary navigation links.
- Keep it reachable even when the menu list is long.

The logout action must not be placed among ordinary submenu items.

---

# 7. FEATURE HUB

## 7.1 Purpose

The homepage Feature Hub must be reserved for supporting modules and additional feature shortcuts.

Examples include:

- Doa & Dzikir
- Al-Qur'an
- Hadits
- Haji & Umrah
- Other supporting modules.

Feature Hub must not function as the only access point for important global application features.

## 7.2 Removing Duplicated Shortcuts

Features promoted to global navigation must no longer need duplicate shortcuts inside the Feature Hub.

Examples include:

- Landing Page
- Rekap Absensi
- Absensi Saya
- Other standalone features moved into global navigation.

Requirements:

- Remove duplicate Feature Hub shortcuts for features that are now available through global navigation.
- Retain shortcuts for supporting modules.
- Preserve the existing Feature Hub layout and behavior.
- Do not redesign the Feature Hub itself.

---

# 8. LANDING PAGE MENU INTEGRATION

## 8.1 Parent Menu Placement

Landing Page must be accessible through the Admin global navigation.

It must appear in:

- Desktop Sidebar.
- Mobile Hamburger Menu.

It must follow the standard global ordering.

It must remain Admin-only.

## 8.2 Existing Internal Navigation Must Remain Unchanged

The Landing Page CMS currently uses horizontal navigation to switch between its content-management sections.

This structure has been reviewed with the client and is explicitly approved.

Requirements:

- Preserve the existing horizontal navigation.
- Preserve all current section labels.
- Preserve existing section switching behavior.
- Preserve editing and updating workflows.
- Preserve existing content fields and management capabilities.
- Do not replace the horizontal navigation with vertical submenus.
- Do not redesign the Landing Page CMS.
- Do not modify its internal information architecture.

**Only the Landing Page parent menu entry is being integrated into global navigation.**

---

# 9. ATTENDANCE FEATURE INTEGRATION

## 9.1 Admin and Leader

Rekap Absensi must be accessible through the global navigation for Admin and Leader.

Requirements:

- Display the standalone menu item according to the standard ordering.
- Preserve existing attendance routes and functionality.
- Preserve existing region and role restrictions.
- Remove the need to return to the homepage Feature Hub to access the feature.

## 9.2 Jamaah

Absensi Saya must be accessible through Jamaah's global navigation.

Requirements:

- Display it as a standalone menu item.
- Preserve the existing personal attendance route and functionality.
- Do not expose other users' attendance records.

## 9.3 Previous Attendance Navigation Restriction

This PRD explicitly supersedes the previous navigation restriction that prohibited Attendance from appearing in global navigation.

Updated decisions:

- Rekap Absensi is allowed in Admin and Leader navigation.
- Absensi Saya is allowed in Jamaah navigation.
- Mobile placement follows the Bottom Navigation and Hamburger Menu priority rules.

This change affects navigation access only. It does not expand Attendance permissions or business functionality.

---

# 10. GLOBAL NAVIGATION AVAILABILITY

The navigation architecture must be consistently available across authenticated application pages.

Requirements:

1. Admin, Leader, and Jamaah retain access to their authorized navigation surfaces.
2. Submenu routes must not remove the global navigation.
3. Authenticated pages currently using separate layouts must be reviewed.
4. Public and unauthenticated pages must not display authenticated navigation.
5. Existing access guards and route permissions remain enforced.
6. Existing application routes must be reused.
7. Standalone pages must be reviewed individually before changing their layout boundaries.

---

# 11. ACTIVE STATES & NAVIGATION FEEDBACK

Requirements:

- Highlight active standalone menu items.
- Highlight active submenu items.
- Indicate active parent menu groups.
- Distinguish expanded and collapsed states.
- Provide hover and focus states where appropriate.
- Keep icons and labels consistent.
- Derive active state from the current application route.

Active and expanded states must not depend solely on manually selected menu state.

---

# 12. RESPONSIVE & ACCESSIBILITY REQUIREMENTS

## 12.1 Desktop

- Persistent Sidebar.
- Independently scrollable navigation area.
- Fixed logout footer.
- Expandable submenu groups.

## 12.2 Mobile

- Fixed Bottom Navigation with non-empty contents.
- Hamburger Menu button.
- Scrollable navigation drawer.
- Expandable nested menus.
- Logout action in the drawer.
- Existing floating Scan QR action remains a FAB.

## 12.3 Accessibility

Requirements:

- Use semantic navigation elements.
- Provide accessible labels for icon-only controls.
- Support keyboard navigation.
- Provide visible focus indicators.
- Ensure adequate contrast.
- Use appropriate ARIA attributes.
- Support Escape-key dismissal for the mobile drawer.
- Ensure predictable focus handling.
- Do not communicate active or expanded states through color alone.

## 12.4 Mobile Safe Area

- Bottom Navigation must account for device safe-area insets.
- Main content must not be hidden behind fixed navigation.
- The drawer must remain usable on varying viewport heights.
- Long menu lists must remain scrollable.

---

# 13. TECHNICAL CONSTRAINTS & IMPLEMENTATION GUIDELINES

Current technology:

- React JS 19.
- Vite.
- Tailwind CSS v4.
- React Router.
- Shared role-aware navigation components.
- Existing authentication and role management.

Implementation guidelines:

1. Reuse the existing navigation architecture where practical.
2. Centralize role-specific menu configuration.
3. Avoid independent menu definitions for desktop and mobile.
4. Keep navigation presentation separate from route authorization.
5. Preserve existing routes and route guards.
6. Avoid unnecessary state-management dependencies.
7. Avoid modifying unrelated feature components.
8. Preserve existing application styling conventions.
9. Verify all existing navigation links.
10. Verify layout boundaries before integrating global navigation into standalone pages.

The existing navigation audit is the technical baseline for current components, routes, layouts, and known issues.

---

# 14. ACCEPTANCE CRITERIA

## 14.1 Desktop

1. Each role sees only authorized menu items.
2. The standard menu ordering is followed.
3. Admin can access Landing Page and Rekap Absensi through the Sidebar.
4. Leader can access Rekap Absensi through the Sidebar.
5. Jamaah can access Absensi Saya through the Sidebar.
6. Existing Finance submenu routes remain accessible.
7. Expanding long submenu groups does not push logout out of view.
8. Navigation scrolls independently.
9. Logout remains fixed and visible.
10. Active menu and submenu states work correctly.

## 14.2 Mobile

1. Bottom Navigation remains available and non-empty.
2. Its composition can differ according to role priorities.
3. Hamburger Menu is available on authenticated pages.
4. Users can open and close the drawer.
5. All authorized secondary menu items are accessible.
6. Nested Finance submenu routes are accessible.
7. Landing Page is accessible to Admin through the drawer.
8. Rekap Absensi is accessible to Admin and Leader.
9. Absensi Saya is accessible to Jamaah.
10. Logout is available inside the drawer.
11. Drawer menu content scrolls independently from its footer.
12. Selecting a menu item navigates correctly and closes the drawer.
13. The Bottom Navigation does not overlap important content.
14. The floating Scan QR action remains a FAB and retains its existing behavior.
15. The interface works across supported mobile screen sizes.

## 14.3 Feature Preservation

1. Landing Page CMS horizontal navigation remains unchanged.
2. Landing Page editing workflows continue to work.
3. Finance functionality remains unchanged.
4. Attendance functionality remains unchanged.
5. Feature Hub remains available for supporting modules.
6. Duplicated Feature Hub shortcuts for globally accessible features are removed.
7. Role and region restrictions remain enforced.
8. Existing authenticated routes continue to work.

## 14.4 Regression Testing

Verify:

- Admin navigation.
- Leader navigation.
- Jamaah navigation.
- Standard menu ordering.
- Finance parent and submenu routes.
- Landing Page CMS access and internal horizontal navigation.
- Attendance recap access.
- Personal attendance access.
- Homepage Feature Hub.
- Floating Scan QR behavior.
- Logout behavior.
- Direct URL access.
- Browser refresh on nested routes.
- Desktop and mobile responsive transitions.

---

# 15. IMPLEMENTATION PHASES

## Phase 1 — Navigation Architecture Review

- Review current navigation configuration.
- Confirm role-specific menu structures.
- Confirm route mappings.
- Review authenticated layouts.
- Identify current Bottom Navigation items.
- Propose role-specific Bottom Navigation compositions.
- Verify that Scan QR remains a separate floating action.
- Finalize the mapping of global menu items to navigation surfaces.

No source code changes should be made before the analysis is reviewed.

## Phase 2 — Desktop Sidebar Improvements

- Implement independent scrolling.
- Implement fixed sidebar footer.
- Apply the standard global menu ordering.
- Integrate Landing Page and Attendance entries by role.
- Verify active and expanded submenu behavior.

## Phase 3 — Mobile Navigation

- Introduce Hamburger Menu.
- Implement navigation drawer.
- Implement nested submenu support.
- Add logout action inside the drawer.
- Optimize Bottom Navigation composition.
- Preserve the floating Scan QR action.

## Phase 4 — Global Layout Integration

- Review authenticated layouts.
- Integrate global navigation where required.
- Verify route behavior.
- Remove duplicated Feature Hub shortcuts for globally accessible features.
- Preserve public and standalone page behavior.

## Phase 5 — Testing & Refinement

- Test all three user roles.
- Test every menu and submenu route.
- Test responsive behavior.
- Test independent scrolling and fixed footers.
- Test Scan QR behavior.
- Test accessibility.
- Test feature regression.

The AI Agent must report findings after each major phase before proceeding to the next phase.

---

# 16. FINAL PRODUCT DECISIONS

The following decisions are authoritative for this navigation update:

1. Desktop uses a persistent Sidebar containing all authorized global menu items.
2. Mobile uses Bottom Navigation for primary features and a Hamburger Menu for secondary features.
3. Bottom Navigation composition is flexible and may be optimized separately for each role.
4. Bottom Navigation must never be empty.
5. The existing floating Scan QR action must remain a FAB and must not move into the Sidebar or Hamburger Menu.
6. Hamburger Menu supports standalone items and nested submenu groups.
7. Hamburger Menu ordering follows the standard global menu ordering.
8. The global menu ordering is Beranda, Jamaah, Event, Rekap Absensi, Keuangan, Landing Page, Profile, and Keluar.
9. Unauthorized menu items are hidden according to role permissions without changing the relative order of remaining items.
10. Logout is fixed at the bottom of the desktop Sidebar.
11. The mobile Hamburger Menu includes logout.
12. Landing Page is accessible to Admin through global navigation.
13. Landing Page CMS horizontal navigation remains unchanged.
14. Rekap Absensi is accessible through Admin and Leader global navigation.
15. Absensi Saya is accessible through Jamaah global navigation.
16. Existing Finance submenu structures remain accessible on desktop and mobile.
17. Feature Hub is reserved for supporting modules and additional shortcuts.
18. Duplicate Feature Hub shortcuts for globally accessible features may be removed.
19. Existing role-based permissions and feature functionality must not be weakened or changed.
20. This PRD defines a navigation architecture update, not a redesign of the SIMAK application or its individual feature pages.

Any change outside the explicitly defined scope requires a separate product decision.