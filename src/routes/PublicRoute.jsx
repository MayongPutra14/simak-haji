import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../features/auth/useAuth';
import AuthLoadingScreen from '../components/ui/global/AuthLoadingScreen';

export default function PublicRoute() {
  const { user, status } = useAuth();

  if (status === 'initializing' || status === 'refreshing') {
    return <AuthLoadingScreen />;
  }

  if (status === 'authenticated' && user) {
    const currentRole = String(user.role || '')
      .toLowerCase()
      .trim();

    if (currentRole === 'admin') {
      return <Navigate to="/admin/home" replace />;
    }

    if (currentRole === 'leader') {
      return <Navigate to="/leader/home" replace />;
    }

    if (currentRole === 'user') {
      return <Navigate to="/user/home" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
