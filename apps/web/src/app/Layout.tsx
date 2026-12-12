import { LogOut } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../features/auth/AuthProvider';
import { cx } from '../lib/cx';
import { SearchBox } from './SearchBox';

const links = [
  { to: '/', label: 'Discover' },
  { to: '/bookings', label: 'My Bookings' },
];

export function Layout() {
  const { user, signOut } = useAuth();
  const items =
    user?.role === 'admin' ? [...links, { to: '/admin/events', label: 'Admin' }] : links;

  return (
    <div className="min-h-dvh">
      <header className="border-line bg-surface/90 sticky top-0 z-30 border-b backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
          <NavLink to="/" className="font-display text-2xl tracking-tight">
            Marquee
          </NavLink>
          <div className="order-last w-full md:order-none md:w-auto md:flex-1">
            <SearchBox />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-ink-muted hidden text-sm sm:inline">{user?.name}</span>
            <button
              type="button"
              aria-label="Sign out"
              onClick={signOut}
              className="border-line hover:bg-accent-soft rounded-full border p-2.5"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </div>
        </div>
        <nav aria-label="Main" className="mx-auto flex max-w-6xl gap-6 px-4">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cx(
                  'border-b-2 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-accent text-accent'
                    : 'text-ink-muted hover:text-ink border-transparent',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      <footer className="text-ink-muted border-line border-t px-4 py-8 text-center text-xs">
        Marquee is a demonstration project. Events, venues and tickets are fictional.
      </footer>
    </div>
  );
}
