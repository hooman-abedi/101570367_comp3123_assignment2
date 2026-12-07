import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Logged-in users visiting /login or /signup go straight to the employee list
export default function PublicOnlyRoute() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/employees" replace />;
  return <Outlet />;
}
