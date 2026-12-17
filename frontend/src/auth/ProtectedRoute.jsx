import { Navigate, Outlet, useLocation } from 'react-router-dom';
import FullPageLoader from '../components/FullPageLoader';
import { ROUTES } from '../utils/constants';
import { useAuth } from './AuthContext';

export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageLoader />;
  if (!user) return <Navigate to={ROUTES.login} state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROUTES.dashboard} replace />;
  return <Outlet />;
}
