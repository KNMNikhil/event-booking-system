import { useEffect, useRef } from 'react';

/**
 * Calls `step` every `ms`. It holds still while paused, while a dialog is open, and for visitors
 * who ask their system for less motion. A change of `restartOn` starts the wait afresh.
 */
export function useAutoAdvance(step: () => void, ms: number, paused: boolean, restartOn?: unknown) {
  const latest = useRef(step);
  useEffect(() => {
    latest.current = step;
  });

  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      if (!document.querySelector('[role="dialog"]')) latest.current();
    }, ms);
    return () => clearInterval(timer);
  }, [ms, paused, restartOn]);
}
