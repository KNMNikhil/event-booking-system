import { useRef, useState, type PointerEvent } from 'react';

/** How far the paper must be pulled before it parts from the printer. */
const TEAR_DISTANCE = 60;
/** A press that moves less than this is a tap. */
const TAP_DISTANCE = 6;

const RESTING = { x: 0, y: 0, turn: 0 };
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/** Where the ticket was on screen when it came away. */
export interface Lift {
  x: number;
  y: number;
  turn: number;
  scale: number;
}

/**
 * Lets the printed ticket be taken: tap it, or pull it. It resists until it tears, leans
 * the way it is being dragged, and springs back if it is let go too soon.
 */
export function useTearOff(enabled: boolean, scale: number) {
  const [torn, setTorn] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [place, setPlace] = useState(RESTING);
  const [lift, setLift] = useState<Lift>();
  const grip = useRef({ x: 0, y: 0, farthest: 0 });
  const loose = useRef(false);

  const take = (paper: Element, turn: number) => {
    const box = paper.getBoundingClientRect();
    setTorn(true);
    setLift({ x: box.left + box.width / 2, y: box.top + box.height / 2, turn, scale });
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!enabled) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    grip.current = { x: event.clientX, y: event.clientY, farthest: 0 };
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!dragging) return;
    const dx = (event.clientX - grip.current.x) / scale;
    const dy = (event.clientY - grip.current.y) / scale;
    grip.current.farthest = Math.max(grip.current.farthest, Math.hypot(dx, dy));

    if (!loose.current && grip.current.farthest > TEAR_DISTANCE) {
      loose.current = true;
      setTorn(true);
    }
    setPlace(
      loose.current
        ? { x: dx, y: dy, turn: clamp(dx * 0.05, 16) }
        : // Still attached: it gives a little and leans, pivoting where it meets the slot.
          { x: dx * 0.1, y: dy * 0.16, turn: clamp(dx * 0.1, 7) },
    );
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (!dragging) return;
    setDragging(false);
    if (loose.current || grip.current.farthest < TAP_DISTANCE)
      take(event.currentTarget, place.turn);
    else setPlace(RESTING);
  };

  const onPointerCancel = () => {
    if (!dragging) return;
    setDragging(false);
    loose.current = false;
    setTorn(false);
    setPlace(RESTING);
  };

  return {
    torn,
    dragging,
    place,
    lift,
    /** Takes it without touching the paper, for the button and the keyboard. */
    tear: (paper: Element) => take(paper, 0),
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  };
}
