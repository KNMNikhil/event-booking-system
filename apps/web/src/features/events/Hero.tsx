import type { EventDto } from '@ebs/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { cx } from '../../lib/cx';
import { capitalise, formatDateTime, formatPrice } from '../../lib/format';
import { BookButton } from './BookButton';
import { Poster } from './Poster';

const arrow = 'rounded-full border border-white/30 p-2.5 text-white hover:bg-white/15';

/** A featured slideshow of the next few events. It only moves when the visitor asks. */
export function Hero({ events }: { events: EventDto[] }) {
  const [index, setIndex] = useState(0);
  const event = events[index % events.length];
  if (!event) return null;
  const move = (step: number) => setIndex((index + step + events.length) % events.length);

  return (
    <section
      aria-label="Featured events"
      className="relative mb-12 flex min-h-[26rem] items-end overflow-hidden rounded-3xl bg-black sm:min-h-[30rem]"
    >
      <div key={event.id} className="animate-rise absolute inset-0">
        <Poster
          name={event.name}
          category={event.category}
          imageUrl={event.imageUrl}
          width={1600}
          className="brightness-150"
        />
      </div>
      {/* Keeps the white text readable over any photograph, in both themes. */}
      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-transparent" />
      <div className="relative flex w-full flex-col gap-6 p-6 text-white sm:p-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase">
            Featured · {capitalise(event.category)}
          </p>
          <h2 className="mt-3 max-w-2xl text-4xl leading-[1.1] sm:text-6xl">
            <Link to={`/events/${event.id}`}>{event.name}</Link>
          </h2>
          <p className="mt-4 text-sm text-white/80">
            {formatDateTime(event.startsAt)} · {event.venue}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <span data-theme="light" className="rounded-full">
              <BookButton event={event} label="Book tickets" className="bg-surface! text-ink!" />
            </span>
            <p className="tabular text-sm font-semibold">From {formatPrice(event.ticketPrice)}</p>
          </div>
        </div>
        {events.length > 1 && (
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5" aria-hidden>
              {events.map((item, position) => (
                <span
                  key={item.id}
                  className={cx(
                    'h-1 rounded-full transition-all',
                    position === index % events.length ? 'w-7 bg-white' : 'w-3 bg-white/35',
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Previous featured event"
              className={arrow}
              onClick={() => move(-1)}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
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
      </div>
    </section>
  );
}
