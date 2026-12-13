import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const GAP = 16;

/** Slides a row along by `distance` pixels, easing out, then calls `done`. */
function glide(row: HTMLElement, distance: number, done: () => void) {
  const from = row.scrollLeft;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const duration = still ? 1 : 500;
  let start: number | undefined;
  const frame = (now: number) => {
    start ??= now;
    const progress = Math.min(1, (now - start) / duration);
    row.scrollLeft = from + distance * (1 - (1 - progress) ** 3);
    if (progress < 1) requestAnimationFrame(frame);
    else done();
  };
  requestAnimationFrame(frame);
}

/**
 * An endless row: as a card leaves one end it is moved to the other, so the first follows the
 * last without a rewind. The row only loops once it holds more than fits.
 */
export function useLoopingRow<Item>(items: Item[]) {
  const row = useRef<HTMLUListElement>(null);
  const busy = useRef(false);
  const [turn, setTurn] = useState(0);
  const [overflows, setOverflows] = useState(false);
  const count = items.length;
  const first = count ? ((turn % count) + count) % count : 0;
  const ordered = [...items.slice(first), ...items.slice(0, first)];

  useEffect(() => {
    const element = row.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const step = () => (element.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
    const measure = () => setOverflows(element.scrollWidth - element.clientWidth >= step() + GAP);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [count]);

  const move = (direction: 1 | -1) => {
    const element = row.current;
    const card = element?.firstElementChild as HTMLElement | null;
    if (!element || !card || busy.current || !overflows) return;
    const step = card.offsetWidth + GAP;
    const rotate = (by: number) => {
      // Reorder and compensate in the same frame, so nothing appears to move.
      flushSync(() => setTurn((value) => value + by));
      element.scrollLeft -= by * step;
    };
    busy.current = true;
    const passed = Math.floor(element.scrollLeft / step);
    if (direction === 1) {
      if (passed > 0) rotate(passed);
      glide(element, step - element.scrollLeft, () => {
        rotate(1);
        busy.current = false;
      });
    } else {
      rotate(-1);
      glide(element, -step, () => {
        busy.current = false;
      });
    }
  };

  return { row, ordered, overflows, move };
}
