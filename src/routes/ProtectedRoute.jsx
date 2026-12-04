import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ROLE_ROUTES = {
  admin:     '/admin/dashboard',
  manager:   '/manager/dashboard',
  developer: '/developer/dashboard',
};

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center auth-backdrop">
      <div className="flex flex-col items-center gap-4">
        <span className="material-symbols-outlined spinner-rotate text-white" style={{ fontSize: '36px' }}>progress_activity</span>
        <p className="font-body text-white text-sm font-semibold">Loading workspace...</p>
      </div>
    </div>
  );
}

// Blocks unauthenticated users from any protected page
export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

// Blocks wrong-role users; redirects them to their own dashboard
export function RoleBasedRoute({ children, allowedRole }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!isAuthenticated || !user) return <Navigate to="/login" state={{ from: location }} replace />;

  // Role always comes from DB-sourced user object, never from URL
  if (user.role !== allowedRole) {
    const dest = ROLE_ROUTES[user.role] || '/login';
    return <Navigate to={dest} replace />;
  }

  return children;
}
