import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cx } from '../../lib/cx';
import { isoDay } from './filters';

const DAYS = 90;
const part = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleDateString('en-IN', options);

interface Props {
  from: string;
  to: string;
  /** Days (yyyy-mm-dd) with something on, marked with a dot. */
  busy: Set<string>;
  onChange: (range: { from: string; to: string }) => void;
}

/** Days to scroll through. Click one day for that date, then a later one to make a range. */
export function DateStrip({ from, to, busy, onChange }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const today = new Date();
  const days = Array.from(
    { length: DAYS },
    (_, index) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + index),
  );

  // An ordinary mouse wheel moves the strip sideways while the pointer is over it.
  useEffect(() => {
    const element = strip.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      element.scrollLeft += event.deltaY;
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, []);

  const pick = (day: string) => {
    if (from === day && to === day) return onChange({ from: '', to: '' });
    const extends_ = from && from === to && day > from;
    onChange(extends_ ? { from, to: day } : { from: day, to: day });
  };
  const page = (direction: number) =>
    strip.current?.scrollBy?.({
      left: direction * strip.current.clientWidth * 0.8,
      behavior: 'smooth',
    });
  const arrow = 'border-line hover:bg-accent-soft shrink-0 rounded-full border p-2';

  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label="Earlier dates" className={arrow} onClick={() => page(-1)}>
        <ChevronLeft className="size-4" aria-hidden />
      </button>
      <div
        ref={strip}
        role="group"
        aria-label="Choose dates"
        className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto py-1"
      >
        {days.map((date, index) => {
          const day = isoDay(date);
          const start = day === from;
          const end = day === to;
          const inside = !!from && !!to && day >= from && day <= to;
          const newMonth = index === 0 || date.getDate() === 1;
          return (
            <button
              key={day}
              type="button"
              aria-pressed={inside}
              aria-label={part(date, { weekday: 'short', day: 'numeric', month: 'short' })}
              onClick={() => pick(day)}
              className={cx(
                'relative flex w-14 shrink-0 flex-col items-center py-2 transition-colors',
                start || end
                  ? 'bg-ink text-on-ink'
                  : inside
                    ? 'bg-accent-soft'
                    : 'hover:bg-accent-soft rounded-2xl',
                start && 'rounded-l-2xl',
                end && 'rounded-r-2xl',
              )}
            >
              <span className="text-[11px] uppercase opacity-70">
                {part(date, newMonth ? { month: 'short' } : { weekday: 'short' })}
              </span>
              <span className="font-display tabular text-lg leading-tight">{date.getDate()}</span>
              <span
                className={cx('mt-1 size-1 rounded-full', busy.has(day) && 'bg-current')}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
      <button type="button" aria-label="Later dates" className={arrow} onClick={() => page(1)}>
        <ChevronRight className="size-4" aria-hidden />
      </button>
    </div>
  );
}
