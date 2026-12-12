import type { BookingDto } from '@ebs/shared';
import type { Clock } from '../../shared/clock';
import { eventNotFound } from '../events/event.service';
import { toBookingDto } from './booking.mapper';
import type { BookingRepository } from './booking.repository';

export function createBookingService(bookings: BookingRepository, clock: Clock) {
  return {
    async book(userId: string, eventId: string, tickets: number): Promise<BookingDto> {
      const booking = await bookings.reserve({ userId, eventId, tickets, now: clock.now() });
      if (!booking) throw eventNotFound();
      return toBookingDto(booking);
    },
  };
}

export type BookingService = ReturnType<typeof createBookingService>;
