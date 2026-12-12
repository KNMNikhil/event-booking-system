import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';
import { NotFoundPage } from '../../app/NotFoundPage';
import { useAuth } from './AuthProvider';

export function RequireAuth() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (user) return <Outlet />;
  return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
}

/** The API enforces the role; this only avoids showing a screen that could not work. */
export function RequireAdmin() {
  return useAuth().user?.role === 'admin' ? <Outlet /> : <NotFoundPage />;
}

export function GuestOnly() {
  const { user } = useAuth();
  const next = useSearchParams()[0].get('next');
  if (!user) return <Outlet />;
  // Only follow paths inside this site, never a full URL someone put in the link.
  const safe = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
  return <Navigate to={safe} replace />;
}
