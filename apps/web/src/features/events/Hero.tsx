import type { EventDto } from '@ebs/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { cx } from '../../lib/cx';
import { formatDateTime, formatPrice } from '../../lib/format';
import { BookButton } from './BookButton';
import { Poster } from './Poster';

const arrow = 'border-line bg-surface/80 hover:bg-surface rounded-full border p-2';

/** A featured slideshow of the next few events. It only moves when the visitor asks. */
export function Hero({ events }: { events: EventDto[] }) {
  const [index, setIndex] = useState(0);
  const event = events[index % events.length];
  if (!event) return null;
  const move = (step: number) => setIndex((index + step + events.length) % events.length);

  return (
    <section
      aria-label="Featured events"
      className="border-line bg-surface relative mb-10 overflow-hidden rounded-3xl border"
    >
      <div className="absolute inset-0 scale-110 opacity-25 blur-3xl" aria-hidden>
        <Poster
          code={event.code}
          name={event.name}
          category={event.category}
          imageUrl={event.imageUrl}
        />
      </div>
      <div
        key={event.id}
        className="animate-rise relative grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[1fr_auto]"
      >
        <div>
          <p className="text-accent text-sm font-medium">{formatDateTime(event.startsAt)}</p>
          <h2 className="mt-2 max-w-xl text-3xl leading-tight sm:text-4xl">
            <Link to={`/events/${event.id}`}>{event.name}</Link>
          </h2>
          <p className="text-ink-muted mt-3">{event.venue}</p>
          <p className="tabular mt-4 text-sm font-semibold">
            {formatPrice(event.ticketPrice)} onwards
          </p>
          <BookButton event={event} label="Book tickets" className="mt-6" />
        </div>
        <div className="shadow-soft mx-auto hidden aspect-[3/4] w-48 md:block overflow-hidden rounded-2xl sm:w-60">
          <Poster
            code={event.code}
            name={event.name}
            category={event.category}
            imageUrl={event.imageUrl}
          />
        </div>
      </div>
      {events.length > 1 && (
        <div className="relative flex items-center justify-center gap-4 pb-5">
          <button
            type="button"
            aria-label="Previous featured event"
            className={arrow}
            onClick={() => move(-1)}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <div className="flex gap-1.5" aria-hidden>
            {events.map((item, position) => (
              <span
                key={item.id}
                className={cx(
                  'h-1.5 rounded-full transition-all',
                  position === index % events.length ? 'bg-accent w-5' : 'bg-line w-1.5',
                )}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Next featured event"
            className={arrow}
            onClick={() => move(1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}
