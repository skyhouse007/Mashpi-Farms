import { Navigate } from 'react-router-dom';
import { getToken } from '../auth';

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  if (!getToken()) return <Navigate to="/admin" replace />;
  return <>{children}</>;
}