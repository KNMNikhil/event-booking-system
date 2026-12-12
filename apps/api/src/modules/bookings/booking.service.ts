import type { BookingDto, MyBookingDto, Page, PageQuery } from '@ebs/shared';
import type { Clock } from '../../shared/clock';
import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors';
import type { EventRepository } from '../events/event.repository';
import { eventNotFound } from '../events/event.service';
import { toBookingDto, toMyBookingDto } from './booking.mapper';
import type { BookingRepository } from './booking.repository';

const eventStarted = () =>
  new ConflictError('This event has already started.', 'EVENT_ALREADY_STARTED');

export function createBookingService(
  bookings: BookingRepository,
  events: EventRepository,
  clock: Clock,
) {
  /** Explains why a reservation matched no row, so the caller gets a precise message. */
  const reservationFailure = async (eventId: string) => {
    const event = await events.findById(eventId);
    if (!event) return eventNotFound();
    if (event.startsAt <= clock.now()) return eventStarted();
    const left = event.seatsAvailable;
    const message =
      left === 0
        ? 'This event is sold out.'
        : `Only ${left} ${left === 1 ? 'seat' : 'seats'} left for this event.`;
    return new ConflictError(message, 'INSUFFICIENT_SEATS');
  };

  /** Explains why a cancellation matched no row. */
  const cancellationFailure = async (bookingId: string, userId: string) => {
    const found = await bookings.findWithEvent(bookingId);
    if (!found) return new NotFoundError('Booking not found.', 'BOOKING_NOT_FOUND');
    if (found.booking.userId !== userId) {
      return new ForbiddenError('Only the person who booked can cancel.', 'NOT_BOOKING_OWNER');
    }
    if (found.booking.status === 'cancelled') {
      return new ConflictError('This booking is already cancelled.', 'BOOKING_ALREADY_CANCELLED');
    }
    return eventStarted();
  };

  return {
    async cancel(userId: string, bookingId: string): Promise<BookingDto> {
      const booking = await bookings.cancel({ bookingId, userId, now: clock.now() });
      if (!booking) throw await cancellationFailure(bookingId, userId);
      return toBookingDto(booking);
    },

    async listMine(userId: string, { page, limit }: PageQuery): Promise<Page<MyBookingDto>> {
      const offset = (page - 1) * limit;
      const { rows, total } = await bookings.listByUser(userId, { limit, offset });
      const now = clock.now();
      return { data: rows.map((row) => toMyBookingDto(row, now)), meta: { page, limit, total } };
    },

    async book(userId: string, eventId: string, tickets: number): Promise<BookingDto> {
      const booking = await bookings.reserve({ userId, eventId, tickets, now: clock.now() });
      if (!booking) throw await reservationFailure(eventId);
      return toBookingDto(booking);
    },
  };
}

export type BookingService = ReturnType<typeof createBookingService>;
