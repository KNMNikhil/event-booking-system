import { ArrowLeft, CalendarDays, MapPin, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { ErrorState, Skeleton } from '../../components/ui/States';
import { capitalise, formatDate, formatPrice, formatTime } from '../../lib/format';
import { BookButton } from './BookButton';
import { Poster } from './Poster';
import { useEvent } from './queries';

export function EventDetailPage() {
  const { id = '' } = useParams();
  const query = useEvent(id);

  if (query.isPending) return <Skeleton className="h-96" />;
  if (query.isError) {
    return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;
  }
  const event = query.data;

  return (
    <article className="animate-rise">
      <Link
        to="/"
        className="text-ink-muted hover:text-ink mb-6 inline-flex items-center gap-1.5 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden /> All events
      </Link>
      <div className="relative mb-8 h-64 overflow-hidden rounded-3xl bg-black sm:h-96">
        <Poster
          name={event.name}
          category={event.category}
          imageUrl={event.imageUrl}
          width={1600}
        />
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <p className="text-ink-muted text-xs font-semibold tracking-[0.2em] uppercase">
            {capitalise(event.category)} · {event.code}
          </p>
          <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{event.name}</h1>
          {event.description && (
            <p className="mt-6 max-w-prose text-lg leading-relaxed">{event.description}</p>
          )}
          <dl className="border-line mt-8 grid gap-6 border-t pt-8 sm:grid-cols-2">
            <div>
              <dt className="text-ink-muted flex items-center gap-2 text-xs">
                <CalendarDays className="text-ink size-4 shrink-0" aria-hidden />
                Date and time
              </dt>
              <dd className="mt-1 pl-6 text-sm font-semibold">
                {formatDate(event.startsAt)} at {formatTime(event.startsAt)}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted flex items-center gap-2 text-xs">
                <MapPin className="text-ink size-4 shrink-0" aria-hidden />
                Venue
              </dt>
              <dd className="mt-1 pl-6 text-sm font-semibold">{event.venue}</dd>
            </div>
          </dl>
        </div>
        <aside className="border-line bg-surface shadow-soft h-fit rounded-2xl border p-6 lg:sticky lg:top-24">
          <p className="text-ink-muted text-xs">Per ticket</p>
          <p className="font-display tabular text-3xl">{formatPrice(event.ticketPrice)}</p>
          <p className="text-ink-muted mt-2 flex items-center gap-1.5 text-sm">
            <Ticket className="size-4" aria-hidden />
            {event.seatsAvailable === 0
              ? 'No seats left'
              : `${event.seatsAvailable} seats available`}
          </p>
          <BookButton event={event} className="mt-5 w-full" />
          <p className="text-ink-muted mt-3 text-center text-xs">
            Free cancellation until the event starts.
          </p>
        </aside>
      </div>
    </article>
  );
}
