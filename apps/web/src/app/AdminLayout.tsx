import { ExternalLink, LogOut } from 'lucide-react';
import { Link, Outlet, useNavigate, useSearchParams } from 'react-router';
import { Logo } from '../components/brand/Logo';
import { useAdminEvents } from '../features/admin/queries';
import { useAuth } from '../features/auth/AuthProvider';
import { citiesOf } from '../lib/venue';
import { CitySelect } from './CitySelect';
import { SectionTabs } from './SectionTabs';

/**
 * The admin panel's own frame. It has none of the shop's search, bookings or footer:
 * the city and section choices here only sort the events being managed.
 */
export function AdminLayout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const events = useAdminEvents('');
  const chosen = params.get('city') ?? '';
  const venues = (events.data?.data ?? []).map((event) => event.venue);

  const choose = (city: string) => {
    const next = new URLSearchParams(params);
    if (city) next.set('city', city);
    else next.delete('city');
    setParams(next);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-line/60 bg-canvas/90 z-30 border-b backdrop-blur-xl lg:sticky lg:top-0">
        <div className="flex items-center gap-x-2 px-3 py-3 sm:gap-x-5 sm:px-6">
          <Link to="/admin/events" className="flex items-center gap-2">
            <Logo className="text-xl sm:text-2xl" />
            <span className="border-line rounded-full border px-2 py-0.5 text-xs font-semibold">
              Admin
            </span>
          </Link>
          <div className="border-line sm:border-l sm:pl-3">
            <CitySelect
              caption="City"
              cities={citiesOf(venues, chosen)}
              chosen={chosen}
              onChoose={choose}
            />
          </div>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Link
              to="/"
              className="hover:bg-accent-soft flex items-center gap-2 rounded-full p-2 text-sm font-medium sm:px-3"
            >
              <ExternalLink className="size-4" aria-hidden />
              <span className="sr-only md:not-sr-only">View website</span>
            </Link>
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
          </div>
        </div>
      </header>
      <SectionTabs admin />
      <main className="glow mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-8 sm:px-6">
        <div className="animate-rise">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
