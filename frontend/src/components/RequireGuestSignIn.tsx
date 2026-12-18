import { useAuth } from '@clerk/react';
import { Navigate, useLocation } from 'react-router-dom';
import { isClerkEnabled } from '../config/clerk';
import { getGuestToken } from '../guestAuth';
import { useLegacyGuestSignedIn } from '../hooks/useGuestSignedIn';

function safeRedirect(pathname: string, search: string) {
  const target = `${pathname}${search}`;
  if (!target.startsWith('/') || target.startsWith('//')) return '/';
  return target;
}

export function RequireGuestSignIn({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const redirectParam = encodeURIComponent(safeRedirect(location.pathname, location.search));

  if (isClerkEnabled()) {
    return <RequireClerkGuest redirectParam={redirectParam}>{children}</RequireClerkGuest>;
  }

  return <RequireLegacyGuest redirectParam={redirectParam}>{children}</RequireLegacyGuest>;
}

function RequireClerkGuest({
  children,
  redirectParam,
}: {
  children: React.ReactNode;
  redirectParam: string;
}) {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded) {
    return <p className="text-sm text-forest-600 section-pad max-w-7xl mx-auto">Loading…</p>;
  }
  if (!isSignedIn) {
    return <Navigate to={`/login?redirect=${redirectParam}`} replace />;
  }
  return <>{children}</>;
}

function RequireLegacyGuest({
  children,
  redirectParam,
}: {
  children: React.ReactNode;
  redirectParam: string;
}) {
  const signedIn = useLegacyGuestSignedIn();
  if (!signedIn && !getGuestToken()) {
    return <Navigate to={`/login?redirect=${redirectParam}`} replace />;
  }
  return <>{children}</>;
}