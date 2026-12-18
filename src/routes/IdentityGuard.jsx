import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../features/auth/useAuth';
import AuthLoadingScreen from '../components/ui/global/AuthLoadingScreen';

export const RequiredCompletedIdentity = () => {
  const { user, status } = useAuth();

  if (status === 'initializing' || status === 'refreshing') {
    return <AuthLoadingScreen />;
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to={'/login'} replace />;
  }

  const role = String(user.role || '')
    .toLowerCase()
    .trim();
  const isProfileIncomplete =
    user.isCompleted === 0 || user.isCompleted === false;

  if (role === 'user' && isProfileIncomplete) {
    return <Navigate to={'/user/form'} replace />;
  }

  return <Outlet />;
};

export const RequiredInCompletedIdentity = () => {
  const { user, status } = useAuth();

  if (status === 'initializing' || status === 'refreshing') {
    return <AuthLoadingScreen />;
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to={'/login'} replace />;
  }

  const role = String(user.role || '')
    .toLowerCase()
    .trim();
  const isProfileComplete = user.isCompleted === 1 || user.isCompleted === true;

  if (role === 'user' && isProfileComplete) {
    return <Navigate to={'/user/home'} replace />;
  }

  return <Outlet />;
};
