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
      <div className="grid gap-8 md:grid-cols-[18rem_1fr] lg:grid-cols-[20rem_1fr_18rem]">
        <div className="shadow-soft mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-2xl">
          <Poster
            code={event.code}
            name={event.name}
            category={event.category}
            imageUrl={event.imageUrl}
          />
        </div>
        <div>
          <p className="text-accent text-sm font-medium">
            {capitalise(event.category)} · {event.code}
          </p>
          <h1 className="mt-2 text-4xl leading-tight">{event.name}</h1>
          <ul className="text-ink-muted mt-5 space-y-2 text-sm">
            <li className="flex gap-2">
              <CalendarDays className="size-4 shrink-0" aria-hidden />
              {formatDate(event.startsAt)} at {formatTime(event.startsAt)}
            </li>
            <li className="flex gap-2">
              <MapPin className="size-4 shrink-0" aria-hidden />
              {event.venue}
            </li>
          </ul>
          {event.description && (
            <p className="mt-6 max-w-prose leading-relaxed">{event.description}</p>
          )}
        </div>
        <aside className="border-line bg-surface shadow-soft h-fit rounded-2xl border p-5 md:col-span-2 lg:sticky lg:top-32 lg:col-span-1">
          <p className="font-display tabular text-2xl">{formatPrice(event.ticketPrice)}</p>
          <p className="text-ink-muted mt-1 flex items-center gap-1.5 text-sm">
            <Ticket className="size-4" aria-hidden />
            {event.seatsAvailable === 0
              ? 'No seats left'
              : `${event.seatsAvailable} seats available`}
          </p>
          <BookButton event={event} className="mt-4 w-full" />
        </aside>
      </div>
    </article>
  );
}
