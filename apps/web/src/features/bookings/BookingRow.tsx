import type { MyBookingDto } from '@ebs/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormError } from '../../components/ui/States';
import { cx } from '../../lib/cx';
import { formatDateTime, formatPrice } from '../../lib/format';
import { Poster } from '../events/Poster';
import { useCancelBooking } from './queries';

/** One booking drawn as a ticket stub. */
export function BookingRow({ booking, onView }: { booking: MyBookingDto; onView: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const cancel = useCancelBooking();
  const { event } = booking;
  const cancelled = booking.status === 'cancelled';

  return (
    <li className="bg-surface border-line flex flex-col overflow-hidden rounded-2xl border sm:flex-row">
      <div className={cx('relative hidden w-36 shrink-0 sm:block', cancelled && 'opacity-40')}>
        <Poster
          name={event.name}
          category={event.category}
          imageUrl={event.imageUrl}
          width={300}
          className="absolute inset-0"
        />
      </div>
      <div className="min-w-0 flex-1 p-4">
        <p className="text-ink-muted text-xs font-medium">{formatDateTime(event.startsAt)}</p>
        <h3 className="mt-1 text-lg">
          <Link to={`/events/${event.id}`} className="hover:underline">
            {event.name}
          </Link>
        </h3>
        <p className="text-ink-muted text-sm">{event.venue}</p>
        <span
          className={cx(
            'mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium',
            cancelled ? 'border-line text-ink-muted border line-through' : 'bg-ink text-on-ink',
          )}
        >
          {cancelled ? 'Cancelled' : 'Confirmed'}
        </span>
      </div>
      <div className="border-line flex items-center justify-between gap-4 border-t border-dashed p-4 sm:w-48 sm:shrink-0 sm:flex-col sm:justify-center sm:border-t-0 sm:border-l">
        <div className="sm:text-center">
          <p className="tabular text-lg font-semibold">{formatPrice(booking.totalPrice)}</p>
          <p className="text-ink-muted text-xs">
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
          </p>
        </div>
        {/* Equal-width buttons, so their labels line up on one centre. */}
        <div className="flex w-40 flex-col gap-2">
          <Button size="sm" variant="secondary" className="w-full" onClick={onView}>
            View ticket
          </Button>
          {booking.cancellable && (
            <Button
              size="sm"
              variant="ghost"
              className="w-full"
              onClick={() => setConfirming(true)}
            >
              Cancel booking
            </Button>
          )}
        </div>
      </div>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Cancel this booking?"
        description={`${booking.tickets} × ${event.name}. The seats go back on sale.`}
      >
        <div className="space-y-3">
          <FormError message={cancel.error?.message} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              Keep it
            </Button>
            <Button
              variant="danger"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate(booking.id, { onSuccess: () => setConfirming(false) })}
            >
              Yes, cancel it
            </Button>
          </div>
        </div>
      </Dialog>
    </li>
  );
}
