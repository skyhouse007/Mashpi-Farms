import { Navigate } from 'react-router-dom';
import { getToken } from '../auth';

const skipAuth = import.meta.env.VITE_ADMIN_SKIP_AUTH === 'true';

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  if (!skipAuth && !getToken()) return <Navigate to="/admin" replace />;
  return <>{children}</>;
}