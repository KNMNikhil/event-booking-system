import { LayoutDashboard, LogOut, Ticket } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router';
import { Logo } from '../components/brand/Logo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../features/auth/AuthProvider';
import { useAuthModal } from '../features/auth/useAuthModal';
import { cx } from '../lib/cx';
import { CityPicker } from './CityPicker';
import { SearchBox } from './SearchBox';
import { SectionTabs } from './SectionTabs';

const accountLink = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex items-center gap-2 rounded-full px-2 py-2 text-sm font-medium transition-colors sm:px-3',
    isActive ? 'bg-ink text-on-ink' : 'hover:bg-accent-soft',
  );

export function Navbar() {
  const { user, signOut } = useAuth();
  const auth = useAuthModal();
  const navigate = useNavigate();

  // On small screens only the tabs stay put, so the header does not crowd out the page.
  return (
    <>
      <header className="border-line/60 bg-canvas/90 z-30 border-b backdrop-blur-xl lg:sticky lg:top-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3 px-3 py-3 sm:gap-x-5 sm:px-6">
          <Link to="/">
            <Logo className="text-xl sm:text-2xl" />
          </Link>
          <div className="border-line sm:border-l sm:pl-3">
            <CityPicker />
          </div>
          <div className="order-last w-full lg:order-none lg:w-auto lg:flex-1">
            <SearchBox />
          </div>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {user ? (
              <>
                <nav aria-label="Account" className="flex gap-1">
                  {/* Admins manage events; bookings belong to customers. */}
                  {user.role === 'admin' ? (
                    <NavLink to="/admin/events" className={accountLink}>
                      <LayoutDashboard className="size-4" aria-hidden />
                      <span className="sr-only md:not-sr-only">Admin</span>
                    </NavLink>
                  ) : (
                    <NavLink to="/bookings" className={accountLink}>
                      <Ticket className="size-4" aria-hidden />
                      <span className="sr-only md:not-sr-only">My Bookings</span>
                    </NavLink>
                  )}
                </nav>
                {user.role === 'user' && (
                  <span className="text-ink-muted hidden px-1 text-sm font-medium sm:inline">
                    {user.name.split(' ')[0]}
                  </span>
                )}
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
      <SectionTabs />
    </>
  );
}
