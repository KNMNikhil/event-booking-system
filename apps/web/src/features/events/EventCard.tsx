import type { EventDto } from '@ebs/shared';
import { MapPin } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { capitalise, formatDateTime, formatPrice } from '../../lib/format';
import { LOW_STOCK } from './availability';
import { BookButton } from './BookButton';
import { Poster } from './Poster';

export function EventCard({ event }: { event: EventDto }) {
  const titleId = useId();
  const few = event.seatsAvailable > 0 && event.seatsAvailable <= LOW_STOCK;

  return (
    <article
      aria-labelledby={titleId}
      className="group border-line bg-surface hover:shadow-soft flex flex-col overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1"
    >
      <Link
        to={`/events/${event.id}`}
        className="relative block aspect-[4/3] overflow-hidden"
        tabIndex={-1}
        aria-hidden
      >
        <Poster name={event.name} category={event.category} imageUrl={event.imageUrl} />
        <span className="absolute top-3 left-3 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white backdrop-blur">
          {capitalise(event.category)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-ink-muted text-xs font-medium tracking-wide uppercase">
          {formatDateTime(event.startsAt)}
        </p>
        <h3 id={titleId} className="mt-2 text-xl leading-snug">
          <Link to={`/events/${event.id}`} className="hover:underline">
            {event.name}
          </Link>
        </h3>
        <p className="text-ink-muted mt-1.5 mb-4 flex items-start gap-1.5 text-sm">
          <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>{event.venue}</span>
        </p>
        <div className="border-line mt-auto flex items-center justify-between gap-3 border-t pt-4">
          <div>
            <p className="tabular text-lg font-semibold">{formatPrice(event.ticketPrice)}</p>
            {few && (
              <p className="text-ink text-xs font-medium">
                {event.seatsAvailable} {event.seatsAvailable === 1 ? 'seat' : 'seats'} left
              </p>
            )}
          </div>
          <BookButton event={event} size="sm" />
        </div>
      </div>
    </article>
  );
}
