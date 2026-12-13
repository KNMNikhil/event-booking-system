import type { EventDto } from '@ebs/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { cx } from '../../lib/cx';
import { formatDateTime, formatPrice } from '../../lib/format';
import { sectionFor } from '../../lib/sections';
import { Poster } from './Poster';

const arrow =
  'border-line hover:bg-ink hover:text-on-ink hidden rounded-full border p-2 transition-colors sm:block';

interface Props {
  title: string;
  events: EventDto[];
  /** Where "See all" leads. */
  to?: string;
  /** Tall artwork, the way film posters hang. */
  tall?: boolean;
}

/** A sideways-scrolling row of events. */
export function Rail({ title, events, to, tall }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (direction: number) =>
    track.current?.scrollBy?.({
      left: direction * track.current.clientWidth * 0.8,
      behavior: 'smooth',
    });

  if (events.length === 0) return null;

  return (
    <section aria-label={title} className="mb-12">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        <div className="flex items-center gap-2">
          {to && (
            <Link
              to={to}
              aria-label={`See all: ${title}`}
              className="text-ink-muted hover:text-ink mr-2 text-sm font-medium"
            >
              See all
            </Link>
          )}
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            className={arrow}
            onClick={() => scroll(-1)}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            className={arrow}
            onClick={() => scroll(1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>
      <ul
        ref={track}
        className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 py-1 sm:-mx-1 sm:scroll-px-1 sm:px-1"
      >
        {events.map((event) => (
          <li
            key={event.id}
            className={cx('shrink-0 snap-start', tall ? 'w-48 sm:w-60' : 'w-64 sm:w-72')}
          >
            <Link to={`/events/${event.id}`} className="group block">
              <span
                className={cx(
                  'ring-line group-hover:ring-ink/40 relative block overflow-hidden rounded-2xl ring-1 transition duration-300',
                  tall ? 'aspect-[2/3]' : 'aspect-[4/3]',
                )}
              >
                <Poster name={event.name} category={event.category} imageUrl={event.imageUrl} />
                <span className="absolute top-3 left-3 rounded-full bg-black/70 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  {sectionFor(event.category)?.label}
                </span>
              </span>
              <span className="font-display mt-3 block truncate text-lg group-hover:underline">
                {event.name}
              </span>
              <span className="text-ink-muted block truncate text-sm">{event.venue}</span>
              <span className="text-ink-muted tabular mt-1 block truncate text-xs">
                {formatDateTime(event.startsAt)} ·{' '}
                <span className="text-ink font-semibold">{formatPrice(event.ticketPrice)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
