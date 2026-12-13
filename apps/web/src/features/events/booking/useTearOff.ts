import { useRef, useState, type PointerEvent } from 'react';

/** How far the paper must be pulled before it parts from the printer. */
const TEAR_DISTANCE = 60;
/** A release faster than this, in pixels a millisecond, throws the ticket away. */
const THROW_SPEED = 1.1;

const RESTING = { x: 0, y: 0, turn: 0, gone: false };
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/**
 * Lets the printed ticket be pulled off and moved about like paper: it resists until it
 * tears, leans the way it is being dragged, and can be flicked off the screen.
 */
export function useTearOff(enabled: boolean, scale: number) {
  const [torn, setTorn] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [place, setPlace] = useState(RESTING);
  const grip = useRef({ x: 0, y: 0, fromX: 0, fromY: 0, lastX: 0, lastY: 0, at: 0, vx: 0, vy: 0 });
  const loose = useRef(false);

  const part = () => {
    loose.current = true;
    setTorn(true);
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!enabled) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const { clientX: x, clientY: y } = event;
    grip.current = {
      x,
      y,
      fromX: place.x,
      fromY: place.y,
      lastX: x,
      lastY: y,
      at: Date.now(),
      vx: 0,
      vy: 0,
    };
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!dragging) return;
    const from = grip.current;
    const dx = (event.clientX - from.x) / scale;
    const dy = (event.clientY - from.y) / scale;
    const elapsed = Math.max(16, Date.now() - from.at);
    from.vx = (event.clientX - from.lastX) / elapsed;
    from.vy = (event.clientY - from.lastY) / elapsed;
    from.lastX = event.clientX;
    from.lastY = event.clientY;
    from.at = Date.now();

    if (!loose.current && Math.hypot(dx, dy) > TEAR_DISTANCE) part();
    setPlace(
      loose.current
        ? {
            x: from.fromX + dx,
            y: from.fromY + dy,
            turn: clamp(dx * 0.05 + from.vx * 9, 22),
            gone: false,
          }
        : // Still attached: it gives a little and leans, pivoting where it meets the slot.
          { x: dx * 0.1, y: dy * 0.16, turn: clamp(dx * 0.1, 7), gone: false },
    );
  };

  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    const { vx, vy, at } = grip.current;
    const flicked = Date.now() - at < 90 && Math.hypot(vx, vy) > THROW_SPEED;
    setPlace((now) => {
      if (!loose.current) return RESTING;
      if (!flicked) return { ...now, turn: now.turn * 0.4 };
      return { x: now.x + vx * 700, y: now.y + vy * 700, turn: now.turn + vx * 60, gone: true };
    });
  };

  return {
    torn,
    dragging,
    place,
    /** Tears it without dragging, for the button and the keyboard. */
    tear: () => {
      part();
      setPlace({ x: 18, y: -34, turn: 4, gone: false });
    },
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp },
  };
}
