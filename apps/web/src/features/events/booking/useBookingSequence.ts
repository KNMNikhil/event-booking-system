import { useEffect, useState } from 'react';

export type Phase = 'choose' | 'booking' | 'booked' | 'printing' | 'ready';

/** How long each part of the confirmation is on screen, in milliseconds. */
export const TIMING = { booking: 1100, booked: 650, print: 3600, pullBack: 2000 };

/** Motion is used only where the browser says the visitor has not asked for less of it. */
export const useMotion = () =>
  !!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches;

/**
 * Turns "sent" and "succeeded" into the steps the visitor watches. A quick server still
 * shows the spinner for a moment; without motion the ticket is simply there.
 */
export function useBookingSequence(pending: boolean, succeeded: boolean, motion: boolean) {
  const [sentAt, setSentAt] = useState(0);
  const [step, setStep] = useState<'booking' | 'booked' | 'printing' | 'ready'>('booking');
  // Late in the print the view pulls back, so the whole ticket ends up on screen.
  const [pulledBack, setPulledBack] = useState(false);

  useEffect(() => {
    if (!succeeded || !motion) return;
    const booked = Math.max(0, TIMING.booking - (Date.now() - sentAt));
    const printing = booked + TIMING.booked;
    const timers = [
      setTimeout(() => setStep('booked'), booked),
      setTimeout(() => setStep('printing'), printing),
      setTimeout(() => setPulledBack(true), printing + TIMING.pullBack),
      setTimeout(() => setStep('ready'), printing + TIMING.print),
    ];
    return () => timers.forEach(clearTimeout);
  }, [succeeded, motion, sentAt]);

  const phase: Phase = succeeded ? (motion ? step : 'ready') : pending ? 'booking' : 'choose';
  return { phase, pulledBack, start: () => setSentAt(Date.now()) };
}
