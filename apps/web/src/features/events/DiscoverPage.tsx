import { useSearchParams } from 'react-router';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { sectionFor } from '../../lib/sections';
import { useDebounced } from '../../lib/useDebounced';
import { EventCard } from './EventCard';
import { FilterBar } from './FilterBar';
import { arrange, REFINEMENTS, toFilterQuery, type ViewKey } from './filters';
import { Hero } from './Hero';
import { useEvents } from './queries';
import { Showcase } from './Showcase';

const grid = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export function DiscoverPage() {
  const [params, setParams] = useSearchParams();
  const filterQuery = toFilterQuery(params);
  const events = useEvents(useDebounced(filterQuery));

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

  const all = events.data?.data ?? [];
  const list = arrange(all, params);
  const section = sectionFor(params.get('category'));
  const city = params.get('city');
  const refining = REFINEMENTS.some((key) => params.get(key));
  // Theatre leads the featured slides, then whatever starts soonest.
  const featured = [...all]
    .sort((a, b) => Number(b.category === 'theatre') - Number(a.category === 'theatre'))
    .slice(0, 5);
  const sectionLink = (category: string) =>
    `/?${new URLSearchParams(city ? { category, city } : { category })}`;

  return (
    <>
      <h1 className="sr-only">Discover events</h1>
      {section && (
        <div key={section.category} className="animate-rise mb-8">
          <h2 className="text-4xl sm:text-5xl">{section.label}</h2>
          <p className="text-ink-muted mt-2">{section.tagline}</p>
        </div>
      )}
      {!refining && featured.length > 0 && (
        <Hero key={`${section?.category}-${city}`} events={featured} />
      )}
      {!refining && !section && <Showcase events={all} sectionLink={sectionLink} />}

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
        venues={[...new Set(all.map((event) => event.venue))].sort()}
        onChange={setFilters}
        onClear={() =>
          setFilters(Object.fromEntries([...REFINEMENTS, 'available'].map((key) => [key, ''])))
        }
      />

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
    </>
  );
}
