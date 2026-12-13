import type { EventDto } from '@ebs/shared';
import { useQueryClient } from '@tanstack/react-query';
import { Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormError } from '../../components/ui/States';
import { formatDateTime, formatPrice } from '../../lib/format';
import { myBookingsQuery } from '../bookings/queries';
import { Poster } from './Poster';
import { useBook } from './queries';

const stepper =
  'border-line hover:bg-accent-soft rounded-full border p-3 disabled:cursor-not-allowed disabled:opacity-35';

interface Props {
  event: EventDto;
  open: boolean;
  onClose: () => void;
}

export function BookDialog({ event, open, onClose }: Props) {
  const [chosen, setChosen] = useState(1);
  const book = useBook(event.id);
  const queryClient = useQueryClient();
  // The confirmation takes the form's height, so the window does not jump.
  const form = useRef<HTMLDivElement>(null);
  const [formHeight, setFormHeight] = useState(0);
  const summary = `${formatDateTime(event.startsAt)} · ${event.venue}`;

  // Fetched ahead, so "View ticket" opens on the ticket without a loading flash.
  useEffect(() => {
    if (book.isSuccess) void queryClient.prefetchQuery(myBookingsQuery);
  }, [book.isSuccess, queryClient]);
  // The count on screen never exceeds what is left, even if that changes underneath us.
  const tickets = Math.max(1, Math.min(chosen, event.seatsAvailable));

  const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

  if (book.isSuccess) {
    return (
      <Dialog open={open} onClose={onClose} title="Your seats are booked" description={summary}>
        <div
          className="flex flex-col justify-center overflow-hidden text-center"
          style={{ minHeight: formHeight }}
        >
          <div className="relative mx-auto mt-2 size-16 shrink-0">
            <span className="animate-ripple bg-ink absolute inset-0 rounded-full" aria-hidden />
            <svg viewBox="0 0 48 48" className="animate-rise relative size-16" aria-hidden>
              <circle cx="24" cy="24" r="24" className="fill-ink" />
              <path
                d="M14 25l7 7 13-15"
                fill="none"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-draw stroke-on-ink"
              />
            </svg>
          </div>
          <p className="font-display animate-rise mt-3 text-2xl" style={delay(250)}>
            Enjoy the show!
          </p>
          <p className="text-ink-muted animate-rise mt-1 mb-4 text-sm" style={delay(350)}>
            {book.data.tickets} {book.data.tickets === 1 ? 'ticket' : 'tickets'} for {event.name}
          </p>
          <Link
            to={`/bookings?ticket=${book.data.id}`}
            state={{ fromBooking: true }}
            className="bg-ink text-on-ink animate-rise mt-auto inline-flex h-11 w-full shrink-0 items-center justify-center rounded-full px-6 text-sm font-medium"
            style={delay(450)}
          >
            View ticket
          </Link>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={onClose} title={event.name} description={summary}>
      <div ref={form}>
        <div className="animate-rise mb-4 h-28 overflow-hidden rounded-2xl [@media(max-height:680px)]:hidden">
          <Poster
            name={event.name}
            category={event.category}
            imageUrl={event.imageUrl}
            width={900}
          />
        </div>
        <div className="bg-canvas flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-sm font-medium">Tickets</p>
            <p className="text-ink-muted tabular text-xs">
              {formatPrice(event.ticketPrice)} each · {event.seatsAvailable} left
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Fewer tickets"
              className={stepper}
              disabled={tickets <= 1}
              onClick={() => setChosen(tickets - 1)}
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <span
              data-testid="ticket-count"
              aria-live="polite"
              className="tabular w-8 text-center text-lg"
            >
              {tickets}
            </span>
            <button
              type="button"
              aria-label="More tickets"
              className={stepper}
              disabled={tickets >= event.seatsAvailable}
              onClick={() => setChosen(tickets + 1)}
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="border-line my-5 flex items-baseline justify-between border-t border-dashed pt-4">
          <span className="text-ink-muted text-sm">Total</span>
          <span data-testid="total-price" className="font-display tabular text-2xl">
            {formatPrice((Math.round(event.ticketPrice * 100) * tickets) / 100)}
          </span>
        </div>

        <div className="space-y-3">
          <FormError message={book.error?.message} />
          <Button
            className="w-full"
            disabled={book.isPending || event.seatsAvailable === 0}
            onClick={() => {
              setFormHeight(form.current?.offsetHeight ?? 0);
              book.mutate(tickets);
            }}
          >
            {book.isPending ? 'Booking…' : 'Confirm booking'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
