import { ChevronDown, MapPin } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useEvents } from '../features/events/queries';

/** Venues are written "Name, City", so the cities on offer follow from the events. */
const cityOf = (venue: string) => (venue.includes(',') ? venue.split(',').at(-1)!.trim() : '');

export function CityPicker() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const events = useEvents('');
  const chosen = params.get('city') ?? '';
  const found = (events.data?.data ?? []).map((event) => cityOf(event.venue));
  const cities = [...new Set([...found, chosen])].filter(Boolean).sort();

  const choose = (city: string) => {
    const next = new URLSearchParams(pathname === '/' ? params : undefined);
    if (city) next.set('city', city);
    else next.delete('city');
    navigate({ pathname: '/', search: next.toString() });
  };

  return (
    <div className="hover:bg-accent-soft focus-within:bg-accent-soft relative flex items-center gap-2 rounded-xl py-1 pr-7 pl-2 transition-colors">
      <MapPin className="size-5 shrink-0" aria-hidden />
      <div className="leading-tight">
        <span className="text-ink-muted block text-[11px] uppercase">Your city</span>
        <span className="block text-sm font-semibold">{chosen || 'All cities'}</span>
      </div>
      <ChevronDown className="text-ink-muted absolute right-2 size-4" aria-hidden />
      {/* The native list, stretched invisibly over the label: familiar on every device. */}
      <select
        aria-label="City"
        value={chosen}
        onChange={(event) => choose(event.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        <option value="">All cities</option>
        {cities.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </select>
    </div>
  );
}
