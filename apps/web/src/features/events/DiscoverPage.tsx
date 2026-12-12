import { useSearchParams } from 'react-router';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { useDebounced } from '../../lib/useDebounced';
import { EventCard } from './EventCard';
import { FilterBar } from './FilterBar';
import { toFilterQuery, type FilterKey } from './filters';
import { Hero } from './Hero';
import { useEvents } from './queries';

const grid = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export function DiscoverPage() {
  const [params, setParams] = useSearchParams();
  const filterQuery = toFilterQuery(params);
  const events = useEvents(useDebounced(filterQuery));

  const setFilter = (key: FilterKey, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  const list = events.data?.data ?? [];
  // Theatre leads the featured slides, then whatever starts soonest.
  const featured = [...list]
    .sort((a, b) => Number(b.category === 'theatre') - Number(a.category === 'theatre'))
    .slice(0, 5);

  return (
    <>
      <h1 className="sr-only">Discover events</h1>
      {!filterQuery && featured.length > 0 && <Hero events={featured} />}
      <h2 className="mb-4 text-2xl">{filterQuery ? 'Search results' : 'Upcoming events'}</h2>
      <FilterBar
        params={params}
        onChange={setFilter}
        onClear={() => setParams({}, { replace: true })}
        active={!!filterQuery}
      />

      {events.isPending ? (
        <div className={grid} role="status" aria-label="Loading events">
          {Array.from({ length: 4 }, (_, item) => (
            <Skeleton key={item} className="aspect-[3/5]" />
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
