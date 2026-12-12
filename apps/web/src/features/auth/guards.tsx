import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router';
import { NotFoundPage } from '../../app/NotFoundPage';
import { useAuth } from './AuthProvider';
import type { AuthMode } from './useAuthModal';

export function RequireAuth() {
  const { user, signedOutByChoice } = useAuth();
  const { pathname, search } = useLocation();
  if (user) return <Outlet />;
  // Signing out goes home quietly; arriving or expiring asks to sign in over the home page.
  const to = signedOutByChoice ? '/' : `/?auth=login&next=${encodeURIComponent(pathname + search)}`;
  return <Navigate to={to} replace />;
}

/** The API enforces the role; this only avoids showing a screen that could not work. */
export function RequireAdmin() {
  return useAuth().user?.role === 'admin' ? <Outlet /> : <NotFoundPage />;
}

/** `/login` and `/register` still work as links: they open the window on the home page. */
export function AuthRedirect({ mode }: { mode: AuthMode }) {
  const [params] = useSearchParams();
  const query = new URLSearchParams(params);
  query.set('auth', mode);
  return <Navigate to={`/?${query}`} replace />;
}
