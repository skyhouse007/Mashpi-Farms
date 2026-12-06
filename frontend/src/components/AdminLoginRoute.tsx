import { Navigate } from 'react-router-dom';
import { getToken } from '../auth';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';

/** `/admin` — login when signed out; otherwise send to dashboard. */
export function AdminLoginRoute() {
  if (getToken()) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <AdminLoginPage />;
}