import type { BookingDto } from '@ebs/shared';
import { toRupees } from '../../shared/money';
import type { BookingRecord } from './booking.repository';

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
