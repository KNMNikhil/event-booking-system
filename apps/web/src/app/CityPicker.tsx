import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useEvents } from '../features/events/queries';
import { citiesOf } from '../lib/venue';
import { CitySelect } from './CitySelect';

/** The visitor's city: choosing one shows the home page for it. */
export function CityPicker() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const events = useEvents('');
  const chosen = params.get('city') ?? '';
  const venues = (events.data?.data ?? []).map((event) => event.venue);

  const choose = (city: string) => {
    const next = new URLSearchParams(pathname === '/' ? params : undefined);
    if (city) next.set('city', city);
    else next.delete('city');
    navigate({ pathname: '/', search: next.toString() });
  };

  return <CitySelect cities={citiesOf(venues, chosen)} chosen={chosen} onChoose={choose} />;
}
