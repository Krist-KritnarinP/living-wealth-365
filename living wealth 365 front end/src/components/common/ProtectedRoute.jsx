import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';

export default function ProtectedRoute({ children, requiredRole }) {
  const { currentUser, sessionChecked } = useAuth();
  const location = useLocation();

  if (!sessionChecked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <span className="loading loading-spinner loading-md text-primary" aria-label="กำลังตรวจสอบสิทธิ์การใช้งาน" />
      </div>
    );
  }

  if (!currentUser) {
    const redirectParam = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${ROUTES.LOGIN}?redirect=${redirectParam}`} replace />;
  }

  if (requiredRole && currentUser.role !== requiredRole) {
    if (currentUser.role === 'CUSTOMER') {
      return <Navigate to={ROUTES.ACCOUNT} replace />;
    }
    if (currentUser.role === 'ADMIN') {
      return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
    }
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return children;
}
