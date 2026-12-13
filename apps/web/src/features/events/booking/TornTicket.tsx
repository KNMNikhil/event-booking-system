import type { BookingDto, EventDto } from '@ebs/shared';
import { useLayoutEffect, useRef } from 'react';
import { TicketPaper } from './TicketPaper';
import type { Lift } from './useTearOff';

interface Props {
  event: EventDto;
  booking: BookingDto;
  /** Where it was torn from, which is where its flight starts. */
  from: Lift;
  width: number;
  motion: boolean;
}

/** The ticket on its own in the middle of the screen, having flown there from the printer. */
export function TornTicket({ event, booking, from, width, motion }: Props) {
  const ticket = useRef<HTMLDivElement>(null);

  // Laid out in the centre first, then animated in from where it was.
  useLayoutEffect(() => {
    const node = ticket.current;
    if (!node || !motion) return;
    const box = node.getBoundingClientRect();
    const dx = from.x - (box.left + box.width / 2);
    const dy = from.y - (box.top + box.height / 2);
    const flight = node.animate?.(
      [
        { transform: `translate(${dx}px, ${dy}px) rotate(${from.turn}deg) scale(${from.scale})` },
        { transform: 'none' },
      ],
      { duration: 800, delay: 60, easing: 'cubic-bezier(0.3, 0.9, 0.25, 1)', fill: 'backwards' },
    );
    return () => flight?.cancel();
  }, [from, motion]);

  return (
    <div className="book-centre pointer-events-none fixed inset-x-0 top-4 bottom-20 grid justify-center">
      <div
        ref={ticket}
        data-print
        data-testid="ticket-paper"
        className="book-paper book-paper-torn pointer-events-auto my-auto"
        style={{ width }}
      >
        <TicketPaper event={event} booking={booking} />
      </div>
    </div>
  );
}
