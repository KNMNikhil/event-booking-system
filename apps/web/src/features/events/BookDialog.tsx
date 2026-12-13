import * as Radix from '@radix-ui/react-dialog';
import type { EventDto } from '@ebs/shared';
import { useQueryClient } from '@tanstack/react-query';
import { Minus, Plus, Printer, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { loadMyBookings } from '../../app/pages';
import { FormError } from '../../components/ui/States';
import { cx } from '../../lib/cx';
import { formatDate, formatDateTime, formatPrice, formatTime } from '../../lib/format';
import { CATEGORY_PHOTOS, sized } from '../../lib/photos';
import { cityOf } from '../../lib/venue';
import { myBookingsQuery } from '../bookings/queries';
import { DitheredPhoto } from './booking/DitheredPhoto';
import { StatusButton } from './booking/StatusButton';
import { TicketPaper } from './booking/TicketPaper';
import { TornTicket } from './booking/TornTicket';
import { TIMING, useBookingSequence, useMotion } from './booking/useBookingSequence';
import { SLOT, useStage } from './booking/useStage';
import { useTearOff } from './booking/useTearOff';
import { useBook } from './queries';

const stepper =
  'grid size-8 place-items-center rounded-full border border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35';

const action =
  'pointer-events-auto flex h-11 w-40 items-center justify-center gap-2 rounded-full text-sm font-medium shadow-lg';

interface Props {
  event: EventDto;
  open: boolean;
  onClose: () => void;
}

/**
 * Booking told as a little receipt printer: choose, confirm, watch the ticket print,
 * then take it: it comes to the middle of the screen, ready to print.
 */
export function BookDialog({ event, open, onClose }: Props) {
  const [chosen, setChosen] = useState(1);
  const book = useBook(event.id);
  const queryClient = useQueryClient();
  const motion = useMotion();
  const { phase, start } = useBookingSequence(book.isPending, book.isSuccess, motion);
  const printed = phase === 'printing' || phase === 'ready';
  const { paper, paperRef, width, scale, shift } = useStage(printed);
  const { handlers, torn, dragging, place, lift, tear } = useTearOff(phase === 'ready', scale);
  const printButton = useRef<HTMLButtonElement>(null);
  const booking = book.data;

  // The card it was on has gone, so the keyboard moves on to what can be done next.
  useEffect(() => {
    if (lift) printButton.current?.focus();
  }, [lift]);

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
    if (phase === 'ready') return paper && tear(paper);
    start();
    book.mutate(tickets);
  };

  return (
    <Radix.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Radix.Portal>
        <Radix.Overlay className="animate-overlay fixed inset-0 z-40 bg-black/65 backdrop-blur-md" />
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
            className="book-camera pointer-events-none relative"
            style={{
              width,
              transform: `translateY(${shift}px) scale(${scale})`,
              // Slides down at the pace the paper comes out, so the two move as one.
              transitionDuration: phase === 'printing' ? `${TIMING.print}ms` : undefined,
            }}
          >
            <div
              data-testid="booking-card"
              inert={!!lift}
              className={cx(
                'book-card pointer-events-auto rounded-3xl px-5 pt-3 pb-5 text-white',
                lift && 'book-card-away',
              )}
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
                className={cx('book-fold', phase !== 'choose' && 'book-fold-shut')}
                inert={phase !== 'choose'}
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
                  status={phase}
                  disabled={
                    !(phase === 'choose' || phase === 'ready') ||
                    (phase === 'choose' && event.seatsAvailable === 0)
                  }
                  onClick={press}
                />
              </div>
            </div>

            {booking && printed && !lift && (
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
                      'book-paper pointer-events-auto',
                      phase === 'ready' && (dragging ? 'cursor-grabbing' : 'cursor-pointer'),
                      torn && 'book-paper-torn',
                      dragging && 'book-paper-held',
                    )}
                    style={{
                      transform: `translate(${place.x}px, ${place.y}px) rotate(${place.turn}deg)`,
                    }}
                  >
                    <TicketPaper event={event} booking={booking} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {booking && lift && (
            <TornTicket
              event={event}
              booking={booking}
              from={lift}
              width={width - 56}
              motion={motion}
            />
          )}

          <Radix.Close
            aria-label="Close"
            className="fixed top-4 right-4 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
          >
            <X className="size-5" aria-hidden />
          </Radix.Close>
          {booking && phase === 'ready' && (
            <div className="animate-rise pointer-events-none fixed inset-x-0 bottom-5 flex justify-center gap-3">
              {lift && (
                <button
                  ref={printButton}
                  type="button"
                  onClick={() => window.print()}
                  className={cx(action, 'bg-[#f4f1ea] text-[#141414] hover:bg-white')}
                >
                  <Printer className="size-4" aria-hidden /> Print ticket
                </button>
              )}
              <Link
                to={`/bookings?ticket=${booking.id}`}
                state={{ fromBooking: true }}
                className={cx(
                  action,
                  lift
                    ? 'border border-white/25 bg-black/40 text-white hover:bg-black/60'
                    : 'bg-[#f4f1ea] text-[#141414] hover:bg-white',
                )}
              >
                View ticket
              </Link>
            </div>
          )}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
