import { Outlet } from 'react-router';
import NavigationShell from '../components/ui/global/NavigationShell';
import { useAuth } from '../features/auth/useAuth';

/**
 * Shared shell for admin and leader attendance pages.
 * Only admin/leader reach this layout (enforced by ProtectedRoute).
 */
export default function AttendanceLayout() {
  const { user } = useAuth();
  const role = String(user?.role ?? '').toLowerCase();
  const navigationRole = role === 'admin' ? 'admin' : 'leader';

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <NavigationShell role={navigationRole}>
        <main className="mx-auto w-full min-w-0 flex-1 bg-slate-50 pt-0 pb-20">
          <Outlet />
        </main>
      </NavigationShell>
    </div>
  );
}
