import type { EventDto } from '@ebs/shared';
import { Check, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormError } from '../../components/ui/States';
import { formatDateTime, formatPrice } from '../../lib/format';
import { useBook } from './queries';

const stepper =
  'border-line hover:bg-accent-soft rounded-full border p-3 disabled:cursor-not-allowed disabled:opacity-35';

export function BookDialog({ event, onClose }: { event: EventDto; onClose: () => void }) {
  const [chosen, setChosen] = useState(1);
  const book = useBook(event.id);
  // The count on screen never exceeds what is left, even if that changes underneath us.
  const tickets = Math.max(1, Math.min(chosen, event.seatsAvailable));

  if (book.isSuccess) {
    return (
      <Dialog open onClose={onClose} title="Your seats are booked">
        <div className="text-center">
          <span className="bg-success/10 text-success mx-auto flex size-12 items-center justify-center rounded-full">
            <Check className="size-6" aria-hidden />
          </span>
          <p className="text-ink-muted mt-3 text-sm">
            {book.data.tickets} × {event.name}, {formatDateTime(event.startsAt)}
          </p>
          <Link
            to={`/bookings?ticket=${book.data.id}`}
            onClick={onClose}
            className="bg-ink mt-5 inline-flex h-11 items-center rounded-full px-6 text-sm font-medium text-white"
          >
            View ticket
          </Link>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={event.name}
      description={`${formatDateTime(event.startsAt)} · ${event.venue}`}
    >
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

      <div className="border-champagne/50 my-5 flex items-baseline justify-between border-t border-dashed pt-4">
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
          onClick={() => book.mutate(tickets)}
        >
          {book.isPending ? 'Booking…' : 'Confirm booking'}
        </Button>
      </div>
    </Dialog>
  );
}
