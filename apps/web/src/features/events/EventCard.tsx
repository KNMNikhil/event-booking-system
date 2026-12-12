import type { EventDto } from '@ebs/shared';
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
      className="group bg-surface border-line hover:shadow-soft flex flex-col overflow-hidden rounded-2xl border transition-shadow"
    >
      <Link
        to={`/events/${event.id}`}
        className="relative block aspect-[4/5] overflow-hidden"
        tabIndex={-1}
        aria-hidden
      >
        <Poster
          code={event.code}
          name={event.name}
          category={event.category}
          imageUrl={event.imageUrl}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="bg-surface/90 absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-medium">
          {capitalise(event.category)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-accent text-xs font-medium">{formatDateTime(event.startsAt)}</p>
        <h3 id={titleId} className="mt-1.5 text-lg leading-snug">
          <Link to={`/events/${event.id}`} className="hover:underline">
            {event.name}
          </Link>
        </h3>
        <p className="text-ink-muted mt-1 text-sm">{event.venue}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="tabular font-semibold">{formatPrice(event.ticketPrice)}</p>
            {few && (
              <p className="text-warn text-xs">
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
