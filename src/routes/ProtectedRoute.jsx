import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../features/auth/useAuth';
import AuthLoadingScreen from '../components/ui/global/AuthLoadingScreen';

const ProtectedRoute = ({ allowedRoles }) => {
  const location = useLocation();
  const { user, status } = useAuth();

  if (status === 'initializing' || status === 'refreshing') {
    return <AuthLoadingScreen />;
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const currentRole = String(user.role || '')
    .toLowerCase()
    .trim();

  const normalizedAllowedRoles = allowedRoles?.map((role) =>
    String(role).toLowerCase().trim(),
  );

  if (normalizedAllowedRoles && !normalizedAllowedRoles.includes(currentRole)) {
    if (currentRole === 'admin') {
      return <Navigate to="/admin/home" replace />;
    }

    if (currentRole === 'leader') {
      return <Navigate to="/leader/home" replace />;
    }

    if (currentRole === 'user') {
      return <Navigate to="/user/home" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
