import type { EventDto } from '@ebs/shared';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { cx } from '../../lib/cx';
import { capitalise, formatDateTime, formatPrice } from '../../lib/format';
import { bannerWidth } from '../../lib/photos';
import { useAutoAdvance } from '../../lib/useAutoAdvance';
import { BookButton } from './BookButton';
import { Poster } from './Poster';

const control =
  'rounded-full border border-white/30 bg-black/30 p-2.5 text-white hover:bg-white/15';

/** Where a slide sits relative to the one on show: 0 is centre, -1 just left, 1 just right. */
function offset(slide: number, shown: number, count: number) {
  const ahead = (slide - shown + count) % count;
  return ahead > count / 2 ? ahead - count : ahead;
}

/** A looping slideshow of featured events that moves by itself and by its arrows. */
export function Hero({ events }: { events: EventDto[] }) {
  const [{ shown, before }, setTurn] = useState({ shown: 0, before: 0 });
  const [paused, setPaused] = useState(false);
  // A seamless loop needs a slide waiting on each side, so short lists are repeated.
  let slides = events;
  while (slides.length > 1 && slides.length < 4) slides = [...slides, ...events];
  const count = slides.length;

  const move = (step: number) =>
    setTurn(({ shown }) => ({ shown: (shown + step + count) % count, before: shown % count }));
  useAutoAdvance(() => move(1), 5000, paused || count < 2, shown);

  if (count === 0) return null;
  const current = shown % count;

  return (
    <section
      aria-label="Featured events"
      className="relative mb-12 h-[28rem] overflow-hidden rounded-3xl bg-black sm:h-[30rem]"
    >
      {slides.map((event, index) => {
        const at = offset(index, current, count);
        // A slide moving one place glides; one wrapping round to the other side just moves there.
        const glides = Math.abs(at - offset(index, before % count, count)) === 1;
        return (
          <div
            key={`${event.id}-${index}`}
            aria-hidden={at !== 0}
            inert={at !== 0}
            className={cx(
              'absolute inset-0',
              glides && 'transition-transform duration-700 ease-[cubic-bezier(0.22,0.8,0.24,1)]',
            )}
            style={{ transform: `translateX(${at * 100}%)` }}
          >
            <Poster
              name={event.name}
              category={event.category}
              imageUrl={event.imageUrl}
              width={bannerWidth()}
              eager={Math.abs(at) <= 1}
            />
            {/* Keeps the white text readable over any photograph. */}
            <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 pb-20 text-white sm:p-10 sm:pr-72">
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
                <span className="paper rounded-full">
                  <BookButton
                    event={event}
                    label="Book tickets"
                    className="bg-surface! text-ink!"
                  />
                </span>
                <p className="tabular text-sm font-semibold">
                  From {formatPrice(event.ticketPrice)}
                </p>
              </div>
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <div className="absolute right-6 bottom-5 flex items-center gap-3 sm:right-10 sm:bottom-10">
          <div className="mr-1 flex gap-1.5" aria-hidden>
            {events.map((event, position) => (
              <span
                key={event.id}
                className={cx(
                  'h-1 rounded-full transition-all duration-500',
                  position === current % events.length ? 'w-7 bg-white' : 'w-3 bg-white/35',
                )}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
            className={control}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? (
              <Play className="size-4" aria-hidden />
            ) : (
              <Pause className="size-4" aria-hidden />
            )}
          </button>
          <button
            type="button"
            aria-label="Previous featured event"
            className={control}
            onClick={() => move(-1)}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next featured event"
            className={control}
            onClick={() => move(1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}
