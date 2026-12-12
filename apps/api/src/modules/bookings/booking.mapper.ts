import type { BookingDto, MyBookingDto } from '@ebs/shared';
import { toRupees } from '../../shared/money';
import type { BookingRecord, BookingWithEvent } from './booking.repository';

export const toBookingDto = (booking: BookingRecord): BookingDto => ({
  id: booking.id,
  userId: booking.userId,
  eventId: booking.eventId,
  tickets: booking.tickets,
  unitPrice: toRupees(booking.unitPricePaise),
  totalPrice: toRupees(booking.totalPricePaise),
  status: booking.status,
  bookedAt: booking.bookedAt.toISOString(),
  cancelledAt: booking.cancelledAt?.toISOString() ?? null,
});

export function toMyBookingDto({ booking, event }: BookingWithEvent, now: Date): MyBookingDto {
  return {
    ...toBookingDto(booking),
    event: {
      id: event.id,
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      startsAt: event.startsAt.toISOString(),
      imageUrl: event.imageUrl,
    },
    cancellable: booking.status === 'confirmed' && event.startsAt > now,
  };
}
