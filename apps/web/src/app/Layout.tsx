import { lazy, Suspense, useLayoutEffect, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigationType } from 'react-router';
import { Logo } from '../components/brand/Logo';
import { useAuth } from '../features/auth/AuthProvider';
import { useAuthModal } from '../features/auth/useAuthModal';
import { capitalise } from '../lib/format';
import { SECTIONS } from '../lib/sections';
import { Navbar } from './Navbar';
import { loadAuthModal } from './pages';

const AuthModal = lazy(loadAuthModal);

export function Layout({ children }: { children?: ReactNode }) {
  const { pathname, search } = useLocation();
  const section = new URLSearchParams(search).get('category');
  const arrival = useNavigationType();
  const { user } = useAuth();
  // Once asked for, the sign-in window stays mounted so it can animate away.
  const { mode } = useAuthModal();
  const [askedToSignIn, setAsked] = useState(false);
  if (mode && !askedToSignIn) setAsked(true);

  // A new page or section starts at its top. Going back leaves the browser to restore the place.
  useLayoutEffect(() => {
    if (arrival !== 'POP' && window.scrollY > 0) window.scrollTo(0, 0);
  }, [pathname, section, arrival]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="glow mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-8 sm:px-6">
        {/* Keyed by page, so moving between pages eases in. */}
        <div key={pathname} className="animate-rise">
          {children ?? <Outlet />}
        </div>
      </main>
      <footer className="border-line bg-surface border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:justify-between">
          <div>
            <Logo className="text-xl" />
            <p className="text-ink-muted mt-2 max-w-sm text-sm">
              Theatre first, and everything else worth leaving the house for.
            </p>
            {user?.role !== 'user' && (
              <Link
                to={user ? '/admin/events' : '/?auth=login&next=%2Fadmin%2Fevents'}
                className="border-line hover:bg-accent-soft mt-4 inline-block rounded-full border px-4 py-2 text-sm font-medium"
              >
                Admin panel
              </Link>
            )}
          </div>
          <nav aria-label="Categories" className="flex flex-wrap content-start gap-x-6 gap-y-2">
            {SECTIONS.map(({ category }) => (
              <Link
                key={category}
                to={`/?category=${category}`}
                className="text-ink-muted hover:text-ink text-sm"
              >
                {category === 'movies' ? 'Movie' : capitalise(category)} tickets
              </Link>
            ))}
          </nav>
        </div>
      </footer>
      {askedToSignIn && (
        <Suspense fallback={null}>
          <AuthModal />
        </Suspense>
      )}
    </div>
  );
}
