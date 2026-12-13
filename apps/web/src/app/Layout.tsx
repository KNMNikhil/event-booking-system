import { EVENT_CATEGORIES } from '@ebs/shared';
import { LogOut } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { Logo } from '../components/brand/Logo';
import { Button } from '../components/ui/Button';
import { AuthModal } from '../features/auth/AuthModal';
import { useAuth } from '../features/auth/AuthProvider';
import { useAuthModal } from '../features/auth/useAuthModal';
import { cx } from '../lib/cx';
import { capitalise } from '../lib/format';
import { SearchBox } from './SearchBox';
import { ThemeToggle } from './ThemeToggle';

export function Layout() {
  const { user, signOut } = useAuth();
  const auth = useAuthModal();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const items = [
    { to: '/', label: 'Discover' },
    ...(user ? [{ to: '/bookings', label: 'My Bookings' }] : []),
    ...(user?.role === 'admin' ? [{ to: '/admin/events', label: 'Admin' }] : []),
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-line bg-surface/85 sticky top-0 z-30 border-b backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-3 sm:px-6">
          <Link to="/">
            <Logo className="text-2xl" />
          </Link>
          {/* On phones the tabs take their own row; a lone tab is not worth one. */}
          <nav
            aria-label="Main"
            className={cx(
              'order-3 w-full gap-1 md:order-none md:flex md:w-auto',
              items.length > 1 ? 'flex' : 'hidden',
            )}
          >
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cx(
                    'rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-ink text-on-ink'
                      : 'text-ink-muted hover:bg-accent-soft hover:text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="order-last w-full lg:order-none lg:w-auto lg:flex-1">
            <SearchBox />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <>
                <span className="text-ink-muted hidden text-sm xl:inline">{user.name}</span>
                <button
                  type="button"
                  aria-label="Sign out"
                  title="Sign out"
                  onClick={() => {
                    signOut();
                    navigate('/');
                  }}
                  className="border-line hover:bg-accent-soft rounded-full border p-2.5"
                >
                  <LogOut className="size-4" aria-hidden />
                </button>
              </>
            ) : (
              <>
                <Button size="sm" variant="ghost" onClick={() => auth.open('login')}>
                  Log in
                </Button>
                <Button size="sm" onClick={() => auth.open('register')}>
                  Sign up
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {/* Keyed by page, so moving between pages eases in. */}
        <div key={pathname} className="animate-rise">
          <Outlet />
        </div>
      </main>
      <footer className="border-line bg-surface border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:justify-between">
          <div>
            <Logo className="text-xl" />
            <p className="text-ink-muted mt-2 max-w-sm text-sm">
              Theatre first, and everything else worth leaving the house for.
            </p>
          </div>
          <nav aria-label="Categories" className="flex flex-wrap content-start gap-x-6 gap-y-2">
            {EVENT_CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`/?category=${category}`}
                className="text-ink-muted hover:text-ink text-sm"
              >
                {capitalise(category)} tickets
              </Link>
            ))}
          </nav>
        </div>
        <p className="text-ink-muted border-line border-t px-4 py-4 text-center text-xs">
          A demonstration project: events, venues and tickets are fictional. Photos from Unsplash.
        </p>
      </footer>
      <AuthModal />
    </div>
  );
}
