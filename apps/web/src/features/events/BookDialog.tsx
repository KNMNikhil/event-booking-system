import * as Radix from '@radix-ui/react-dialog';
import type { EventDto } from '@ebs/shared';
import { useQueryClient } from '@tanstack/react-query';
import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { loadMyBookings } from '../../app/pages';
import { FormError } from '../../components/ui/States';
import { cx } from '../../lib/cx';
import { formatDate, formatDateTime, formatPrice, formatTime } from '../../lib/format';
import { CATEGORY_PHOTOS, sized } from '../../lib/photos';
import { cityOf } from '../../lib/venue';
import { myBookingsQuery } from '../bookings/queries';
import { Backdrop } from './booking/Backdrop';
import { DitheredPhoto } from './booking/DitheredPhoto';
import { StatusButton, type Status } from './booking/StatusButton';
import { TicketPaper } from './booking/TicketPaper';
import { TIMING, useBookingSequence, useMotion } from './booking/useBookingSequence';
import { SLOT, useStage } from './booking/useStage';
import { useTearOff } from './booking/useTearOff';
import { useBook } from './queries';

const stepper =
  'grid size-8 place-items-center rounded-full border border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35';

interface Props {
  event: EventDto;
  open: boolean;
  onClose: () => void;
}

/**
 * Booking told as a little receipt printer: choose, confirm, watch the ticket print,
 * then tear it off.
 */
export function BookDialog({ event, open, onClose }: Props) {
  const [chosen, setChosen] = useState(1);
  const book = useBook(event.id);
  const queryClient = useQueryClient();
  const motion = useMotion();
  const { phase, pulledBack, start } = useBookingSequence(book.isPending, book.isSuccess, motion);
  const { cardRef, paperRef, width, scale, shift } = useStage(phase, pulledBack);
  const { handlers, torn, dragging, place, tear } = useTearOff(phase === 'ready', scale);
  const status: Status = torn ? 'taken' : phase;
  const booking = book.data;

  // Fetched ahead, so "View ticket" opens on the ticket without a loading flash.
  useEffect(() => {
    if (!book.isSuccess) return;
    void queryClient.prefetchQuery(myBookingsQuery);
    void loadMyBookings();
  }, [book.isSuccess, queryClient]);
  // The count on screen never exceeds what is left, even if that changes underneath us.
  const tickets = booking?.tickets ?? Math.max(1, Math.min(chosen, event.seatsAvailable));
  const total = booking?.totalPrice ?? (Math.round(event.ticketPrice * 100) * tickets) / 100;
  const [rupees, paise = '00'] = formatPrice(total).split('.');

  const press = () => {
    if (status === 'ready') return tear();
    start();
    book.mutate(tickets);
  };

  const printing = booking && (phase === 'printing' || phase === 'ready');
  const { x, y, turn, gone } = place;

  return (
    <Radix.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Radix.Portal>
        <Radix.Overlay className="animate-overlay fixed inset-y-0 left-0 z-40 w-screen overflow-hidden">
          <Backdrop />
        </Radix.Overlay>
        <Radix.Content
          className="animate-stage fixed inset-0 z-50 grid place-items-center overflow-hidden outline-none"
          // The stage fills the screen, so a press on its empty part is a press outside.
          onPointerDown={(press) => press.target === press.currentTarget && onClose()}
        >
          <Radix.Description className="sr-only">
            {formatDateTime(event.startsAt)} · {event.venue}
          </Radix.Description>
          <p role="status" className="sr-only">
            {book.isSuccess ? 'Your seats are booked' : ''}
          </p>

          <div
            className="book-camera relative"
            style={{
              width: width,
              transform: `translateY(${shift}px) scale(${scale})`,
            }}
          >
            <div
              ref={cardRef}
              className="book-card animate-rise rounded-3xl px-5 pt-3 pb-5 text-white"
            >
              <div className="book-slot" aria-hidden />
              <div className="mt-5 flex items-center gap-3">
                <DitheredPhoto
                  src={sized(event.imageUrl ?? CATEGORY_PHOTOS[event.category], 400)}
                  width={88}
                  height={88}
                  className="size-11 shrink-0 rounded-full"
                />
                <div className="min-w-0 flex-1">
                  <Radix.Title className="line-clamp-2 font-sans text-[15px] leading-tight font-medium tracking-normal">
                    {event.name}
                  </Radix.Title>
                  <p className="truncate text-[13px] text-white/55">
                    {cityOf(event.venue) || event.venue} · {tickets}{' '}
                    {tickets === 1 ? 'ticket' : 'tickets'}
                  </p>
                </div>
                <p className="shrink-0 text-right text-[13px] text-white/55">
                  <span className="block text-[15px] font-medium text-white">
                    {formatDate(event.startsAt).replace(/^\w+, | \d{4}$|,/g, '')}
                  </span>
                  {formatTime(event.startsAt)}
                </p>
              </div>

              {/* The count folds away once the booking is sent, leaving a compact card. */}
              <div
                className={cx('book-fold', status !== 'choose' && 'book-fold-shut')}
                inert={status !== 'choose'}
              >
                <div className="overflow-hidden">
                  <div className="mt-5 flex items-center justify-between border-t border-dashed border-white/15 pt-4">
                    <div>
                      <p className="text-sm font-medium">Tickets</p>
                      <p className="tabular text-xs text-white/55">
                        {formatPrice(event.ticketPrice)} each · {event.seatsAvailable} left
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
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
                        className="tabular w-6 text-center text-lg"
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
                </div>
              </div>

              <p className="mt-5 text-[13px] text-white/55">Total</p>
              <p
                data-testid="total-price"
                className="tabular text-4xl font-semibold tracking-tight"
              >
                {rupees}
                <span className="text-white/45">.{paise}</span>
              </p>
              <div className="mt-4 space-y-3">
                <FormError message={book.error?.message} />
                <StatusButton
                  status={status}
                  disabled={
                    !(status === 'choose' || status === 'ready') ||
                    (status === 'choose' && event.seatsAvailable === 0)
                  }
                  onClick={press}
                />
              </div>
            </div>

            {printing && (
              // Clipped at the slot while printing, so the paper appears to come out of it.
              <div
                className={cx('absolute inset-x-7', phase === 'printing' && 'book-bay')}
                style={{ bottom: `calc(100% - ${SLOT}px)` }}
              >
                <div
                  className="book-feed"
                  style={{ animationDuration: `${motion ? TIMING.print : 0}ms` }}
                >
                  <div
                    ref={paperRef}
                    data-testid="ticket-paper"
                    onPointerDown={handlers.onPointerDown}
                    onPointerMove={handlers.onPointerMove}
                    onPointerUp={handlers.onPointerUp}
                    onPointerCancel={handlers.onPointerCancel}
                    className={cx(
                      'book-paper',
                      phase === 'ready' && (dragging ? 'cursor-grabbing' : 'cursor-grab'),
                      torn && 'book-paper-torn',
                      dragging && 'book-paper-held',
                    )}
                    style={{
                      transform: `translate(${x}px, ${y}px) rotate(${turn}deg)`,
                      opacity: gone ? 0 : 1,
                    }}
                  >
                    <TicketPaper event={event} booking={booking} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <Radix.Close
            aria-label="Close"
            className="fixed top-4 right-4 rounded-full bg-black/70 p-2.5 text-white hover:bg-black"
          >
            <X className="size-5" aria-hidden />
          </Radix.Close>
          {booking && (phase === 'ready' || torn) && (
            <Link
              to={`/bookings?ticket=${booking.id}`}
              state={{ fromBooking: true }}
              className="animate-rise fixed bottom-5 left-1/2 -ml-20 flex h-11 w-40 items-center justify-center rounded-full bg-[#f4f1ea] text-sm font-medium text-[#141414] shadow-lg"
            >
              View ticket
            </Link>
          )}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
