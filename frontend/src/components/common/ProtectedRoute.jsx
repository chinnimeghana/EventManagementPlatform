import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ requiredRole = 'ROLE_ORG', children }) {
  const { isAuthenticated, role, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner label="Verifying session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={requiredRole === 'ROLE_ADMIN' ? '/admin/login' : '/login'} replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'ROLE_ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  return children;
}
