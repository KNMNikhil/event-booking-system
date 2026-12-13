import type { EventDto } from '@ebs/shared';
import { formatDate, formatPrice } from '../../lib/format';

/** Filter names match the API's search parameters, so the URL can be passed straight through. */
export const FILTER_KEYS = [
  'q',
  'category',
  'city',
  'venue',
  'from',
  'to',
  'minPrice',
  'maxPrice',
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

/** `sort` and `available` only rearrange the results on screen; they are not sent to the API. */
export type ViewKey = FilterKey | 'sort' | 'available';

export const SORTS = [
  { value: '', label: 'Soonest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

/** The active filters as a query string in a stable order, or '' when there are none. */
export function toFilterQuery(params: URLSearchParams): string {
  const query = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  return query.toString();
}

/** Applies the on-screen options. The API already returns events soonest first. */
export function arrange(events: EventDto[], params: URLSearchParams): EventDto[] {
  const list =
    params.get('available') === '1' ? events.filter((event) => event.seatsAvailable > 0) : events;
  const sort = params.get('sort');
  if (sort !== 'price-asc' && sort !== 'price-desc') return list;
  const direction = sort === 'price-asc' ? 1 : -1;
  return [...list].sort((a, b) => (a.ticketPrice - b.ticketPrice) * direction);
}

const LABELS: Record<FilterKey, string> = {
  q: 'Search',
  category: 'Section',
  city: 'City',
  venue: 'Venue',
  from: 'From',
  to: 'To',
  minPrice: 'Min price',
  maxPrice: 'Max price',
};

/** The section and city come from the navbar; everything else refines what is shown there. */
const NAVIGATION: FilterKey[] = ['category', 'city'];
export const REFINEMENTS = FILTER_KEYS.filter((key) => !NAVIGATION.includes(key));

/** One removable chip per active filter. */
export function activeFilters(params: URLSearchParams) {
  return REFINEMENTS.flatMap((key) => {
    const value = params.get(key);
    if (!value) return [];
    let shown = value;
    if (key === 'from' || key === 'to') shown = formatDate(value);
    if (key === 'minPrice' || key === 'maxPrice') shown = formatPrice(Number(value));
    return [{ key, label: `${LABELS[key]} ${shown}` }];
  });
}

/** yyyy-mm-dd in the visitor's own time zone. */
export const isoDay = (date: Date) => date.toLocaleDateString('en-CA');

/** Ready-made date ranges, counted from today in the visitor's time zone. */
export function datePresets(now = new Date()) {
  const after = (days: number) => isoDay(new Date(now.getTime() + days * 86_400_000));
  return [
    { label: 'Any date', from: '', to: '' },
    { label: 'Next 7 days', from: isoDay(now), to: after(7) },
    { label: 'Next 30 days', from: isoDay(now), to: after(30) },
  ];
}
