import type { EventDto } from '@ebs/shared';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { cx } from '../../lib/cx';
import { formatDateTime, formatPrice } from '../../lib/format';
import { sectionFor } from '../../lib/sections';
import { useAutoAdvance } from '../../lib/useAutoAdvance';
import { Poster } from './Poster';
import { useLoopingRow } from './useLoopingRow';

const arrow =
  'border-line hover:bg-ink hover:text-on-ink rounded-full border p-2 transition-colors';

interface Props {
  title: string;
  events: EventDto[];
  /** Where "See all" leads. */
  to?: string;
  /** Tall artwork, the way film posters hang. */
  tall?: boolean;
  /** Move along by itself every few seconds. */
  auto?: boolean;
}

/** A sideways row of events that loops round. */
export function Rail({ title, events, to, tall, auto }: Props) {
  const { row, ordered, overflows, move } = useLoopingRow(events);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  useAutoAdvance(() => move(1), 3500, !auto || !overflows || paused || hovered);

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
          {overflows && (
            <>
              {auto && (
                <button
                  type="button"
                  aria-label={paused ? `Play ${title}` : `Pause ${title}`}
                  className={arrow}
                  onClick={() => setPaused((value) => !value)}
                >
                  {paused ? (
                    <Play className="size-4" aria-hidden />
                  ) : (
                    <Pause className="size-4" aria-hidden />
                  )}
                </button>
              )}
              <button
                type="button"
                aria-label={`Scroll ${title} left`}
                className={arrow}
                onClick={() => move(-1)}
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label={`Scroll ${title} right`}
                className={arrow}
                onClick={() => move(1)}
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </>
          )}
        </div>
      </div>
      <ul
        ref={row}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 py-1 sm:-mx-1 sm:px-1"
      >
        {ordered.map((event) => (
          <li key={event.id} className={cx('shrink-0', tall ? 'w-48 sm:w-60' : 'w-64 sm:w-72')}>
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
