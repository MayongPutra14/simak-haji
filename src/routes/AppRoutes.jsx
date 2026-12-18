// GLOBAL
import {
  Routes,
  Route,
  Navigate,
  LoginPage,
  RegisterPage,
  ProtectedRoute,
  PublicRoute,
  LandingPage,
  NotFoundPage,
  UnderDevelopmentPage,
  RequiredCompletedIdentity,
  RequiredInCompletedIdentity,
  MaterialGuardRoute,
  QuranPage,
  SurahReadingPage,
  HadithPage,
  HadithListingPage,
  DoaPage,
  HajjDuasPage,
  HajjDuaListPage,
  HajjDuaDetailPage,
} from '../pages/global/index';
import useDocumentTitle from '../hooks/global/useDocumentTitle';
import useDocumentMeta from '../hooks/global/useDocumentMeta';

// ADMIN
import {
  AdminHome,
  AdminLayout,
  AdminProfilePage,
  // USER MANAGEMENT
  CreateUserPage,
  ListUsersPage,
  UserDetailPage,
  UserEditPage,
  // EVENT MANAGEMENT
  CreateEventPage,
  ListEventsPage,
  DetailEventPage,
  EditEventPage,
  // LANDING PAGE
  EditLandingPage,
} from '../pages/admin/index';

// USER
import {
  UserLayout,
  UserHomePage,
  UserProfilePage,
  UserSchedulePage,
  IdentityPage,
  ScanQrPage,
  UserMaterialPage,
  UserAttendancePage,
  FinanceDashboardPage,
  PaymentObligationsPage,
  PaymentHistoryPage,
} from '../pages/user/index';

// ATTENDANCE (ADMIN & LEADER)
import {
  AttendanceLayout,
  AttendanceRecapPage,
  EventAttendanceDetailPage,
  JamaahAttendanceHistoryPage,
} from '../pages/attendance/index';

// FINANCE (ADMIN & LEADER)
import {
  FinanceOverviewPage,
  FinanceOrganizationPage,
  FinanceJamaahPaymentPage,
  FinanceZoneSummaryPage,
  FinanceTransactionHistoryPage,
  FinanceAuditLogPage,
} from '../pages/finance-admin-leader/index';

// FINANCE (ADMIN ONLY)
import {
  FinancePaymentItemPage,
  FinanceHolyLandPaymentPage,
} from '../pages/finance-admin-only/index';

// LEADER
import {
  LeaderLayout,
  LeaderHome,
  LeaderProfilePage,
  // USER
  LeaderCreateUserPage,
  LeaderListUsersPage,
  LeaderUserDetailPage,
  LeaderUserEditPage,
  // EVENT
  LeaderCreateEventPage,
  LeaderListEventsPage,
  LeaderDetailEventPage,
  LeaderEditEventPage,
} from '../pages/leader/index';

export default function AppRoutes() {
  useDocumentTitle();
  useDocumentMeta();

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      {/* QURAN ROUTE */}
      <Route path="quran">
        <Route index element={<QuranPage />} />
        <Route path="read/:surahId" element={<SurahReadingPage />} />
      </Route>

      {/* HADITHS */}
      <Route path="hadiths">
        <Route index element={<HadithPage />} />
        <Route path="list/:slug" element={<HadithListingPage />} />
      </Route>

      {/* DOA & DZIKIR */}
      <Route path="duas">
        <Route index element={<DoaPage />} />
      </Route>

      {/* PROTECTED HAJJ ROUTES (ADMIN & USER) */}
      <Route
        element={<ProtectedRoute allowedRoles={['admin', 'leader', 'user']} />}
      >
        <Route path="hajj">
          <Route index element={<HajjDuasPage />} />
          <Route path="categories/:categoryId" element={<HajjDuaListPage />} />
          <Route
            path="categories/:categoryId/:prayerId"
            element={<HajjDuaDetailPage />}
          />
        </Route>
      </Route>

      {/* PUBLIC/GUEST ROUTES */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* ADMIN ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<AdminHome />} />
          <Route path="profile" element={<AdminProfilePage />} />

          {/* LANDING PAGE */}
          <Route path="landing-page/edit">
            <Route index element={<Navigate to="hero" replace />} />
            <Route path=":sectionKey" element={<EditLandingPage />} />
          </Route>

          {/* CRUD USER */}
          <Route path="users">
            <Route index element={<ListUsersPage />} />
            <Route path="create" element={<CreateUserPage />} />
            <Route path="detail/:userId" element={<UserDetailPage />} />
            <Route path="edit/:userId" element={<UserEditPage />} />
          </Route>

          {/* CRUD EVENT */}
          <Route path="events">
            <Route index element={<ListEventsPage />} />
            <Route path="create" element={<CreateEventPage />} />
            <Route path="detail/:eventId" element={<DetailEventPage />} />
            <Route path="edit/:eventId" element={<EditEventPage />} />
          </Route>

          {/* FINANCE */}
          <Route path="finance" element={<FinanceOverviewPage />} />
          <Route path="finance/zones" element={<FinanceOrganizationPage />} />
          <Route path="finance/jamaah" element={<FinanceJamaahPaymentPage />} />
          <Route
            path="finance/zone-summary"
            element={<FinanceZoneSummaryPage />}
          />
          <Route
            path="finance/history"
            element={<FinanceTransactionHistoryPage />}
          />
          <Route
            path="finance/payment-items"
            element={<FinancePaymentItemPage />}
          />
          <Route
            path="finance/holy-land"
            element={<FinanceHolyLandPaymentPage />}
          />
          <Route path="finance/audit-log" element={<FinanceAuditLogPage />} />
        </Route>
      </Route>

      {/* LEADER ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={['leader']} />}>
        <Route path="leader" element={<LeaderLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<LeaderHome />} />
          <Route path="profile" element={<LeaderProfilePage />} />

          {/* CRUD USERS */}
          <Route path="users">
            <Route index element={<LeaderListUsersPage />} />
            <Route path="create" element={<LeaderCreateUserPage />} />
            <Route path="detail/:userId" element={<LeaderUserDetailPage />} />
            <Route path="edit/:userId" element={<LeaderUserEditPage />} />
          </Route>

          {/* CRUD EVENT */}
          <Route path="events">
            <Route index element={<LeaderListEventsPage />} />
            <Route path="create" element={<LeaderCreateEventPage />} />
            <Route path="detail/:eventId" element={<LeaderDetailEventPage />} />
            <Route path="edit/:eventId" element={<LeaderEditEventPage />} />
          </Route>

          {/* FINANCE */}
          <Route path="finance" element={<FinanceOverviewPage />} />
          <Route path="finance/zones" element={<FinanceOrganizationPage />} />
          <Route path="finance/jamaah" element={<FinanceJamaahPaymentPage />} />
          <Route
            path="finance/zone-summary"
            element={<FinanceZoneSummaryPage />}
          />
          <Route
            path="finance/history"
            element={<FinanceTransactionHistoryPage />}
          />
          <Route path="finance/audit-log" element={<FinanceAuditLogPage />} />
        </Route>
      </Route>

      {/* ATTENDANCE ROUTES (ADMIN & LEADER) */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'leader']} />}>
        <Route path="attendance" element={<AttendanceLayout />}>
          <Route index element={<Navigate to="recaps" replace />} />
          <Route path="recaps" element={<AttendanceRecapPage />} />
          <Route
            path="recaps/:eventId"
            element={<EventAttendanceDetailPage />}
          />
          <Route
            path="members/:userId"
            element={<JamaahAttendanceHistoryPage />}
          />
        </Route>
      </Route>

      {/* USER ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={['user']} />}>
        <Route element={<RequiredCompletedIdentity />}>
          <Route path="user" element={<UserLayout />}>
            <Route index element={<Navigate to={'home'} replace />} />

            <Route path="home" element={<UserHomePage />} />
            <Route path="profile" element={<UserProfilePage />} />
            <Route path="events" element={<UserSchedulePage />} />
            <Route path="scan" element={<ScanQrPage />} />
            <Route path="attendance" element={<UserAttendancePage />} />

            {/* JAMAAH FINANCE */}
            <Route path="finance" element={<FinanceDashboardPage />} />
            <Route
              path="finance/obligations"
              element={<PaymentObligationsPage />}
            />
            <Route path="finance/history" element={<PaymentHistoryPage />} />
          </Route>

          {/* FULL SCREEN MATERIAL PDF */}
          <Route element={<MaterialGuardRoute />}>
            <Route path="/user/materi/:id" element={<UserMaterialPage />} />
          </Route>
        </Route>

        <Route element={<RequiredInCompletedIdentity />}>
          <Route path="user/form" element={<IdentityPage />} />
        </Route>
      </Route>

      <Route path="/maintenance" element={<UnderDevelopmentPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
