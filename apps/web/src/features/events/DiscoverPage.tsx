import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { sectionFor } from '../../lib/sections';
import { useDebounced } from '../../lib/useDebounced';
import { EventCard } from './EventCard';
import { FilterBar } from './FilterBar';
import { arrange, isoDay, REFINEMENTS, toFilterQuery, type ViewKey } from './filters';
import { Hero } from './Hero';
import { preloadHeroes } from './preload';
import { useEvents } from './queries';
import { Showcase } from './Showcase';

const grid = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

/** The top of the price slider: the dearest ticket on offer, or a chosen limit, rounded up. */
function priceCeiling(events: { ticketPrice: number }[], params: URLSearchParams) {
  const prices = events.map((event) => event.ticketPrice);
  const chosen = [params.get('minPrice'), params.get('maxPrice')].map(Number);
  return Math.max(100, Math.ceil(Math.max(...prices, ...chosen) / 100) * 100);
}

export function DiscoverPage() {
  const [params, setParams] = useSearchParams();
  const filterQuery = toFilterQuery(params);
  const section = sectionFor(params.get('category'));
  const city = params.get('city');
  const refining = REFINEMENTS.some((key) => params.get(key));
  const searching = !!params.get('q');
  // Typing waits for a pause; changing section or city takes effect at once.
  const settled = useDebounced(filterQuery);
  const events = useEvents(refining ? settled : filterQuery);
  // What the page offers before filtering. The banner and rows are built from this, so
  // narrowing the list below never moves or empties what is above it.
  const browse = new URLSearchParams();
  if (section) browse.set('category', section.category);
  if (city) browse.set('city', city);
  const browsing = useEvents(browse.toString());
  const offered = browsing.data?.data ?? [];
  const everything = useEvents('').data?.data;
  useEffect(() => preloadHeroes(everything ?? []), [everything]);

  const setFilters = (changes: Partial<Record<ViewKey, string>>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );

  const list = arrange(events.data?.data ?? [], params);
  // Theatre leads the featured slides, then whatever starts soonest.
  const featured = [...offered]
    .sort((a, b) => Number(b.category === 'theatre') - Number(a.category === 'theatre'))
    .slice(0, 5);
  const sectionLink = (category: string) =>
    `/?${new URLSearchParams(city ? { category, city } : { category })}`;

  // The top of the page comes first: nothing is drawn under it until it can take its place.
  if (!searching && browsing.isPending) {
    return (
      <div role="status" aria-label="Loading events" className="min-h-[80vh]">
        <h1 className="sr-only">Discover events</h1>
        <Skeleton className="mb-8 h-16 w-64" />
        <Skeleton className="h-[28rem] sm:h-[30rem]" />
      </div>
    );
  }

  return (
    <>
      <h1 className="sr-only">Discover events</h1>
      {!searching && (
        <div key={`${section?.category}-${city}`} className="animate-fade">
          {/* Every tab has a heading of the same size, so the banner below stays put. */}
          <div className="mb-8">
            <h2 className="text-4xl sm:text-5xl">{section?.label ?? 'For you'}</h2>
            <p className="text-ink-muted mt-2">
              {section?.tagline ?? 'Tonight, and the weeks ahead.'}
            </p>
          </div>
          {featured.length > 0 && <Hero events={featured} />}
          {!section && <Showcase events={offered} sectionLink={sectionLink} />}
        </div>
      )}

      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-3xl">{refining ? 'Search results' : 'Upcoming events'}</h2>
        {events.data && (
          <p className="text-ink-muted tabular text-sm" role="status">
            {list.length} {list.length === 1 ? 'event' : 'events'}
          </p>
        )}
      </div>
      <FilterBar
        params={params}
        venues={[...new Set(offered.map((event) => event.venue))].sort()}
        busyDays={new Set(offered.map((event) => isoDay(new Date(event.startsAt))))}
        priceCeiling={priceCeiling(offered, params)}
        onChange={setFilters}
        onClear={() =>
          setFilters(Object.fromEntries([...REFINEMENTS, 'available'].map((key) => [key, ''])))
        }
      />

      {/* A floor under the results, so a short list does not make the page jump. */}
      <div className="min-h-[60vh]">
        {events.isPending ? (
          <div className={grid} role="status" aria-label="Loading events">
            {Array.from({ length: 4 }, (_, item) => (
              <Skeleton key={item} className="aspect-[3/4]" />
            ))}
          </div>
        ) : events.isError ? (
          <ErrorState message={events.error.message} onRetry={() => void events.refetch()} />
        ) : list.length === 0 ? (
          <EmptyState title="No events match" body="Try a different search or clear the filters." />
        ) : (
          <div className={grid}>
            {list.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
